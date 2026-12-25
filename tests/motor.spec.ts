import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    copias: number;
    programas: number;
  }
}

let errores: string[];

test.beforeEach(async ({ page }) => {
  errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
  page.on('console', (mensaje) => {
    if (mensaje.type() === 'error') errores.push(mensaje.text());
  });
  // Cada escena dibujada termina en una copia al lienzo de la página.
  await page.addInitScript(() => {
    window.copias = 0;
    window.programas = 0;
    const { prototype } = WebGL2RenderingContext;
    const enlazar = prototype.linkProgram;
    prototype.linkProgram = function (programa) {
      window.programas++;
      enlazar.call(this, programa);
    };
    const original = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (
      this: CanvasRenderingContext2D,
      ...args: unknown[]
    ) {
      window.copias++;
      Reflect.apply(original, this, args);
    } as typeof original;
  });
});

test.afterEach(() => expect(errores).toEqual([]));

const abrir = async (page: Page, consulta: string) => {
  await page.goto(`/lab/engine?${consulta}`);
  await expect
    .poll(() => page.evaluate(() => window.copias))
    .toBeGreaterThan(0);
};

const imagen = (page: Page) =>
  page
    .locator('[data-lab] canvas')
    .evaluate((lienzo: HTMLCanvasElement) => lienzo.toDataURL());

const memoria = (page: Page) =>
  page.evaluate(() => {
    const { geometrias, texturas } = window.lab!.medir();
    return { geometrias, texturas };
  });

/** Cuántas veces se dibuja en medio segundo. */
const dibujosEnUnRato = async (page: Page) => {
  const antes = await page.evaluate(() => window.copias);
  await page.waitForTimeout(500);
  return (await page.evaluate(() => window.copias)) - antes;
};

const ocultarPestana = (page: Page, oculta: boolean) =>
  page.evaluate((valor) => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => valor,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, oculta);

/**
 * Recorre en una sola página todas las combinaciones de una escena y devuelve
 * las que no dibujaron un paisaje (menos de 5 colores).
 */
const recorrer = (page: Page, escena: string, campos: string[]) =>
  page.evaluate(
    async ([tipo, ...ids]) => {
      const lista = (id: string) =>
        document.getElementById(id) as HTMLSelectElement;
      const cambiar = (id: string, valor: string) => {
        lista(id).value = valor;
        lista(id).dispatchEvent(new Event('change'));
      };
      const lienzo =
        document.querySelector<HTMLCanvasElement>('[data-lab] canvas')!;
      const vacias: string[] = [];
      let total = 0;
      cambiar('scene', tipo!);

      const probar = async (pendientes: string[], nombre: string) => {
        const [campo, ...resto] = pendientes;
        if (campo) {
          for (const { value } of [...lista(campo).options]) {
            cambiar(campo, value);
            await probar(resto, `${nombre} ${value}`);
          }
          return;
        }
        await new Promise(requestAnimationFrame);
        const { data } = lienzo
          .getContext('2d')!
          .getImageData(0, 0, lienzo.width, lienzo.height);
        const colores = new Set(new Uint32Array(data.buffer));
        if (colores.size < 5) vacias.push(nombre);
        total++;
      };
      await probar(ids, tipo!);
      return { vacias, total };
    },
    [escena, ...campos],
  );

const recorridos: [string, string[], number][] = [
  ['ambient', ['ambient'], 5],
  ['shore', ['project', 'ambient'], 35],
  ['cinema', ['project'], 7],
  ['map', ['project'], 7],
  ['element', ['element'], 29],
];
for (const [escena, campos, cuantas] of recorridos) {
  test(`dibuja todas las combinaciones: ${escena}`, async ({ page }) => {
    await abrir(page, 'scene=ambient');
    const antes = await page.evaluate(() => window.programas);
    const { vacias, total } = await recorrer(page, escena, campos);
    expect(vacias).toEqual([]);
    expect(total).toBe(cuantas);
    // Todo se compiló antes de empezar: ninguna escena congela la página.
    expect(await page.evaluate(() => window.programas)).toBe(antes);
  });
}

for (const escena of ['home', 'drill']) {
  test(`la cámara recorre las paradas: ${escena}`, async ({ page }) => {
    await abrir(page, `scene=${escena}&stop=0`);
    const inicio = await imagen(page);
    await page.locator('#paso').fill('3');
    await page.waitForTimeout(1200);
    expect(await imagen(page)).not.toBe(inicio);
    expect(await page.evaluate(() => window.programas)).toBe(9);
  });
}

