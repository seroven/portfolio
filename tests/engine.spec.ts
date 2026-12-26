import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    copies: number;
    programs: number;
  }
}

let errors: string[];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  // Cada escena dibujada termina en una copia al lienzo de la página.
  await page.addInitScript(() => {
    window.copies = 0;
    window.programs = 0;
    const { prototype } = WebGL2RenderingContext;
    const linkUp = prototype.linkProgram;
    prototype.linkProgram = function (program) {
      window.programs++;
      linkUp.call(this, program);
    };
    const original = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (
      this: CanvasRenderingContext2D,
      ...args: unknown[]
    ) {
      window.copies++;
      Reflect.apply(original, this, args);
    } as typeof original;
  });
});

test.afterEach(() => expect(errors).toEqual([]));

const expand = async (page: Page, mediaQuery: string) => {
  await page.goto(`/lab/engine?${mediaQuery}`);
  await expect
    .poll(() => page.evaluate(() => window.copies))
    .toBeGreaterThan(0);
};

const image = (page: Page) =>
  page
    .locator('[data-lab] canvas')
    .evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

const memory = (page: Page) =>
  page.evaluate(() => {
    const { geometryList, textures } = window.lab!.measure();
    return { geometryList, textures };
  });

/** Cuántas veces se dibuja en medio segundo. */
const drawsInAWhile = async (page: Page) => {
  const before = await page.evaluate(() => window.copies);
  await page.waitForTimeout(500);
  return (await page.evaluate(() => window.copies)) - before;
};

const hideTab = (page: Page, concealed: boolean) =>
  page.evaluate((value) => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => value,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, concealed);

/**
 * Recorre en una sola página todas las combinaciones de una escena y devuelve
 * las que no dibujaron un paisaje (menos de 5 colores).
 */
const traverse = (page: Page, scene: string, fields: string[]) =>
  page.evaluate(
    async ([kind, ...ids]) => {
      const list = (id: string) =>
        document.getElementById(id) as HTMLSelectElement;
      const change = (id: string, value: string) => {
        list(id).value = value;
        list(id).dispatchEvent(new Event('change'));
      };
      const canvas =
        document.querySelector<HTMLCanvasElement>('[data-lab] canvas')!;
      const blanks: string[] = [];
      let total = 0;
      change('scene', kind!);

      const tryOut = async (pendingList: string[], name: string) => {
        const [field, ...rest] = pendingList;
        if (field) {
          for (const { value } of [...list(field).options]) {
            change(field, value);
            await tryOut(rest, `${name} ${value}`);
          }
          return;
        }
        await new Promise(requestAnimationFrame);
        const { data } = canvas
          .getContext('2d')!
          .getImageData(0, 0, canvas.width, canvas.height);
        const colors = new Set(new Uint32Array(data.buffer));
        if (colors.size < 5) blanks.push(name);
        total++;
      };
      await tryOut(ids, kind!);
      return { blanks, total };
    },
    [scene, ...fields],
  );

const journeys: [string, string[], number][] = [
  ['ambient', ['ambient'], 5],
  ['shore', ['project', 'ambient'], 35],
  ['cinema', ['project'], 7],
  ['map', ['project'], 7],
  ['element', ['element'], 30],
];
for (const [scene, fields, howMany] of journeys) {
  test(`dibuja todas las combinaciones: ${scene}`, async ({ page }) => {
    await expand(page, 'scene=ambient');
    const before = await page.evaluate(() => window.programs);
    const { blanks, total } = await traverse(page, scene, fields);
    expect(blanks).toEqual([]);
    expect(total).toBe(howMany);
    // Todo se compiló antes de empezar: ninguna escena congela la página.
    expect(await page.evaluate(() => window.programs)).toBe(before);
  });
}

for (const scene of ['home', 'drill']) {
  test(`la cámara recorre las paradas: ${scene}`, async ({ page }) => {
    await expand(page, `scene=${scene}&stop=0`);
    const start = await image(page);
    await page.locator('#step').fill('3');
    await page.waitForTimeout(1200);
    expect(await image(page)).not.toBe(start);
    expect(await page.evaluate(() => window.programs)).toBe(9);
  });
}

