import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'es-PE' });

let errores: string[];
test.beforeEach(async ({ page, browserName }) => {
  if (browserName === 'webkit') test.slow();
  errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
  // Anota lo que aparece durante los cambios de página.
  await page.addInitScript(() => {
    const visto = new Set<string>();
    Object.assign(window, { visto });
    const anotar = () => {
      const raiz = document.documentElement;
      if (raiz.dataset.encima) visto.add(`encima ${raiz.dataset.encima}`);
      if (raiz.dataset.textos) visto.add(`textos ${raiz.dataset.textos}`);
      const salientes = document.querySelectorAll('[data-saliente]').length;
      if (salientes) visto.add(`salientes ${salientes}`);
      if (document.querySelector('.pelicula-viajera')) visto.add('película');
      if (document.querySelector('.titulo-viajero')) visto.add('título');
      if (document.querySelector('[data-canto]:not([hidden])')) {
        visto.add('hielo');
      }
      requestAnimationFrame(anotar);
    };
    requestAnimationFrame(anotar);
  });
});
test.afterEach(() => expect(errores).toEqual([]));

const visto = (page: Page) =>
  page.evaluate(() => {
    const { visto } = window as unknown as { visto: Set<string> };
    const lista = [...visto].sort();
    visto.clear();
    return lista;
  });

/** Clic directo: no espera a que la página quede quieta. */
const tocar = (page: Page, selector: string) =>
  page.evaluate(
    (s) => document.querySelector<HTMLElement>(s)!.click(),
    selector,
  );

/** Nada de la transición se queda en la página. */
const limpia = async (page: Page) => {
  const sobra = () =>
    page.evaluate(() => {
      const main = document.querySelector<HTMLElement>('main')!;
      return [
        ...document.querySelectorAll(
          '[data-saliente], .pelicula-viajera, .titulo-viajero, [data-canto]:not([hidden]), [data-sombra-vista]:not([hidden]), [data-saltada], [data-origen], [data-sin-textos]',
        ),
      ]
        .map((e) => e.outerHTML.slice(0, 80))
        .concat(
          document.documentElement.dataset.encima ?? [],
          document.documentElement.dataset.textos ?? [],
          main.getAttribute('style') || [],
          [...document.querySelectorAll<HTMLElement>('main *')]
            .filter(
              (e) =>
                e.style.visibility === 'hidden' && !e.closest('[data-portada]'),
            )
            .map((e) => `oculto: ${e.className}`),
        );
    });
  // El WebKit de Playwright dibuja sin tarjeta gráfica, a pocos cuadros por
  // segundo: tarda más en llegar al final, pero tiene que llegar.
  await expect.poll(sobra, { timeout: 20_000 }).toEqual([]);
};

const irALamina = async (page: Page, id: string) => {
  await page.evaluate((s) => {
    const top = document.getElementById(s)!.getBoundingClientRect().top;
    scrollTo({ top: top + scrollY + innerHeight * 0.1, behavior: 'instant' });
  }, id);
  await expect(page.locator(`#${id}`)).toHaveAttribute('data-aqui');
};
const enLamina = (page: Page, id: string) =>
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
  await irALamina(page, 'eva');
  await tocar(page, '#eva .acciones a');
  await expect(page).toHaveURL('/projects/eva');
  await expect(h1(page)).toHaveText('EVA');
  await limpia(page);
  expect(await visto(page)).toEqual([
    'encima nueva',
    'película',
    'salientes 1',
    'título',
  ]);
  expect(await page.evaluate(() => scrollY)).toBe(0);

  await page.goBack();
  await expect(page).toHaveURL('/');
  await enLamina(page, 'eva');
  await limpia(page);
  expect(await visto(page)).toEqual([
    'encima vieja',
    'película',
    'salientes 1',
    'título',
  ]);

  await page.goForward();
  await expect(h1(page)).toHaveText('EVA');
  await limpia(page);
  expect(await visto(page)).toContain('película');
});

test('de una lámina al cine, que se abre en ese proyecto', async ({ page }) => {
  await page.goto('/');
  await irALamina(page, 'seima');
  await tocar(page, '[data-barra] nav a');
  await expect(page).toHaveURL('/projects');
  await expect(page.locator('[data-fila][aria-current]')).toHaveText('SEIMA');
  await limpia(page);
  expect(await visto(page)).toContain('título');

  await page.goBack();
  await enLamina(page, 'seima');
  await limpia(page);
  expect(await visto(page)).toContain('título');
});

