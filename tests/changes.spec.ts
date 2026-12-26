import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'es-PE' });

let errors: string[];
test.beforeEach(async ({ page, browserName }) => {
  if (browserName === 'webkit') test.slow();
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // Anota lo que aparece durante los cambios de página.
  await page.addInitScript(() => {
    const seen = new Set<string>();
    Object.assign(window, { seen });
    const note = () => {
      const root = document.documentElement;
      if (root.dataset.onTop) seen.add(`encima ${root.dataset.onTop}`);
      const leaving = document.querySelectorAll('[data-outgoing]').length;
      if (leaving) seen.add(`salientes ${leaving}`);
      if (document.querySelector('.traveling-film')) seen.add('película');
      if (document.querySelector('.traveling-title')) seen.add('título');
      if (document.querySelector('[data-rim]:not([hidden])')) {
        seen.add('ice');
      }
      requestAnimationFrame(note);
    };
    requestAnimationFrame(note);
    // Este paso es corto: a pocos cuadros por segundo se perdería.
    new MutationObserver(() => {
      const { texts } = document.documentElement.dataset;
      if (texts) seen.add(`textos ${texts}`);
    }).observe(document, {
      subtree: true,
      attributeFilter: ['data-texts'],
    });
  });
});
test.afterEach(() => expect(errors).toEqual([]));

const seen = (page: Page) =>
  page.evaluate(() => {
    const { seen } = window as unknown as { seen: Set<string> };
    const list = [...seen].sort();
    seen.clear();
    return list;
  });

/** Clic directo: no espera a que la página quede quieta. */
const tap = (page: Page, selector: string) =>
  page.evaluate(
    (s) => document.querySelector<HTMLElement>(s)!.click(),
    selector,
  );

/** Nada de la transición se queda en la página. */
const clean = async (page: Page) => {
  const isExtra = () =>
    page.evaluate(() => {
      const main = document.querySelector<HTMLElement>('main')!;
      return [
        ...document.querySelectorAll(
          '[data-outgoing], .traveling-film, .traveling-title, [data-rim]:not([hidden]), [data-view-shadow]:not([hidden]), [data-was-skipped], [data-origin], [data-no-texts]',
        ),
      ]
        .map((e) => e.outerHTML.slice(0, 80))
        .concat(
          document.documentElement.dataset.onTop ?? [],
          document.documentElement.dataset.texts ?? [],
          main.getAttribute('style') || [],
          [...document.querySelectorAll<HTMLElement>('main *')]
            .filter(
              (e) =>
                e.style.visibility === 'hidden' && !e.closest('[data-cover]'),
            )
            .map((e) => `oculto: ${e.className}`),
        );
    });
  // El WebKit de Playwright dibuja sin tarjeta gráfica, a pocos cuadros por
  // segundo: tarda más en llegar al final, pero tiene que llegar.
  await expect.poll(isExtra, { timeout: 20_000 }).toEqual([]);
};

const goToPanel = async (page: Page, id: string) => {
  await page.evaluate((s) => {
    const top = document.getElementById(s)!.getBoundingClientRect().top;
    scrollTo({ top: top + scrollY + innerHeight * 0.1, behavior: 'instant' });
  }, id);
  await expect(page.locator(`#${id}`)).toHaveAttribute('data-here');
};
const onPanel = (page: Page, id: string) =>
  expect
    .poll(() =>
      page.evaluate((s) => {
        // Con `atrás`, la dirección cambia antes que la página.
        const top = document.getElementById(s)?.getBoundingClientRect().top;
        return top !== undefined && Math.abs(top + innerHeight * 0.1) < 2;
      }, id),
    )
    .toBe(true);
const h1 = (page: Page) => page.locator('body > main h1');

test('de una lámina a su ficha y de vuelta, con el nombre y la ventana', async ({
  page,
}) => {
  await page.goto('/');
  await goToPanel(page, 'eva');
  await tap(page, '#eva .actions a');
  await expect(page).toHaveURL('/projects/eva');
  await expect(h1(page)).toHaveText('EVA');
  await clean(page);
  expect(await seen(page)).toEqual([
    'encima new',
    'película',
    'salientes 1',
    'título',
  ]);
  expect(await page.evaluate(() => scrollY)).toBe(0);

  await page.goBack();
  await expect(page).toHaveURL('/');
  await onPanel(page, 'eva');
  await clean(page);
  expect(await seen(page)).toEqual([
    'encima old',
    'película',
    'salientes 1',
    'título',
  ]);

  await page.goForward();
  await expect(h1(page)).toHaveText('EVA');
  await clean(page);
  expect(await seen(page)).toContain('película');
});

