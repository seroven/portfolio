import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    contextos: number;
    soltar?: boolean;
  }
}

let errores: string[];

// El WebKit de Playwright en Windows no reproduce video: se queda cargando para
// siempre. Ahí se quitan los videos y se prueba todo lo demás.
test.beforeEach(async ({ page, browserName }) => {
  if (browserName === 'webkit') {
    await page.route(/\/lab(\/projects.*)?$/, async (ruta) => {
      const respuesta = await ruta.fetch();
      const html = await respuesta.text();
      await ruta.fulfill({
        response: respuesta,
        body: html.replace(/ src="[^"]+\.webm"/g, ''),
      });
    });
  }
  errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
  await page.addInitScript(() => {
    window.contextos = 0;
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: unknown[]
    ) {
      if (String(args[0]).startsWith('webgl')) window.contextos++;
      return Reflect.apply(original, this, args);
    } as typeof original;
  });
});

test.afterEach(() => expect(errores).toEqual([]));

/** Espera a que la escena esté dibujada en la página actual. */
const escenaLista = (page: Page) =>
  expect
    .poll(
      () =>
        page.evaluate(() => {
          const lienzo =
            document.querySelector<HTMLCanvasElement>('[data-escena]');
          return lienzo?.getContext('2d')?.getImageData(2, 2, 1, 1).data[3];
        }),
      // Con la caché vacía, Firefox tarda unos 4 s en preparar los sombreadores.
      { timeout: 15_000 },
    )
    .toBe(255);

const videoVisible = (page: Page) => page.locator('video:visible');

const enMarcha = async (page: Page) => {
  if (page.context().browser()?.browserType().name() === 'webkit') return;
  await expect
    .poll(() =>
      videoVisible(page).evaluate(
        (v: HTMLVideoElement) => !v.paused && v.currentTime > 0,
      ),
    )
    .toBe(true);
};

test('la escena sigue viva y no se crea otro contexto WebGL', async ({
  page,
}) => {
  await page.goto('/lab');
  await escenaLista(page);
  const antes = await page.evaluate(() => window.lab!.medir().cuadros);

  await page.getByRole('link', { name: 'Ir al cine' }).click();
  await expect(page).toHaveURL('/lab/projects');
  await page.getByRole('link', { name: 'Ver EPLA' }).click();
  await expect(page).toHaveURL('/lab/projects/epla');
  await escenaLista(page);

  // El contador solo sigue si nunca se recargó la página.
  expect(
    await page.evaluate(() => window.lab!.medir().cuadros),
  ).toBeGreaterThan(antes);
  expect(await page.evaluate(() => window.contextos)).toBe(1);
});

test('nada tapa el paisaje', async ({ page }) => {
  await page.goto('/lab');
  await escenaLista(page);
  // Una esquina sin texto: si no cambia al quitar la escena, algo la cubre.
  const { height } = page.viewportSize()!;
  const clip = { x: 0, y: height - 60, width: 120, height: 60 };
  const con = await page.screenshot({ clip });
  await page
    .locator('.fondo')
    .evaluate((e: HTMLElement) => (e.style.visibility = 'hidden'));
  expect(con.equals(await page.screenshot({ clip }))).toBe(false);
});

