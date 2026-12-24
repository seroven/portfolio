import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'es-PE' });

const ORDEN = ['epla', 'erp', 'eva', 'seima', 'taskia', 'vocalis', 'profy'];
const enCelular = (page: Page) => page.viewportSize()!.width <= 800;
const fila = (page: Page, id: string) => page.locator(`[data-fila="${id}"]`);
const elegido = (page: Page) =>
  page.locator('[data-fila][aria-current]').getAttribute('data-fila');
const pagina = (page: Page) => page.locator('[data-pagina]');
const pasar = (page: Page, nombre: string) =>
  page.getByRole('button', { name: nombre });
const aLaVista = (page: Page) =>
  page.locator('[data-fila]:not([data-fuera])').count();

/** Todo lo que depende del proyecto muestra el mismo. */
async function muestra(page: Page, id: string) {
  await expect.poll(() => elegido(page)).toBe(id);
  await expect(page.locator('.pelicula:visible')).toHaveAttribute(
    'href',
    `/projects/${id}`,
  );
  await expect(page.locator('.detalles a:visible')).toHaveAttribute(
    'href',
    `/projects/${id}`,
  );
}

test('están todos los proyectos, en orden, como enlaces', async ({ page }) => {
  await page.goto('/projects');
  const lista = page.getByRole('list').filter({ has: fila(page, 'epla') });
  // También los de la segunda página: se leen aunque no se vean.
  await expect(lista.getByRole('link')).toHaveCount(ORDEN.length);
  const destinos = await lista
    .getByRole('link')
    .evaluateAll((l) => l.map((a) => a.getAttribute('href')));
  expect(destinos).toEqual(ORDEN.map((id) => `/projects/${id}`));
  await muestra(page, 'epla');
});

test('se recorre con el teclado', async ({ page }) => {
  await page.goto('/projects');
  await page.keyboard.press('ArrowRight');
  await muestra(page, 'vocalis');
  await expect(pagina(page)).toHaveText('2');
  await page.keyboard.press('ArrowRight');
  await muestra(page, 'vocalis');
  await page.keyboard.press('ArrowLeft');
  await muestra(page, 'epla');

  await fila(page, 'epla').focus();
  for (const id of ORDEN.slice(1)) {
    await page.keyboard.press('ArrowDown');
    await expect(fila(page, id)).toBeFocused();
    await muestra(page, id);
  }
  // Del último pasa al primero, y Tab también cambia de página.
  await page.keyboard.press('ArrowDown');
  await muestra(page, 'epla');
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  await muestra(page, 'vocalis');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/projects/vocalis');
});

test('se elige con el mouse o con el dedo, y se entra', async ({ page }) => {
  await page.goto('/projects');
  if (enCelular(page)) {
    await fila(page, 'eva').tap();
    await muestra(page, 'eva');
    await expect(page).toHaveURL('/projects');
    await fila(page, 'eva').tap();
  } else {
    await fila(page, 'eva').hover();
    await muestra(page, 'eva');
    await fila(page, 'eva').click();
  }
  await expect(page).toHaveURL('/projects/eva');
});

for (const desde of ['.pelicula:visible', '.detalles a:visible']) {
  test(`al volver de la ficha sigue elegido (${desde})`, async ({ page }) => {
    await page.goto('/projects');
    await pasar(page, 'Más proyectos').click();
    await fila(page, 'vocalis').focus();
    await page.keyboard.press('ArrowDown');
    await muestra(page, 'profy');
    await page.locator(desde).click();
    await expect(page).toHaveURL('/projects/profy');
    await page.goBack();
    await expect(page).toHaveURL('/projects');
    await muestra(page, 'profy');
    await expect(pagina(page)).toHaveText('2');
    // Y todo sigue respondiendo.
    await pasar(page, 'Proyectos anteriores').click();
    await muestra(page, 'epla');
  });
}

test('llegar por un enlace desde una ficha también la recuerda', async ({
  page,
}) => {
  await page.goto('/projects/vocalis');
  await page.evaluate(() =>
    document.querySelector<HTMLElement>('nav a[href="/projects"]')!.click(),
  );
  await expect(page).toHaveURL('/projects');
  await muestra(page, 'vocalis');
});

