import { expect, test, type Page } from '@playwright/test';

declare global {
  interface Window {
    contexts: number;
    release?: boolean;
  }
}

let errors: string[];

// El WebKit de Playwright en Windows no reproduce video: se queda cargando para
// siempre. Ahí se quitan los videos y se prueba todo lo demás.
test.beforeEach(async ({ page, browserName }) => {
  if (browserName === 'webkit') {
    await page.route(/\/lab(\/projects.*)?$/, async (route) => {
      const answer = await route.fetch();
      const html = await answer.text();
      await route.fulfill({
        response: answer,
        body: html.replace(/ src="[^"]+\.webm"/g, ''),
      });
    });
  }
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.contexts = 0;
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: unknown[]
    ) {
      if (String(args[0]).startsWith('webgl')) window.contexts++;
      return Reflect.apply(original, this, args);
    } as typeof original;
  });
});

test.afterEach(() => expect(errors).toEqual([]));

/** Espera a que la escena esté dibujada en la página actual. */
const sceneReady = (page: Page) =>
  expect
    .poll(
      () =>
        page.evaluate(() => {
          const canvas =
            document.querySelector<HTMLCanvasElement>('[data-scene]');
          return canvas?.getContext('2d')?.getImageData(2, 2, 1, 1).data[3];
        }),
      // Con la caché vacía, Firefox tarda unos 4 s en preparar los sombreadores.
      { timeout: 15_000 },
    )
    .toBe(255);

const visibleVideo = (page: Page) => page.locator('video:visible');

const running = async (page: Page) => {
  if (page.context().browser()?.browserType().name() === 'webkit') return;
  await expect
    .poll(() =>
      visibleVideo(page).evaluate(
        (v: HTMLVideoElement) => !v.paused && v.currentTime > 0,
      ),
    )
    .toBe(true);
};

test('la escena sigue viva y no se crea otro contexto WebGL', async ({
  page,
}) => {
  await page.goto('/lab');
  await sceneReady(page);
  const before = await page.evaluate(() => window.lab!.measure().frames);

  await page.getByRole('link', { name: 'Ir al cine' }).click();
  await expect(page).toHaveURL('/lab/projects');
  await page.getByRole('link', { name: 'Ver EPLA' }).click();
  await expect(page).toHaveURL('/lab/projects/epla');
  await sceneReady(page);

  // El contador solo sigue si nunca se recargó la página.
  expect(
    await page.evaluate(() => window.lab!.measure().frames),
  ).toBeGreaterThan(before);
  expect(await page.evaluate(() => window.contexts)).toBe(1);
});

test('nada tapa el paisaje', async ({ page }) => {
  await page.goto('/lab');
  await sceneReady(page);
  // Una esquina sin texto: si no cambia al quitar la escena, algo la cubre.
  const { height } = page.viewportSize()!;
  const clip = { x: 0, y: height - 60, width: 120, height: 60 };
  const lit = await page.screenshot({ clip });
  await page
    .locator('.backdrop')
    .evaluate((e: HTMLElement) => (e.style.visibility = 'hidden'));
  expect(lit.equals(await page.screenshot({ clip }))).toBe(false);
});