test('la página se puede usar mientras se prepara la escena', async ({
  page,
}) => {
  // La tarjeta gráfica no avisa que terminó hasta que la prueba lo permite.
  await page.addInitScript(() => {
    const { prototype } = WebGL2RenderingContext;
    const original = prototype.getSyncParameter;
    prototype.getSyncParameter = function (...args) {
      return window.soltar ? original.apply(this, args) : this.UNSIGNALED;
    };
  });
  const alfa = () =>
    page
      .locator('[data-escena]')
      .evaluate(
        (e: HTMLCanvasElement) =>
          e.getContext('2d')!.getImageData(2, 2, 1, 1).data[3],
      );
  const espera = () =>
    page.locator('.fondo').evaluate((e) => getComputedStyle(e).backgroundImage);

  await page.goto('/lab');
  await page.waitForTimeout(500);
  expect(await alfa()).toBe(0);
  const portada = await espera();
  expect(portada).toContain('linear-gradient');

  await page.getByRole('link', { name: 'Ir a EPLA' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('EPLA');
  expect(await alfa()).toBe(0);
  expect(await espera()).not.toBe(portada);

  await page.evaluate(() => (window.soltar = true));
  await escenaLista(page);
});

test('el video sigue en marcha del cine a la ficha y al volver', async ({
  page,
  browserName,
}) => {
  test.skip(browserName === 'webkit', 'Hace falta un iPhone real.');
  await page.goto('/lab/projects');
  await page.getByRole('button', { name: 'ERP' }).click();
  await enMarcha(page);
  await videoVisible(page).evaluate((v: HTMLVideoElement) => {
    v.dataset.marca = 'original';
    v.dataset.cortes = '0';
    for (const tipo of ['pause', 'emptied']) {
      v.addEventListener(tipo, () => (v.dataset.cortes += tipo));
    }
  });

  await page.getByRole('link', { name: 'Ver ERP' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ERP');
  await expect(videoVisible(page)).toHaveAttribute('data-marca', 'original');
  await enMarcha(page);

  await page.goBack();
  await expect(page).toHaveURL('/lab/projects');
  // El cine conserva el proyecto que se estaba viendo.
  await expect(page.getByRole('button', { name: 'ERP' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(videoVisible(page)).toHaveAttribute('data-marca', 'original');
  await enMarcha(page);
  await expect(videoVisible(page)).toHaveAttribute('data-cortes', '0');
});

test('el nombre y la ventana viajan hasta la ficha', async ({ page }) => {
  await page.goto('/lab/projects');
  test.skip(
    !(await page.evaluate(() => 'startViewTransition' in document)),
    'Este navegador cambia de página sin animación.',
  );
  await page.evaluate(() => {
    document.addEventListener('astro:after-swap', () => {
      setTimeout(() => {
        const grupos = document
          .getAnimations()
          .map((a) => (a.effect as KeyframeEffect).pseudoElement ?? '');
        document.body.dataset.viajan = grupos.join(' ');
      }, 250);
    });
  });
  await page.getByRole('link', { name: 'Ver EPLA' }).click();
  const cuerpo = page.locator('body');
  await expect(cuerpo).toHaveAttribute('data-viajan', /group\(ventana-epla\)/);
  await expect(cuerpo).toHaveAttribute('data-viajan', /group\(nombre-epla\)/);
});

test('atrás, adelante, recarga y entrada directa', async ({ page }) => {
  await page.goto('/lab/projects/seima');
  const titulo = page.getByRole('heading', { level: 1 });
  await expect(titulo).toHaveText('SEIMA');
  await escenaLista(page);
  await enMarcha(page);

  await page.evaluate(() => scrollTo(0, 300));
  await page.getByRole('link', { name: 'Siguiente proyecto' }).click();
  await expect(titulo).toHaveText('EPLA');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);

  await page.goBack();
  await expect(titulo).toHaveText('SEIMA');

  await page.goForward();
  await expect(titulo).toHaveText('EPLA');

  await page.reload();
  await expect(titulo).toHaveText('EPLA');
  await escenaLista(page);
});

test('restaura la posición al volver', async ({ page }) => {
  await page.goto('/lab');
  await page.evaluate(() => scrollTo(0, 250));
  await page.evaluate(() =>
    document.querySelector<HTMLElement>('a[href="/lab/projects"]')!.click(),
  );
  await expect(page).toHaveURL('/lab/projects');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL('/lab');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(250);
});

/** El título de la página que corresponde a la dirección actual. */
const paginaYDireccion = (page: Page) =>
  page.evaluate(() => {
    const id = location.pathname.match(/\/lab\/projects\/(\w+)/)?.[1];
    return {
      titulo: document.querySelector('h1')?.textContent?.trim(),
      esperado: id?.toUpperCase() ?? 'Cine',
    };
  });

const debenCoincidir = async (page: Page) => {
  await page.waitForTimeout(1500);
  // Con el equipo cargado la página tarda más en terminar de cambiar.
  await expect
    .poll(async () => {
      const { titulo, esperado } = await paginaYDireccion(page);
      return titulo === esperado ? 'coinciden' : `${titulo}, no ${esperado}`;
    })
    .toBe('coinciden');
};

for (const espera of [50, 110, 150, 200, 240]) {
  test(`volver a los ${espera} ms de un clic no desincroniza la dirección`, async ({
    page,
  }) => {
    await page.goto('/lab/projects');
    await page.getByRole('link', { name: 'Ver EPLA' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('EPLA');
    await page.waitForTimeout(900);
    await page.evaluate(async (ms) => {
      // Desde que se pone una página, su dirección es la suya.
      const malas: string[] = [];
      Object.assign(window, { malas });
      document.addEventListener('astro:after-swap', () => {
        const ruta = document.documentElement.dataset.ruta!;
        if (ruta.replace(/\/$/, '') !== location.pathname.replace(/\/$/, '')) {
          malas.push(`${ruta} con ${location.pathname}`);
        }
      });
      document
        .querySelector<HTMLElement>('main a[href="/lab/projects/erp"]')!
        .click();
      await new Promise((listo) => setTimeout(listo, ms));
      history.back();
    }, espera);
    await debenCoincidir(page);
    expect(
      await page.evaluate(() => (window as { malas?: string[] }).malas),
    ).toEqual([]);
  });
}

for (const espera of [0, 60, 120, 300]) {
  test(`arrepentirse y volver a entrar a los ${espera} ms conserva el historial`, async ({
    page,
  }) => {
    // Sin la entrada de nubes, que taparía la barra.
    await page.addInitScript(() => sessionStorage.setItem('entrada', 'vista'));
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // Mientras el navegador fotografía la página, el mouse no llega a nada: el
    // clic se lanza desde dentro. La tecla lo cuenta como gesto de una persona;
    // sin gesto, el navegador se salta esa entrada al volver.
    const entrar = async () => {
      await page.keyboard.press('a');
      await page
        .locator('[data-barra] a[href="/projects"]')
        .evaluate((enlace: HTMLElement) => enlace.click());
    };
    // Vuelve atrás apenas se pone la página, antes de que termine de cargar.
    await page.evaluate(
      () =>
        void document.addEventListener(
          'astro:after-swap',
          () => {
            addEventListener('popstate', () => {
              Object.assign(window, { arrepentido: true });
            });
            setTimeout(() => history.back(), 50);
          },
          { once: true },
        ),
    );
    await entrar();
    // El segundo clic va cuando el navegador ya volvió. Antes sería un clic hacia
    // la página en la que se está, y lo correcto es terminar en la portada.
    await page.waitForFunction(() => 'arrepentido' in window);
    await page.waitForTimeout(espera);
    await entrar();
    await page.waitForTimeout(2500);
    await expect(page).toHaveURL('/projects');
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(page.locator('[data-inmersion]')).toHaveCount(1);
  });
}

test('clics seguidos y cambios de idea no rompen la navegación', async ({
  page,
}) => {
  await page.goto('/lab/projects');
  await page.getByRole('link', { name: 'Ver EPLA' }).dblclick();
  await expect(page).toHaveURL('/lab/projects/epla');

  // Cambia de destino mientras la transición anterior sigue en curso.
  await page.getByRole('link', { name: 'Siguiente proyecto' }).click();
  await page.waitForTimeout(120);
  await page.evaluate(() => history.back());
  await page.waitForTimeout(120);
  await page.evaluate(() => history.forward());

  // Según cuánto tarde cada paso termina en una u otra página. Lo que importa
  // es que la dirección sea la de la página que se ve.
  await debenCoincidir(page);
  await expect(page.locator('[data-escena]')).toHaveCount(1);
  await escenaLista(page);
  await enMarcha(page);
  expect(await page.evaluate(() => window.contextos)).toBe(1);
});

test.describe('idioma', () => {
  test.use({ locale: 'en-US' });

  test('se conserva al navegar sin recargar', async ({ page }) => {
    await page.goto('/lab');
    await page.evaluate(() => {
      sessionStorage.setItem('idiomas', '');
      new MutationObserver(() => {
        sessionStorage.setItem(
          'idiomas',
          sessionStorage.getItem('idiomas') + document.documentElement.lang,
        );
      }).observe(document.documentElement, { attributeFilter: ['lang'] });
    });
    await page.getByRole('link', { name: 'Ir a EPLA' }).click();
    await expect(page).toHaveURL('/lab/projects/epla');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(
      await page.evaluate(() => sessionStorage.getItem('idiomas')),
    ).not.toContain('es');
  });
});

test.describe('solo Chromium', () => {
  test.skip(({ browserName }) => browserName !== 'chromium');

  test('no hay destellos en ningún cuadro', async ({ page, context }) => {
    // Un fondo magenta delata cualquier instante en que la escena no cubra.
    await page.addInitScript(() => {
      // También el de espera, que si no taparía el hueco.
      const poner = () => {
        for (const e of document.querySelectorAll<HTMLElement>(
          'html, .fondo',
        )) {
          e.style.setProperty('background', '#ff00ff', 'important');
        }
      };
      document.addEventListener('DOMContentLoaded', poner);
      document.addEventListener('astro:after-swap', poner);
    });
    await page.goto('/lab/projects');
    await escenaLista(page);
    await enMarcha(page);
    // La primera vez la escena entra con un fundido, que deja ver el fondo.
    await expect
      .poll(() =>
        page
          .locator('canvas[data-escena]')
          .evaluate((lienzo) => lienzo.getAnimations().length),
      )
      .toBe(0);

    const cdp = await context.newCDPSession(page);
    const cuadros: string[] = [];
    cdp.on('Page.screencastFrame', ({ data, sessionId }) => {
      cuadros.push(data);
      void cdp.send('Page.screencastFrameAck', { sessionId });
    });
    await cdp.send('Page.startScreencast', { format: 'png', maxWidth: 640 });
    await page.getByRole('link', { name: 'Ver EPLA' }).click();
    await expect(page).toHaveURL('/lab/projects/epla');
    await page.waitForTimeout(900);
    await page.goBack();
    await expect(page).toHaveURL('/lab/projects');
    await page.waitForTimeout(900);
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

  test('20 navegaciones no acumulan memoria', async ({
    page,
    context,
    isMobile,
  }) => {
    test.skip(isMobile, 'Basta con medirla una vez.');
    test.slow(); // Son 40 páginas con escenas reales.
    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');
    const vuelta = async (veces: number) => {
      for (let i = 0; i < veces; i++) {
        const id = ['epla', 'erp', 'seima'][i % 3]!;
        // Clic directo: esperar a que todo quede quieto solo alarga la prueba.
        const clic = (selector: string) =>
          page.evaluate(
            (s) => document.querySelector<HTMLElement>(s)!.click(),
            selector,
          );
        await clic(`[data-elige="${id}"]`);
        await clic(`[data-ventana="${id}"]`);
        await expect(page.locator('h1.nombre')).toBeVisible();
        await clic('main a[href="/lab/projects"]');
        await expect(page.locator('[data-elige]').first()).toBeVisible();
      }
    };
    const medir = async () => {
      await page.waitForTimeout(900);
      await cdp.send('HeapProfiler.collectGarbage');
      const { metrics } = await cdp.send('Performance.getMetrics');
      const valor = (n: string) => metrics.find((m) => m.name === n)!.value;
      return {
        megas: valor('JSHeapUsedSize') / 1024 / 1024,
        nodos: valor('Nodes'),
        oyentes: valor('JSEventListeners'),
        ...(await page.evaluate(() => window.lab!.medir())),
      };
    };

    await page.goto('/lab/projects');
    // Los videos retienen un par de páginas hasta estabilizarse. Se calienta
    // antes de medir: una fuga seguiría creciendo.
    await vuelta(10);
    const antes = await medir();
    await vuelta(10); // 20 navegaciones: ida y vuelta.
    const despues = await medir();
    test.info().annotations.push({
      type: 'memoria',
      description: JSON.stringify({ antes, despues }),
    });

    expect(despues.geometrias).toBe(antes.geometrias);
    expect(despues.texturas).toBe(antes.texturas);
    expect(despues.megas - antes.megas).toBeLessThan(1);
    expect(despues.nodos - antes.nodos).toBeLessThan(200);
    expect(await page.evaluate(() => window.contextos)).toBe(1);
  });
});