test('de una lámina al cine, que se abre en ese proyecto', async ({ page }) => {
  await page.goto('/');
  await goToPanel(page, 'seima');
  await tap(page, '[data-bar] nav a');
  await expect(page).toHaveURL('/projects');
  await expect(page.locator('[data-row][aria-current]')).toHaveText('SEIMA');
  await clean(page);
  expect(await seen(page)).toContain('título');

  await page.goBack();
  await onPanel(page, 'seima');
  await clean(page);
  expect(await seen(page)).toContain('título');
});

test('de la portada al cine sube con borde de hielo, y con un enlace baja', async ({
  page,
}) => {
  await page.goto('/');
  await tap(page, '[data-bar] nav a');
  await expect(page).toHaveURL('/projects');
  await clean(page);
  expect(await seen(page)).toEqual(['encima new', 'ice', 'salientes 1']);

  await tap(page, '[data-bar] nav a[href$="#contact"]');
  await expect(page).toHaveURL('/#contact');
  await expect
    .poll(() =>
      page
        .locator('#contact')
        .evaluate((e) => Math.abs(e.getBoundingClientRect().top)),
    )
    .toBeLessThan(2);
  await clean(page);
  expect(await seen(page)).toEqual([
    'encima old',
    'ice',
    'salientes 1',
    'textos arriving',
    'textos hidden',
  ]);
});

test('del cine a la ficha se acerca la cámara, y al volver se aleja', async ({
  page,
}) => {
  await page.goto('/projects');
  await page.locator('[data-row="eva"]').focus();
  await tap(page, '[data-row="eva"]');
  await expect(h1(page)).toHaveText('EVA');
  await clean(page);
  expect(await seen(page)).toEqual(['encima new', 'película', 'salientes 1']);

  await tap(page, 'main header a[href="/projects"]');
  await expect(page).toHaveURL('/projects');
  await expect(page.locator('[data-row][aria-current]')).toHaveText('EVA');
  await clean(page);
  expect(await seen(page)).toEqual(['encima old', 'película', 'salientes 1']);
});

test('la siguiente ficha empuja a la anterior y su nombre pasa a encabezado', async ({
  page,
}) => {
  await page.goto('/projects/epla');
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
  );
  await tap(page, '[data-next]');
  await expect(h1(page)).toHaveText('FBS');
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await clean(page);
  expect(await seen(page)).toEqual([
    'encima new',
    'ice',
    'salientes 1',
    'título',
  ]);

  // Atrás no se ve el nombre al pie: sube igual, sin él.
  await page.goBack();
  await expect(h1(page)).toHaveText('EPLA');
  await clean(page);
  expect(await seen(page)).toEqual(['encima new', 'ice', 'salientes 1']);
});

test(
  'las dos páginas siguen vivas durante el cambio',
  { tag: '@gpu' },
  async ({ page }) => {
    await page.goto('/projects');
    const signature = () =>
      page.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>(
          '[data-outgoing] canvas, [data-cinema] canvas',
        )!;
        const { width, height } = canvas;
        const { data } = canvas
          .getContext('2d')!
          .getImageData(0, 0, width, height);
        let sum = 0;
        for (let i = 0; i < data.length; i += 37)
          sum = (sum * 31 + data[i]!) | 0;
        return sum;
      });
    await expect.poll(signature, { timeout: 15_000 }).not.toBe(0);
    await page.waitForTimeout(800);
    await tap(page, '[data-row="epla"]');
    await page.locator('[data-outgoing]').waitFor({ state: 'attached' });
    const frames = await page.evaluate(async () => {
      const distinct = new Set<string>();
      let box = document.querySelector('[data-outgoing]');
      while (box) {
        const { width, left } = box
          .querySelector('[data-screen]')!
          .getBoundingClientRect();
        distinct.add(`${Math.round(width)} ${Math.round(left)}`);
        await new Promise(requestAnimationFrame);
        box = document.querySelector('[data-outgoing]');
      }
      return distinct.size;
    });
    // La cámara movió la pantalla del cine que se iba.
    expect(frames).toBeGreaterThan(4);
    await clean(page);
  },
);