test('el nombre y la pantalla viajan aunque se abra la ficha directo', async ({
  page,
}) => {
  await page.goto('/projects/eva');
  await page.evaluate(() => {
    // Se mira antes de que el navegador tome la imagen de la página nueva.
    document.addEventListener('astro:after-swap', () =>
      queueMicrotask(() =>
        Object.assign(window, {
          nombres: [...document.querySelectorAll<HTMLElement>('[data-viaja]')]
            .map((e) => e.style.viewTransitionName)
            .filter(Boolean),
        }),
      ),
    );
    document.querySelector<HTMLElement>('nav a[href="/projects"]')!.click();
  });
  await expect(page).toHaveURL('/projects');
  await expect
    .poll(() =>
      page.evaluate(() => (window as { nombres?: string[] }).nombres?.sort()),
    )
    .toEqual(['nombre-eva', 'ventana-eva']);
});

test('deslizar la lista cambia de página', async ({ page }) => {
  test.skip(!enCelular(page), 'es un gesto de celular');
  await page.goto('/projects');
  const deslizar = (dx: number, dy = 0) =>
    page.evaluate(
      ([dx, dy]) => {
        const lista = document.querySelector('[data-lista]')!;
        const toque = (x: number, y: number) =>
          new Touch({ identifier: 1, target: lista, clientX: x, clientY: y });
        lista.dispatchEvent(
          new TouchEvent('touchstart', { touches: [toque(200, 600)] }),
        );
        lista.dispatchEvent(
          new TouchEvent('touchend', {
            changedTouches: [toque(200 + dx, 600 + dy)],
          }),
        );
      },
      [dx, dy] as const,
    );
  await deslizar(-90);
  await muestra(page, 'vocalis');
  await deslizar(90);
  await muestra(page, 'epla');
  // Un arrastre hacia arriba no es un cambio de página.
  await deslizar(-70, -120);
  await muestra(page, 'epla');
});

for (const [cantidad, paginas] of [
  [5, 1],
  [6, 2],
  [7, 2],
  [12, 3],
] as const) {
  test(`el control con ${cantidad} proyectos`, async ({ page }) => {
    await page.goto(`/lab/cinema/${cantidad}`);
    await expect(page.locator('[data-fila]')).toHaveCount(cantidad);
    if (paginas === 1) {
      await expect(page.locator('.paginas')).toHaveCount(0);
      await page.keyboard.press('ArrowRight');
      await muestra(page, 'epla');
      return;
    }
    await expect(pasar(page, 'Proyectos anteriores')).toBeDisabled();
    const alto = () =>
      page.locator('.paginas').evaluate((e) => e.getBoundingClientRect().top);
    // Con la tipografía de reserva los textos miden otra cosa.
    await page.evaluate(async () => {
      await Promise.all([...document.fonts].map((f) => f.load()));
    });
    const antes = await alto();
    for (let n = 1; n <= paginas; n++) {
      await expect(pagina(page)).toHaveText(String(n));
      expect(await aLaVista(page)).toBe(
        n < paginas ? 5 : cantidad - 5 * (paginas - 1),
      );
      // Los botones no se mueven aunque la página traiga menos nombres.
      expect(Math.abs((await alto()) - antes)).toBeLessThan(1);
      if (n < paginas) await pasar(page, 'Más proyectos').click();
    }
    // Se apagó el que se tocó: el foco pasa al otro.
    await expect(pasar(page, 'Más proyectos')).toBeDisabled();
    await expect(pasar(page, 'Proyectos anteriores')).toBeFocused();
  });
}

test('solo se reproduce el video elegido', async ({ page }) => {
  await page.goto('/lab/cinema/7');
  const enMarcha = () =>
    page
      .locator('video')
      .evaluateAll((l) =>
        l
          .filter((v) => !(v as HTMLVideoElement).paused)
          .map((v) => v.closest<HTMLElement>('[data-solo]')!.dataset.solo),
      );
  await expect.poll(enMarcha).toEqual(['epla']);
  await page.keyboard.press('ArrowRight');
  await expect.poll(enMarcha).toEqual(['vocalis']);
});