test('la página se puede usar mientras se prepara la escena', async ({
  page,
}) => {
  // La tarjeta gráfica no avisa que terminó hasta que la prueba lo permite.
  await page.addInitScript(() => {
    const { prototype } = WebGL2RenderingContext;
    const original = prototype.getSyncParameter;
    prototype.getSyncParameter = function (...args) {
      return window.release ? original.apply(this, args) : this.UNSIGNALED;
    };
  });
  const alphaValue = () =>
    page
      .locator('[data-scene]')
      .evaluate(
        (e: HTMLCanvasElement) =>
          e.getContext('2d')!.getImageData(2, 2, 1, 1).data[3],
      );
  const wait = () =>
    page
      .locator('.backdrop')
      .evaluate((e) => getComputedStyle(e).backgroundImage);

  await page.goto('/lab');
  await page.waitForTimeout(500);
  expect(await alphaValue()).toBe(0);
  const cover = await wait();
  expect(cover).toContain('linear-gradient');

  await page.getByRole('link', { name: 'Ir a EPLA' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('EPLA');
  expect(await alphaValue()).toBe(0);
  expect(await wait()).not.toBe(cover);

  await page.evaluate(() => (window.release = true));
  await sceneReady(page);
});

test('el video sigue en marcha del cine a la ficha y al volver', async ({
  page,
  browserName,
}) => {
  test.skip(browserName === 'webkit', 'Hace falta un iPhone real.');
  await page.goto('/lab/projects');
  await page.getByRole('button', { name: 'FBS' }).click();
  await running(page);
  await visibleVideo(page).evaluate((v: HTMLVideoElement) => {
    v.dataset.mark = 'original';
    v.dataset.cuts = '0';
    for (const kind of ['pause', 'emptied']) {
      v.addEventListener(kind, () => (v.dataset.cuts += kind));
    }
  });

  await page.getByRole('link', { name: 'Ver FBS' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('FBS');
  await expect(visibleVideo(page)).toHaveAttribute('data-mark', 'original');
  await running(page);

  await page.goBack();
  await expect(page).toHaveURL('/lab/projects');
  // El cine conserva el proyecto que se estaba viendo.
  await expect(page.getByRole('button', { name: 'FBS' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(visibleVideo(page)).toHaveAttribute('data-mark', 'original');
  await running(page);
  await expect(visibleVideo(page)).toHaveAttribute('data-cuts', '0');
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
        const groups = document
          .getAnimations()
          .map((a) => (a.effect as KeyframeEffect).pseudoElement ?? '');
        document.body.dataset.travelling = groups.join(' ');
      }, 250);
    });
  });
  await page.getByRole('link', { name: 'Ver EPLA' }).click();
  const body = page.locator('body');
  await expect(body).toHaveAttribute('data-travelling', /group\(window-epla\)/);
  await expect(body).toHaveAttribute('data-travelling', /group\(name-epla\)/);
});

test('atrás, adelante, recarga y entrada directa', async ({ page }) => {
  await page.goto('/lab/projects/seima');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveText('SEIMA');
  await sceneReady(page);
  await running(page);

  await page.evaluate(() => scrollTo(0, 300));
  await page.getByRole('link', { name: 'Siguiente proyecto' }).click();
  await expect(title).toHaveText('EPLA');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);

  await page.goBack();
  await expect(title).toHaveText('SEIMA');

  await page.goForward();
  await expect(title).toHaveText('EPLA');

  await page.reload();
  await expect(title).toHaveText('EPLA');
  await sceneReady(page);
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
const pageAndAddress = (page: Page) =>
  page.evaluate(() => {
    const id = location.pathname.match(/\/lab\/projects\/(\w+)/)?.[1];
    return {
      title: document.querySelector('h1')?.textContent?.trim(),
      expected: id?.toUpperCase() ?? 'Cine',
    };
  });

const mustMatch = async (page: Page) => {
  await page.waitForTimeout(1500);
  // Con el equipo cargado la página tarda más en terminar de cambiar.
  await expect
    .poll(async () => {
      const { title, expected } = await pageAndAddress(page);
      return title === expected ? 'coinciden' : `${title}, no ${expected}`;
    })
    .toBe('coinciden');
};

for (const wait of [50, 110, 150, 200, 240]) {
  test(`volver a los ${wait} ms de un clic no desincroniza la dirección`, async ({
    page,
  }) => {
    await page.goto('/lab/projects');
    await page.getByRole('link', { name: 'Ver EPLA' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('EPLA');
    await page.waitForTimeout(900);
    await page.evaluate(async (ms) => {
      // Desde que se pone una página, su dirección es la suya.
      const mismatches: string[] = [];
      Object.assign(window, { mismatches });
      document.addEventListener('astro:after-swap', () => {
        const route = document.documentElement.dataset.route!;
        if (route.replace(/\/$/, '') !== location.pathname.replace(/\/$/, '')) {
          mismatches.push(`${route} con ${location.pathname}`);
        }
      });
      document
        .querySelector<HTMLElement>('main a[href="/lab/projects/fbs"]')!
        .click();
      await new Promise((ready) => setTimeout(ready, ms));
      history.back();
    }, wait);
    await mustMatch(page);
    expect(
      await page.evaluate(
        () => (window as { mismatches?: string[] }).mismatches,
      ),
    ).toEqual([]);
  });
}

for (const wait of [0, 60, 120, 300]) {
  test(`arrepentirse y volver a entrar a los ${wait} ms conserva el historial`, async ({
    page,
  }) => {
    // Sin la entrada de nubes, que taparía la barra.
    await page.addInitScript(() => sessionStorage.setItem('entrance', 'view'));
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // Mientras el navegador fotografía la página, el mouse no llega a nada: el
    // clic se lanza desde dentro. La tecla lo cuenta como gesto de una persona;
    // sin gesto, el navegador se salta esa entrada al volver.
    const enter = async () => {
      await page.keyboard.press('a');
      await page
        .locator('[data-bar] a[href="/projects"]')
        .evaluate((link: HTMLElement) => link.click());
    };
    // Vuelve atrás apenas se pone la página, antes de que termine de cargar.
    await page.evaluate(
      () =>
        void document.addEventListener(
          'astro:after-swap',
          () => {
            addEventListener('popstate', () => {
              Object.assign(window, { regretful: true });
            });
            setTimeout(() => history.back(), 50);
          },
          { once: true },
        ),
    );
    await enter();
    // El segundo clic va cuando el navegador ya volvió. Antes sería un clic hacia
    // la página en la que se está, y lo correcto es terminar en la portada.
    await page.waitForFunction(() => 'regretful' in window);
    await page.waitForTimeout(wait);
    await enter();
    await page.waitForTimeout(2500);
    await expect(page).toHaveURL('/projects');
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(page.locator('[data-dive]')).toHaveCount(1);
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
  await mustMatch(page);
  await expect(page.locator('[data-scene]')).toHaveCount(1);
  await sceneReady(page);
  await running(page);
  expect(await page.evaluate(() => window.contexts)).toBe(1);
});

test.describe('language', () => {
  test.use({ locale: 'en-US' });

  test('se conserva al navegar sin recargar', async ({ page }) => {
    await page.goto('/lab');
    await page.evaluate(() => {
      sessionStorage.setItem('languages', '');
      new MutationObserver(() => {
        sessionStorage.setItem(
          'languages',
          sessionStorage.getItem('languages') + document.documentElement.lang,
        );
      }).observe(document.documentElement, { attributeFilter: ['lang'] });
    });
    await page.getByRole('link', { name: 'Ir a EPLA' }).click();
    await expect(page).toHaveURL('/lab/projects/epla');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(
      await page.evaluate(() => sessionStorage.getItem('languages')),
    ).not.toContain('es');
  });
});

test.describe('solo Chromium', () => {
  test.skip(({ browserName }) => browserName !== 'chromium');

  test(
    'no hay destellos en ningún cuadro',
    { tag: '@gpu' },
    async ({ page, context }) => {
      // Un fondo magenta delata cualquier instante en que la escena no cubra.
      await page.addInitScript(() => {
        // También el de espera, que si no taparía el hueco.
        const put = () => {
          for (const e of document.querySelectorAll<HTMLElement>(
            'html, .backdrop',
          )) {
            e.style.setProperty('background', '#ff00ff', 'important');
          }
        };
        document.addEventListener('DOMContentLoaded', put);
        document.addEventListener('astro:after-swap', put);
      });
      await page.goto('/lab/projects');
      await sceneReady(page);
      await running(page);
      // La primera vez la escena entra con un fundido, que deja ver el fondo.
      await expect
        .poll(() =>
          page
            .locator('canvas[data-scene]')
            .evaluate((canvas) => canvas.getAnimations().length),
        )
        .toBe(0);

      const cdp = await context.newCDPSession(page);
      const frames: string[] = [];
      cdp.on('Page.screencastFrame', ({ data, sessionId }) => {
        frames.push(data);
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

  test('20 navegaciones no acumulan memoria', async ({
    page,
    context,
    isMobile,
  }) => {
    test.skip(isMobile, 'Basta con medirla una vez.');
    test.slow(); // Son 40 páginas con escenas reales.
    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');
    const lap = async (times: number) => {
      for (let i = 0; i < times; i++) {
        const id = ['epla', 'fbs', 'seima'][i % 3]!;
        // Clic directo: esperar a que todo quede quieto solo alarga la prueba.
        const onClick = (selector: string) =>
          page.evaluate(
            (s) => document.querySelector<HTMLElement>(s)!.click(),
            selector,
          );
        await onClick(`[data-choose="${id}"]`);
        await onClick(`[data-window="${id}"]`);
        await expect(page.locator('h1.name')).toBeVisible();
        await onClick('main a[href="/lab/projects"]');
        await expect(page.locator('[data-choose]').first()).toBeVisible();
      }
    };
    const measure = async () => {
      await page.waitForTimeout(900);
      await cdp.send('HeapProfiler.collectGarbage');
      const { metrics } = await cdp.send('Performance.getMetrics');
      const value = (n: string) => metrics.find((m) => m.name === n)!.value;
      return {
        megabytes: value('JSHeapUsedSize') / 1024 / 1024,
        treeNodes: value('Nodes'),
        listeners: value('JSEventListeners'),
        ...(await page.evaluate(() => window.lab!.measure())),
      };
    };

    await page.goto('/lab/projects');
    // Los videos retienen un par de páginas hasta estabilizarse. Se calienta
    // antes de medir: una fuga seguiría creciendo.
    await lap(10);
    const before = await measure();
    await lap(10); // 20 navegaciones: ida y vuelta.
    const after = await measure();
    test.info().annotations.push({
      type: 'memory',
      description: JSON.stringify({ before, after }),
    });

    expect(after.geometryList).toBe(before.geometryList);
    expect(after.textures).toBe(before.textures);
    expect(after.megabytes - before.megabytes).toBeLessThan(1);
    expect(after.treeNodes - before.treeNodes).toBeLessThan(200);
    expect(await page.evaluate(() => window.contexts)).toBe(1);
  });
});