for (const wait of [30, 120, 300, 600, 900]) {
  test(`arrepentirse a los ${wait} ms no deja restos`, async ({ page }) => {
    // Si el clic no alcanzó a cambiar de página, atrás lleva a esta.
    await page.goto('/projects');
    await page.goto('/');
    await goToPanel(page, 'epla');
    const before = await page.evaluate(() => scrollY);
    await tap(page, '#epla .actions a');
    await page.waitForTimeout(wait);
    await page.evaluate(() => history.back());
    await page.waitForTimeout(1500);
    // Según el momento, el clic alcanza o no a cambiar de página.
    await clean(page);
    const { pathname } = new URL(page.url());
    const atHome = pathname === '/';
    await expect(h1(page)).toContainText(
      atHome ? /Sebastián/ : pathname === '/projects' ? 'Proyectos' : 'EPLA',
    );
    if (atHome) expect(await page.evaluate(() => scrollY)).toBe(before);
  });
}

test('clics seguidos en distintos enlaces terminan en el último', async ({
  page,
}) => {
  await page.goto('/projects');
  await tap(page, '[data-row="epla"]');
  await tap(page, '[data-row="epla"]');
  await expect(h1(page)).toHaveText('EPLA');
  await tap(page, '[data-next]');
  await expect(h1(page)).toHaveText('FBS');
  await tap(page, '[data-next]');
  await expect(h1(page)).toHaveText('EVA');
  await tap(page, '[data-bar] nav a[href$="#skills"]');
  await expect(page).toHaveURL('/#skills');
  await clean(page);
  expect(await seen(page)).not.toContain('salientes 2');
});

test('la barra no cambia hasta que la landing se va', async ({ page }) => {
  await page.goto('/');
  const bar = page.locator('[data-bar]');
  await tap(page, '[data-bar] nav a');
  await page.locator('[data-outgoing]').waitFor({ state: 'attached' });
  expect(
    await page.evaluate(
      () =>
        !document.querySelector('[data-outgoing]') ||
        'light' in document.querySelector<HTMLElement>('[data-bar]')!.dataset,
    ),
  ).toBe(true);
  await clean(page);
  await expect(bar).not.toHaveAttribute('data-light');
});

test('los estilos son los mismos al llegar por un enlace que directo', async ({
  page,
}) => {
  test.slow();
  // Los nombres de los pingüinos se sortean en cada visita.
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  // La pantalla del cine toma su lugar exacto con el primer cuadro, y el mapa
  // marca sus islas al montarse.
  const drawn = () =>
    page.waitForFunction(() => {
      const main = document.querySelector('body > main')!;
      const hasMap = main.querySelector('[data-island]');
      if (hasMap && !main.querySelector('[data-island][data-active]'))
        return false;
      const canvas =
        document.querySelector<HTMLCanvasElement>('body > main canvas')!;
      const { data } = canvas.getContext('2d')!.getImageData(9, 9, 1, 1);
      return data[3] === 255;
    });
  const measure = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('body > main *')].map((e) => {
        const { x, y, width, height } = e.getBoundingClientRect();
        const { fontSize, color, opacity } = getComputedStyle(e);
        const box = [x, y + scrollY, width, height].map(Math.round);
        return `${e.tagName}.${e.className} ${box.join()} ${fontSize} ${color} ${e.closest('[data-appear], canvas, .text') ? '' : opacity}`;
      }),
    );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [route, link] of [
    ['/projects', '[data-bar] nav a'],
    ['/projects/epla', '[data-row="epla"]'],
  ] as const) {
    await page.goto(route);
    await drawn();
    const direct = await measure();
    await page.goto('/');
    await tap(page, '[data-bar] nav a');
    await expect(page).toHaveURL('/projects');
    if (route !== '/projects') await tap(page, link);
    await expect(page).toHaveURL(route);
    await expect.poll(measure).toEqual(direct);
  }
});