test('de la portada al cine sube con borde de hielo, y con un enlace baja', async ({
  page,
}) => {
  await page.goto('/');
  await tocar(page, '[data-barra] nav a');
  await expect(page).toHaveURL('/projects');
  await limpia(page);
  expect(await visto(page)).toEqual(['encima nueva', 'hielo', 'salientes 1']);

  await tocar(page, '[data-barra] nav a[href$="#contact"]');
  await expect(page).toHaveURL('/#contact');
  await expect
    .poll(() =>
      page
        .locator('#contact')
        .evaluate((e) => Math.abs(e.getBoundingClientRect().top)),
    )
    .toBeLessThan(2);
  await limpia(page);
  expect(await visto(page)).toEqual([
    'encima vieja',
    'hielo',
    'salientes 1',
    'textos llegan',
    'textos ocultos',
  ]);
});

test('del cine a la ficha se acerca la cámara, y al volver se aleja', async ({
  page,
}) => {
  await page.goto('/projects');
  await page.locator('[data-fila="eva"]').focus();
  await tocar(page, '[data-fila="eva"]');
  await expect(h1(page)).toHaveText('EVA');
  await limpia(page);
  expect(await visto(page)).toEqual([
    'encima nueva',
    'película',
    'salientes 1',
  ]);

  await tocar(page, 'main header a[href="/projects"]');
  await expect(page).toHaveURL('/projects');
  await expect(page.locator('[data-fila][aria-current]')).toHaveText('EVA');
  await limpia(page);
  expect(await visto(page)).toEqual([
    'encima vieja',
    'película',
    'salientes 1',
  ]);
});

test('la siguiente ficha empuja a la anterior y su nombre pasa a encabezado', async ({
  page,
}) => {
  await page.goto('/projects/epla');
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
  );
  await tocar(page, '[data-siguiente]');
  await expect(h1(page)).toHaveText('ERP');
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await limpia(page);
  expect(await visto(page)).toEqual([
    'encima nueva',
    'hielo',
    'salientes 1',
    'título',
  ]);

  // Atrás no se ve el nombre al pie: sube igual, sin él.
  await page.goBack();
  await expect(h1(page)).toHaveText('EPLA');
  await limpia(page);
  expect(await visto(page)).toEqual(['encima nueva', 'hielo', 'salientes 1']);
});

test('las dos páginas siguen vivas durante el cambio', async ({ page }) => {
  await page.goto('/projects');
  const firma = () =>
    page.evaluate(() => {
      const lienzo = document.querySelector<HTMLCanvasElement>(
        '[data-saliente] canvas, [data-cine] canvas',
      )!;
      const { width, height } = lienzo;
      const { data } = lienzo
        .getContext('2d')!
        .getImageData(0, 0, width, height);
      let suma = 0;
      for (let i = 0; i < data.length; i += 37)
        suma = (suma * 31 + data[i]!) | 0;
      return suma;
    });
  await expect.poll(firma, { timeout: 15_000 }).not.toBe(0);
  await page.waitForTimeout(800);
  await tocar(page, '[data-fila="epla"]');
  await page.locator('[data-saliente]').waitFor({ state: 'attached' });
  const cuadros = await page.evaluate(async () => {
    const vistos = new Set<string>();
    let caja = document.querySelector('[data-saliente]');
    while (caja) {
      const { width, left } = caja
        .querySelector('[data-pantalla]')!
        .getBoundingClientRect();
      vistos.add(`${Math.round(width)} ${Math.round(left)}`);
      await new Promise(requestAnimationFrame);
      caja = document.querySelector('[data-saliente]');
    }
    return vistos.size;
  });
  // La cámara movió la pantalla del cine que se iba.
  expect(cuadros).toBeGreaterThan(4);
  await limpia(page);
});

for (const espera of [30, 120, 300, 600, 900]) {
  test(`arrepentirse a los ${espera} ms no deja restos`, async ({ page }) => {
    // Si el clic no alcanzó a cambiar de página, atrás lleva a esta.
    await page.goto('/projects');
    await page.goto('/');
    await irALamina(page, 'epla');
    const antes = await page.evaluate(() => scrollY);
    await tocar(page, '#epla .acciones a');
    await page.waitForTimeout(espera);
    await page.evaluate(() => history.back());
    await page.waitForTimeout(1500);
    // Según el momento, el clic alcanza o no a cambiar de página.
    await limpia(page);
    const { pathname } = new URL(page.url());
    const enInicio = pathname === '/';
    await expect(h1(page)).toContainText(
      enInicio ? /Sebastián/ : pathname === '/projects' ? 'Proyectos' : 'EPLA',
    );
    if (enInicio) expect(await page.evaluate(() => scrollY)).toBe(antes);
  });
}