test('se detiene con la pestaña oculta y sigue al volver', async ({ page }) => {
  await abrir(page, 'scene=ambient&ambient=dia');
  expect(await dibujosEnUnRato(page)).toBeGreaterThan(0);
  await ocultarPestana(page, true);
  expect(await dibujosEnUnRato(page)).toBe(0);
  await ocultarPestana(page, false);
  expect(await dibujosEnUnRato(page)).toBeGreaterThan(0);
});

test('no dibuja lo que está fuera de la pantalla', async ({ page }) => {
  await abrir(page, 'scene=ambient&ambient=dia');
  const mover = (margen: string) =>
    page.locator('[data-lab]').evaluate((seccion: HTMLElement, valor) => {
      seccion.style.marginTop = valor;
    }, margen);
  await mover('3000px');
  await page.waitForTimeout(100);
  expect(await dibujosEnUnRato(page)).toBe(0);
  await mover('0px');
  expect(await dibujosEnUnRato(page)).toBeGreaterThan(0);
});

test('una escena en pausa no avanza', async ({ page }) => {
  await abrir(page, 'scene=shore&project=eva&ambient=ventisca');
  const reloj = () => page.evaluate(() => window.lab!.medir().tiempo!);
  const pausar = page.getByRole('button', { name: 'Pausar' });

  await pausar.click();
  const detenida = await reloj();
  await page.waitForTimeout(400);
  expect(await reloj()).toBe(detenida);

  await pausar.click();
  await expect.poll(reloj).toBeGreaterThan(detenida);
});

test.describe('con menos movimiento', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('la escena queda quieta', async ({ page }) => {
    await abrir(page, 'scene=shore&project=epla&ambient=dia');
    await page.waitForTimeout(1200);
    const antes = await imagen(page);
    expect(await dibujosEnUnRato(page)).toBe(0);
    expect(await imagen(page)).toBe(antes);
  });
});

test('cambiar de escena libera la memoria de la anterior', async ({ page }) => {
  await abrir(page, 'scene=home');
  const vuelta = async () => {
    for (const escena of ['shore', 'cinema', 'map', 'drill', 'home']) {
      await page.locator('#scene').selectOption(escena);
      await page.waitForTimeout(60);
    }
  };
  await vuelta();
  await page.waitForTimeout(400);
  const antes = await memoria(page);
  await vuelta();
  await vuelta();
  await page.waitForTimeout(400);
  expect(await memoria(page)).toEqual(antes);
});

test('se adapta al pasar de computadora a celular', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Solo una ventana de computadora cambia de ancho.');
  await abrir(page, 'scene=map&project=erp');
  const lienzo = page.locator('[data-lab] canvas');
  for (const ancho of [390, 1280, 700]) {
    await page.setViewportSize({ width: ancho, height: 800 });
    // El lienzo cubre la sección, con un margen de unos pocos píxeles.
    await expect
      .poll(() =>
        lienzo.evaluate((e) => e.clientWidth - e.parentElement!.clientWidth),
      )
      .toBeGreaterThanOrEqual(0);
    await expect
      .poll(() =>
        lienzo.evaluate((e) => e.clientWidth - e.parentElement!.clientWidth),
      )
      .toBeLessThan(16);
  }
});

for (const { ms, ahorra } of [
  { ms: 16.7, ahorra: false },
  { ms: 25, ahorra: false },
  { ms: 60, ahorra: true },
]) {
  test(`con cuadros de ${ms} ms ${ahorra ? 'baja' : 'no baja'} la resolución`, async ({
    page,
  }) => {
    // El motor cree que cada cuadro tarda eso, tarde lo que tarde de verdad.
    await page.addInitScript((paso) => {
      const pedir = window.requestAnimationFrame.bind(window);
      let reloj = 5000;
      let ultimo = 0;
      window.requestAnimationFrame = (tarea) =>
        pedir((real) => {
          if (real !== ultimo) reloj += paso;
          ultimo = real;
          tarea(reloj);
        });
    }, ms);
    await abrir(page, 'scene=shore&project=epla&ambient=dia');
    const ancho = () =>
      page
        .locator('[data-lab] canvas')
        .evaluate((lienzo: HTMLCanvasElement) => lienzo.width);
    const alEmpezar = await ancho();
    await expect
      .poll(() => page.evaluate(() => window.lab!.medir().cuadros))
      // Bastan 82 cuadros lentos para bajarla.
      .toBeGreaterThan(120);
    if (ahorra) expect(await ancho()).toBeLessThan(alEmpezar);
    else expect(await ancho()).toBe(alEmpezar);
  });
}