test.describe('viajes por la landing', () => {
  const positionAt = (page: Page) => page.evaluate(() => Math.round(scrollY));

  test('la cámara va directa al contacto y vuelve con atrás', async ({
    page,
  }) => {
    await page.goto('/');
    await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
    await tap(page, '[data-bar] nav a[href$="#contact"]');
    await expect(page).toHaveURL('/#contact');
    // Las láminas se quitan del camino.
    await expect(page.locator('#epla')).toHaveAttribute('data-was-skipped');
    await clean(page);
    expect(
      await page
        .locator('#contact')
        .evaluate((e) => Math.abs(e.getBoundingClientRect().top)),
    ).toBeLessThan(2);
    expect(await seen(page)).toEqual(['textos arriving', 'textos hidden']);

    await page.goBack();
    await expect(page).toHaveURL('/');
    await clean(page);
    expect(await positionAt(page)).toBe(300);
    expect(await seen(page)).toContain('textos hidden');
  });

  test('si el visitante toma el control, se detiene ahí', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'webkit', 'No tiene rueda.');
    await page.goto('/');
    await page.mouse.move(200, 300);
    await tap(page, '[data-bar] nav a[href$="#contact"]');
    await page.waitForTimeout(300);
    await page.mouse.wheel(0, 10);
    await clean(page);
    const final = await page.evaluate(
      () => document.documentElement.scrollHeight - innerHeight,
    );
    expect(await positionAt(page)).toBeLessThan(final - 200);
  });

  test('irse a mitad de un viaje conserva la posición', async ({ page }) => {
    await page.goto('/');
    await tap(page, '[data-bar] nav a[href$="#contact"]');
    await page.waitForTimeout(600);
    await tap(page, '[data-bar] nav a');
    await expect(page).toHaveURL('/projects');
    await clean(page);
    await page.goBack();
    await expect(h1(page)).toHaveText(/Sebastián/);
    await clean(page);
    expect(await positionAt(page)).toBeGreaterThan(0);
  });
});

test('con menos movimiento todo cambia al instante', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await tap(page, '[data-bar] nav a[href$="#contact"]');
  await expect(page).toHaveURL('/#contact');
  await tap(page, '[data-bar] nav a');
  await expect(page).toHaveURL('/projects');
  await tap(page, '[data-row="epla"]');
  await expect(h1(page)).toHaveText('EPLA');
  await page.goBack();
  await expect(page).toHaveURL('/projects');
  await clean(page);
  expect(await seen(page)).toEqual([]);
});

test('con menos movimiento, irse al instante no retrasa el 3D', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await tap(page, '[data-bar] nav a');
  await expect(page).toHaveURL('/projects');
  // En WebKit tardaba 8 segundos: nada le avisaba que la tarjeta terminó.
  await page.waitForFunction(
    () => {
      const canvas =
        document.querySelector<HTMLCanvasElement>('body > main canvas')!;
      const { data } = canvas.getContext('2d')!.getImageData(9, 9, 1, 1);
      return data[3] === 255;
    },
    null,
    { timeout: 6000 },
  );
});