test('la pantalla ya está en su sitio antes de la escena', async ({ page }) => {
  const caja = () =>
    page.locator('[data-pantalla]').evaluate((e) => {
      const { x, y, width, height } = e.getBoundingClientRect();
      return { lugar: [x, y, width, height], puesta: !!e.style.left };
    });
  await page.route(/escena.*\.js/, async (ruta) => {
    await new Promise((listo) => setTimeout(listo, 1500));
    await ruta.continue();
  });
  await page.goto('/projects', { waitUntil: 'commit' });
  await expect(page.locator('[data-pantalla]')).toBeVisible();
  const antes = await caja();
  expect(antes.puesta).toBe(false);
  await expect.poll(async () => (await caja()).puesta).toBe(true);
  const { lugar } = await caja();
  lugar.forEach((v, i) =>
    expect(Math.abs(v - antes.lugar[i]!)).toBeLessThan(6),
  );
});

test('con menos movimiento la sala cambia igual', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects');
  const foto = () =>
    page
      .locator('[data-cine] canvas')
      .evaluate((l: HTMLCanvasElement) => l.toDataURL());
  await expect.poll(async () => (await foto()).length).toBeGreaterThan(9000);
  const antes = await foto();
  await page.keyboard.press('ArrowRight');
  await muestra(page, 'vocalis');
  await expect.poll(async () => (await foto()) === antes).toBe(false);
});

test('nada se sale ni se encima en ningún tamaño', async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects');
  for (const [width, height] of [
    [320, 640],
    [360, 640],
    [390, 780],
    [820, 1180],
    [1024, 680],
    [1280, 720],
    [1920, 1080],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const idioma of ['es', 'en']) {
      await page.evaluate((l) => (document.documentElement.lang = l), idioma);
      for (const id of ORDEN) {
        await fila(page, id).focus();
        await page.keyboard.press('Shift');
        if ((await elegido(page)) !== id) {
          await fila(page, id).evaluate((e) =>
            e.dispatchEvent(
              new PointerEvent('pointermove', {
                bubbles: true,
                pointerType: 'mouse',
              }),
            ),
          );
        }
        const m = await page.evaluate(() => {
          const caja = (s: string) =>
            [...document.querySelectorAll(s)]
              .map((e) => e.getBoundingClientRect())
              .filter((r) => r.width > 1);
          const [pantalla] = caja('[data-pantalla]');
          const nombres = caja('.fila:not([data-fuera]) h2');
          const partes = [
            ...nombres,
            ...caja(
              '.paginas, .detalles > div:not([hidden]) :is(p, a, .etiqueta)',
            ),
          ];
          const [paginas] = caja('.paginas');
          const cruza = nombres.some(
            (r) =>
              r.right > paginas!.left &&
              r.left < paginas!.right &&
              r.bottom - 6 > paginas!.top &&
              r.top < paginas!.bottom,
          );
          return {
            derecha:
              Math.max(...partes.map((r) => r.right), pantalla!.right) -
              innerWidth,
            abajo:
              Math.max(...partes.map((r) => r.bottom)) -
              document.querySelector('[data-cine]')!.getBoundingClientRect()
                .bottom,
            pantalla:
              innerWidth > 800
                ? Math.max(...partes.map((r) => r.right)) - pantalla!.left
                : pantalla!.bottom - Math.min(...partes.map((r) => r.top)),
            cruza,
          };
        });
        const donde = `${id}, ${idioma}, ${width}x${height}`;
        expect.soft(m.derecha, donde).toBeLessThanOrEqual(0);
        expect.soft(m.abajo, donde).toBeLessThanOrEqual(0);
        expect.soft(m.pantalla, donde).toBeLessThanOrEqual(0);
        expect.soft(m.cruza, donde).toBe(false);
      }
    }
  }
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('se ven todos los proyectos y se puede entrar', async ({ page }) => {
    await page.goto('/projects');
    for (const id of ORDEN) await expect(fila(page, id)).toBeInViewport();
    await fila(page, 'profy').click();
    await expect(page).toHaveURL('/projects/profy');
  });
});