test('se detiene con la pestaña oculta y sigue al volver', async ({ page }) => {
  await expand(page, 'scene=ambient&ambient=day');
  expect(await drawsInAWhile(page)).toBeGreaterThan(0);
  await hideTab(page, true);
  expect(await drawsInAWhile(page)).toBe(0);
  await hideTab(page, false);
  expect(await drawsInAWhile(page)).toBeGreaterThan(0);
});

test('no dibuja lo que está fuera de la pantalla', async ({ page }) => {
  await expand(page, 'scene=ambient&ambient=day');
  const move = (margin: string) =>
    page.locator('[data-lab]').evaluate((section: HTMLElement, value) => {
      section.style.marginTop = value;
    }, margin);
  await move('3000px');
  await page.waitForTimeout(100);
  expect(await drawsInAWhile(page)).toBe(0);
  await move('0px');
  expect(await drawsInAWhile(page)).toBeGreaterThan(0);
});

test('una escena en pausa no avanza', async ({ page }) => {
  await expand(page, 'scene=shore&project=eva&ambient=blizzard');
  const clock = () => page.evaluate(() => window.lab!.measure().time!);
  const pauseAll = page.getByRole('button', { name: 'Pausar' });

  await pauseAll.click();
  const stopped = await clock();
  await page.waitForTimeout(400);
  expect(await clock()).toBe(stopped);

  await pauseAll.click();
  await expect.poll(clock).toBeGreaterThan(stopped);
});

test.describe('con menos movimiento', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('la escena queda quieta', async ({ page }) => {
    await expand(page, 'scene=shore&project=epla&ambient=day');
    await page.waitForTimeout(1200);
    const before = await image(page);
    expect(await drawsInAWhile(page)).toBe(0);
    expect(await image(page)).toBe(before);
  });
});

test('cambiar de escena libera la memoria de la anterior', async ({ page }) => {
  await expand(page, 'scene=home');
  const lap = async () => {
    for (const scene of ['shore', 'cinema', 'map', 'drill', 'home']) {
      await page.locator('#scene').selectOption(scene);
      await page.waitForTimeout(60);
    }
  };
  await lap();
  await page.waitForTimeout(400);
  const before = await memory(page);
  await lap();
  await lap();
  await page.waitForTimeout(400);
  expect(await memory(page)).toEqual(before);
});

test('se adapta al pasar de computadora a celular', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Solo una ventana de computadora cambia de ancho.');
  await expand(page, 'scene=map&project=fbs');
  const canvas = page.locator('[data-lab] canvas');
  for (const width of [390, 1280, 700]) {
    await page.setViewportSize({ width: width, height: 800 });
    // El lienzo cubre la sección, con un margen de unos pocos píxeles.
    await expect
      .poll(() =>
        canvas.evaluate((e) => e.clientWidth - e.parentElement!.clientWidth),
      )
      .toBeGreaterThanOrEqual(0);
    await expect
      .poll(() =>
        canvas.evaluate((e) => e.clientWidth - e.parentElement!.clientWidth),
      )
      .toBeLessThan(16);
  }
});

for (const { ms, saves } of [
  { ms: 16.7, saves: false },
  { ms: 25, saves: false },
  { ms: 60, saves: true },
]) {
  test(
    `con cuadros de ${ms} ms ${saves ? 'drops' : 'no baja'} la resolución`,
    { tag: '@gpu' },
    async ({ page }) => {
      // El motor cree que cada cuadro tarda eso, tarde lo que tarde de verdad.
      await page.addInitScript((step) => {
        const ask = window.requestAnimationFrame.bind(window);
        let clock = 5000;
        let last = 0;
        window.requestAnimationFrame = (task) =>
          ask((real) => {
            if (real !== last) clock += step;
            last = real;
            task(clock);
          });
      }, ms);
      await expand(page, 'scene=shore&project=epla&ambient=day');
      const width = () =>
        page
          .locator('[data-lab] canvas')
          .evaluate((canvas: HTMLCanvasElement) => canvas.width);
      const onStart = await width();
      await expect
        .poll(() => page.evaluate(() => window.lab!.measure().frames))
        // Bastan 82 cuadros lentos para bajarla.
        .toBeGreaterThan(120);
      if (saves) expect(await width()).toBeLessThan(onStart);
      else expect(await width()).toBe(onStart);
    },
  );
}