test('el video no se corta del cine a la ficha ni al volver', async ({
  page,
  browserName,
}) => {
  test.skip(browserName === 'webkit', 'Hace falta un iPhone real.');
  // Las páginas reales todavía no tienen videos: se usan las de prueba.
  const change = (of: string, a: string) =>
    page.route(of, async (route) => {
      const answer = await route.fetch({
        url: new URL(a, route.request().url()).href,
      });
      const html = (await answer.text()).replace(
        /data-route="[^"]+"/,
        `data-route="${of}"`,
      );
      await route.fulfill({ response: answer, body: html });
    });
  await change('/projects/epla', '/lab/sheet/full');
  await change('/projects', '/lab/cinema/7');
  await page.goto('/projects');
  const video = page.locator('body > main video:visible').first();
  const running = () =>
    expect
      .poll(() =>
        video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0),
      )
      .toBe(true);
  await running();
  const id = await video.getAttribute('data-astro-transition-persist');
  await video.evaluate((v: HTMLVideoElement) => {
    v.dataset.cuts = '';
    v.addEventListener('emptied', () => (v.dataset.cuts += 'x'));
  });
  const sameVideo = page.locator(
    `body > main [data-astro-transition-persist="${id}"]`,
  );
  await tap(page, '[data-row="epla"]');
  await expect(h1(page)).toHaveText('EPLA');
  await clean(page);
  await expect(sameVideo).toHaveAttribute('data-cuts', '');
  await running();
  await page.goBack();
  await expect(page).toHaveURL('/projects');
  await clean(page);
  await expect(sameVideo).toHaveAttribute('data-cuts', '');
  await running();
  // Una precarga a medias no debe fallar cuando la prueba ya terminó.
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('de la lámina a la ficha se sigue en el mismo video', async ({
  page,
  browserName,
}) => {
  test.skip(browserName === 'webkit', 'Hace falta un iPhone real.');
  const panel = page.locator('body > main [data-panel="eva"]');
  const playing = (root: string) => () =>
    page
      .locator(`body > main ${root} [data-clips] > *`)
      .evaluateAll((clips) =>
        clips.flatMap((clip, i) =>
          clip.querySelector('video')!.paused ? [] : [i],
        ),
      );
  const onPanel = playing('[data-panel="eva"]');
  const onSheet = playing('[data-sheet]');
  await page.goto('/#eva');
  await expect.poll(onPanel).toEqual([0]);
  await expect(panel.getByRole('button')).toHaveCount(0);
  // Al terminar uno sigue el próximo, sin controles.
  await panel
    .locator('[data-clips] > :not([hidden]) video')
    .evaluate((v: HTMLVideoElement) => {
      v.currentTime = v.duration - 0.05;
    });
  await expect.poll(onPanel).toEqual([1]);
  await panel.locator('.actions a').first().click();
  await expect(page).toHaveURL('/projects/eva');
  await clean(page);
  await expect.poll(onSheet).toEqual([1]);
  await expect(
    page.locator('figure [data-playlist] [data-current]'),
  ).toHaveText('2');
  // Desde el principio: si termina durante el regreso, pasa al siguiente.
  await page
    .locator('body > main [data-sheet] [data-clips] > :not([hidden]) video')
    .first()
    .evaluate((v: HTMLVideoElement) => {
      v.currentTime = 0;
    });
  await page.goBack();
  await expect(page).toHaveURL(/\/(#eva)?$/);
  await clean(page);
  await expect.poll(onPanel).toEqual([1]);
});

test('el video llena su marco, venga de donde venga', async ({ page }) => {
  // Lo que sobra o falta del video respecto de su marco.
  const excess = () =>
    page
      .locator('body > main video:visible')
      .first()
      .evaluate((v) => {
        const [own, frame] = [v, v.parentElement!].map((e) =>
          e.getBoundingClientRect(),
        );
        return Math.max(
          Math.abs(own!.width - frame!.width),
          Math.abs(own!.height - frame!.height),
        );
      });
  const fills = () => expect.poll(excess).toBeLessThan(2);
  await page.goto('/projects/eva');
  await fills();
  await tap(page, 'main a[href="/projects"]');
  await expect(page).toHaveURL('/projects');
  await clean(page);
  await page.locator('[data-row="eva"]').focus();
  await fills();
  await page.goBack();
  await expect(page).toHaveURL('/projects/eva');
  await clean(page);
  await fills();
});

test(
  'no hay destellos en ningún cuadro',
  { tag: '@gpu' },
  async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium');
    test.slow();
    // Un fondo magenta delata cualquier hueco entre las dos páginas.
    await page.addInitScript(() => {
      const put = () =>
        document.documentElement.style.setProperty(
          'background',
          '#ff00ff',
          'important',
        );
      document.addEventListener('DOMContentLoaded', put);
      document.addEventListener('astro:after-swap', put);
    });
    await page.goto('/');
    await goToPanel(page, 'epla');
    await page.waitForTimeout(6000);
    const cdp = await context.newCDPSession(page);
    const frames: string[] = [];
    cdp.on('Page.screencastFrame', ({ data, sessionId }) => {
      frames.push(data);
      void cdp.send('Page.screencastFrameAck', { sessionId });
    });
    await cdp.send('Page.startScreencast', { format: 'png', maxWidth: 480 });
    await tap(page, '#epla .actions a');
    await expect(page).toHaveURL('/projects/epla');
    await clean(page);
    await tap(page, 'main header a[href="/projects"]');
    await expect(page).toHaveURL('/projects');
    await clean(page);
    await page.goBack();
    await expect(page).toHaveURL('/projects/epla');
    await clean(page);
    await page.goBack();
    await expect(page).toHaveURL('/');
    await clean(page);
    await cdp.send('Page.stopScreencast');

    const worst = await page.evaluate(async (list) => {
      let maximum = 0;
      for (const png of list) {
        const image = await createImageBitmap(
          await (await fetch(`data:image/png;base64,${png}`)).blob(),
        );
        const canvas = new OffscreenCanvas(image.width, image.height);
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(image, 0, 0);
        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let bad = 0;
        for (let i = 0; i < data.length; i += 4) {
          const green = data[i + 1]!;
          if (data[i]! - green > 60 && data[i + 2]! - green > 60) bad++;
        }
        maximum = Math.max(maximum, bad / (data.length / 4));
      }
      return maximum;
    }, frames);
    expect(frames.length).toBeGreaterThan(15);
    expect(worst).toBeLessThan(0.001);
  },
);