test('clics seguidos en distintos enlaces terminan en el último', async ({
  page,
}) => {
  await page.goto('/projects');
  await tocar(page, '[data-fila="epla"]');
  await tocar(page, '[data-fila="epla"]');
  await expect(h1(page)).toHaveText('EPLA');
  await tocar(page, '[data-siguiente]');
  await expect(h1(page)).toHaveText('ERP');
  await tocar(page, '[data-siguiente]');
  await expect(h1(page)).toHaveText('EVA');
  await tocar(page, '[data-barra] nav a[href$="#skills"]');
  await expect(page).toHaveURL('/#skills');
  await limpia(page);
  expect(await visto(page)).not.toContain('salientes 2');
});

test('la barra no cambia hasta que la landing se va', async ({ page }) => {
  await page.goto('/');
  const barra = page.locator('[data-barra]');
  await tocar(page, '[data-barra] nav a');
  await page.locator('[data-saliente]').waitFor({ state: 'attached' });
  expect(
    await page.evaluate(
      () =>
        !document.querySelector('[data-saliente]') ||
        'clara' in document.querySelector<HTMLElement>('[data-barra]')!.dataset,
    ),
  ).toBe(true);
  await limpia(page);
  await expect(barra).not.toHaveAttribute('data-clara');
});

test('los estilos son los mismos al llegar por un enlace que directo', async ({
  page,
}) => {
  test.slow();
  // La pantalla del cine toma su lugar exacto con el primer cuadro.
  const dibujada = () =>
    page.waitForFunction(() => {
      const lienzo =
        document.querySelector<HTMLCanvasElement>('body > main canvas')!;
      const { data } = lienzo.getContext('2d')!.getImageData(9, 9, 1, 1);
      return data[3] === 255;
    });
  const medir = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('body > main *')].map((e) => {
        const { x, y, width, height } = e.getBoundingClientRect();
        const { fontSize, color, opacity } = getComputedStyle(e);
        const caja = [x, y + scrollY, width, height].map(Math.round);
        return `${e.tagName}.${e.className} ${caja.join()} ${fontSize} ${color} ${e.closest('[data-aparece], canvas, .texto') ? '' : opacity}`;
      }),
    );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [ruta, enlace] of [
    ['/projects', '[data-barra] nav a'],
    ['/projects/epla', '[data-fila="epla"]'],
  ] as const) {
    await page.goto(ruta);
    await dibujada();
    const directo = await medir();
    await page.goto('/');
    await tocar(page, '[data-barra] nav a');
    await expect(page).toHaveURL('/projects');
    if (ruta !== '/projects') await tocar(page, enlace);
    await expect(page).toHaveURL(ruta);
    await expect.poll(medir).toEqual(directo);
  }
});

test.describe('viajes por la landing', () => {
  const posicion = (page: Page) => page.evaluate(() => Math.round(scrollY));

  test('la cámara va directa al contacto y vuelve con atrás', async ({
    page,
  }) => {
    await page.goto('/');
    await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
    await tocar(page, '[data-barra] nav a[href$="#contact"]');
    await expect(page).toHaveURL('/#contact');
    // Las láminas se quitan del camino.
    await expect(page.locator('#epla')).toHaveAttribute('data-saltada');
    await limpia(page);
    expect(
      await page
        .locator('#contact')
        .evaluate((e) => Math.abs(e.getBoundingClientRect().top)),
    ).toBeLessThan(2);
    expect(await visto(page)).toEqual(['textos llegan', 'textos ocultos']);

    await page.goBack();
    await expect(page).toHaveURL('/');
    await limpia(page);
    expect(await posicion(page)).toBe(300);
    expect(await visto(page)).toContain('textos ocultos');
  });

  test('si el visitante toma el control, se detiene ahí', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'webkit', 'No tiene rueda.');
    await page.goto('/');
    await page.mouse.move(200, 300);
    await tocar(page, '[data-barra] nav a[href$="#contact"]');
    await page.waitForTimeout(300);
    await page.mouse.wheel(0, 10);
    await limpia(page);
    const final = await page.evaluate(
      () => document.documentElement.scrollHeight - innerHeight,
    );
    expect(await posicion(page)).toBeLessThan(final - 200);
  });

  test('irse a mitad de un viaje conserva la posición', async ({ page }) => {
    await page.goto('/');
    await tocar(page, '[data-barra] nav a[href$="#contact"]');
    await page.waitForTimeout(600);
    await tocar(page, '[data-barra] nav a');
    await expect(page).toHaveURL('/projects');
    await limpia(page);
    await page.goBack();
    await expect(h1(page)).toHaveText(/Sebastián/);
    await limpia(page);
    expect(await posicion(page)).toBeGreaterThan(0);
  });
});

test('con menos movimiento todo cambia al instante', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await tocar(page, '[data-barra] nav a[href$="#contact"]');
  await expect(page).toHaveURL('/#contact');
  await tocar(page, '[data-barra] nav a');
  await expect(page).toHaveURL('/projects');
  await tocar(page, '[data-fila="epla"]');
  await expect(h1(page)).toHaveText('EPLA');
  await page.goBack();
  await expect(page).toHaveURL('/projects');
  await limpia(page);
  expect(await visto(page)).toEqual([]);
});

test('con menos movimiento, irse al instante no retrasa el 3D', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await tocar(page, '[data-barra] nav a');
  await expect(page).toHaveURL('/projects');
  // En WebKit tardaba 8 segundos: nada le avisaba que la tarjeta terminó.
  await page.waitForFunction(
    () => {
      const lienzo =
        document.querySelector<HTMLCanvasElement>('body > main canvas')!;
      const { data } = lienzo.getContext('2d')!.getImageData(9, 9, 1, 1);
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
  const cambiar = (de: string, a: string) =>
    page.route(de, async (ruta) => {
      const respuesta = await ruta.fetch({
        url: new URL(a, ruta.request().url()).href,
      });
      const html = (await respuesta.text()).replace(
        /data-ruta="[^"]+"/,
        `data-ruta="${de}"`,
      );
      await ruta.fulfill({ response: respuesta, body: html });
    });
  await cambiar('/projects/epla', '/lab/sheet/full');
  await cambiar('/projects', '/lab/cinema/7');
  await page.goto('/projects');
  const video = page.locator('body > main video:visible').first();
  const enMarcha = () =>
    expect
      .poll(() =>
        video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0),
      )
      .toBe(true);
  await enMarcha();
  const id = await video.getAttribute('data-astro-transition-persist');
  await video.evaluate((v: HTMLVideoElement) => {
    v.dataset.cortes = '';
    v.addEventListener('emptied', () => (v.dataset.cortes += 'x'));
  });
  const mismo = page.locator(
    `body > main [data-astro-transition-persist="${id}"]`,
  );
  await tocar(page, '[data-fila="epla"]');
  await expect(h1(page)).toHaveText('EPLA');
  await limpia(page);
  await expect(mismo).toHaveAttribute('data-cortes', '');
  await enMarcha();
  await page.goBack();
  await expect(page).toHaveURL('/projects');
  await limpia(page);
  await expect(mismo).toHaveAttribute('data-cortes', '');
  await enMarcha();
  // Una precarga a medias no debe fallar cuando la prueba ya terminó.
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('no hay destellos en ningún cuadro', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium');
  test.slow();
  // Un fondo magenta delata cualquier hueco entre las dos páginas.
  await page.addInitScript(() => {
    const poner = () =>
      document.documentElement.style.setProperty(
        'background',
        '#ff00ff',
        'important',
      );
    document.addEventListener('DOMContentLoaded', poner);
    document.addEventListener('astro:after-swap', poner);
  });
  await page.goto('/');
  await irALamina(page, 'epla');
  await page.waitForTimeout(6000);
  const cdp = await context.newCDPSession(page);
  const cuadros: string[] = [];
  cdp.on('Page.screencastFrame', ({ data, sessionId }) => {
    cuadros.push(data);
    void cdp.send('Page.screencastFrameAck', { sessionId });
  });
  await cdp.send('Page.startScreencast', { format: 'png', maxWidth: 480 });
  await tocar(page, '#epla .acciones a');
  await expect(page).toHaveURL('/projects/epla');
  await limpia(page);
  await tocar(page, 'main header a[href="/projects"]');
  await expect(page).toHaveURL('/projects');
  await limpia(page);
  await page.goBack();
  await expect(page).toHaveURL('/projects/epla');
  await limpia(page);
  await page.goBack();
  await expect(page).toHaveURL('/');
  await limpia(page);
  await cdp.send('Page.stopScreencast');

  const peor = await page.evaluate(async (lista) => {
    let maximo = 0;
    for (const png of lista) {
      const imagen = await createImageBitmap(
        await (await fetch(`data:image/png;base64,${png}`)).blob(),
      );
      const lienzo = new OffscreenCanvas(imagen.width, imagen.height);
      const ctx = lienzo.getContext('2d')!;
      ctx.drawImage(imagen, 0, 0);
      const { data } = ctx.getImageData(0, 0, lienzo.width, lienzo.height);
      let malos = 0;
      for (let i = 0; i < data.length; i += 4) {
        const verde = data[i + 1]!;
        if (data[i]! - verde > 60 && data[i + 2]! - verde > 60) malos++;
      }
      maximo = Math.max(maximo, malos / (data.length / 4));
    }
    return maximo;
  }, cuadros);
  expect(cuadros.length).toBeGreaterThan(15);
  expect(peor).toBeLessThan(0.001);
});
