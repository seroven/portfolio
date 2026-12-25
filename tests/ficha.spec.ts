import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'es-PE' });

const ORDEN = ['epla', 'erp', 'eva', 'seima', 'taskia', 'vocalis', 'profy'];
const SECCIONES = [
  'El problema',
  'Lo que decidí',
  'Cómo se usa',
  'Por dentro',
  'El resultado',
];
const visor = (page: Page) => page.locator('[data-visor]');

for (const id of ORDEN) {
  test(`${id} tiene la estructura fija y abre por enlace directo`, async ({
    page,
  }) => {
    const errores: string[] = [];
    page.on('pageerror', ({ message }) => errores.push(message));
    await page.goto(`/projects/${id}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const titulos = page.locator('[data-ficha] h2');
    const siguiente = ORDEN[(ORDEN.indexOf(id) + 1) % ORDEN.length]!;
    await expect(titulos).toHaveText(
      [...SECCIONES, new RegExp(`^${siguiente}$`, 'i')],
      { useInnerText: true },
    );
    await expect(page.locator('dt')).toHaveText(
      ['Plataforma', 'Procedencia', 'Mi rol', 'Estado'],
      { useInnerText: true },
    );
    await expect(page.locator('[data-ficha] article')).toHaveCount(3);
    await expect(
      page.getByText('Demostración con datos ficticios'),
    ).toHaveCount(['epla', 'erp', 'eva'].includes(id) ? 1 : 0);

    // La aplicación se ve entera en la primera pantalla.
    await expect(page.locator('figure .escena')).toBeInViewport({ ratio: 0.9 });
    await expect(page.locator('[data-orilla] canvas')).toHaveAttribute(
      'width',
      /\d{2,}/,
      { timeout: 15_000 },
    );
    expect(errores).toEqual([]);
  });
}

test('"Siguiente proyecto" recorre todos y vuelve al primero', async ({
  page,
}) => {
  await page.goto('/projects/epla');
  for (const id of [...ORDEN.slice(1), 'epla']) {
    await page
      .getByRole('navigation', { name: 'Siguiente proyecto' })
      .getByRole('link', { name: /^Ver proyecto/ })
      .click();
    await expect(page).toHaveURL(`/projects/${id}`);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  }
});

test('los enlaces externos solo aparecen si existen', async ({ page }) => {
  const externos = page.locator('[data-ficha] a[target="_blank"]');
  await page.goto('/projects/seima');
  await expect(externos).toHaveCount(1);
  await expect(externos).toHaveAttribute('rel', 'noopener');
  await page.goto('/projects/epla');
  await expect(externos).toHaveCount(0);
  await expect(page.locator('.enlaces')).toHaveCount(0);
  await page.goto('/lab/sheet/full');
  await expect(externos).toHaveCount(3);
});

test('las capturas se amplían y se cierran con clic o Escape', async ({
  page,
}) => {
  await page.goto('/lab/sheet/full');
  const captura = page.getByRole('link', { name: /Captura 1/ });
  await captura.click();
  await expect(visor(page)).toBeVisible();
  await expect(visor(page).locator('img')).toHaveAttribute('alt', 'Captura 1');
  await expect
    .poll(() =>
      visor(page)
        .locator('img')
        .evaluate((i: HTMLImageElement) => i.naturalWidth),
    )
    .toBeGreaterThan(1000);
  await expect(page).toHaveURL('/lab/sheet/full');
  await visor(page).locator('img').click();
  await expect(visor(page)).toBeHidden();

  await captura.focus();
  await page.keyboard.press('Enter');
  await expect(visor(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(visor(page)).toBeHidden();
  await expect(captura).toBeFocused();
});

test('los videos corren solo mientras se ven', async ({ page }) => {
  await page.goto('/lab/sheet/full');
  const enPausa = () =>
    page
      .locator('[data-ficha] video')
      .evaluateAll((l) => l.map((v) => (v as HTMLVideoElement).paused));
  await expect.poll(enPausa).toEqual([false, false]);
  await expect(page.locator('video').first()).toHaveAttribute(
    'aria-label',
    'Panel de prueba',
  );
  await page.evaluate(() => scrollTo(0, 3000));
  await expect.poll(enPausa).toEqual([true, true]);
});

test('con menos movimiento el video no arranca, pero se puede ver', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab/sheet/phone');
  const video = page.locator('[data-ficha] video');
  await expect(video).toHaveJSProperty('controls', true);
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await expect(page.locator('[data-seccion="numeros"]')).toHaveCount(0);
});

for (const pagina of [
  '/projects/eva',
  '/projects/vocalis',
  '/lab/sheet/full',
  '/lab/sheet/phone',
]) {
  test(`${pagina} cabe en todos los tamaños`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(pagina);
    for (const [width, height] of [
      [320, 640],
      [390, 780],
      [801, 1100],
      [1024, 700],
      [1280, 720],
      [1920, 1080],
    ] as const) {
      await page.setViewportSize({ width, height });
      const { sobra, encima } = await page.evaluate(() => {
        const limite = document.documentElement.clientWidth;
        // El lienzo del mapa lleva un margen a propósito y su caja lo recorta:
        // la que no puede sobrar es la caja.
        const todos = [...document.querySelectorAll('[data-ficha] *')].filter(
          (e) =>
            e.checkVisibility() &&
            !e.closest('[data-orilla], [data-mapa] canvas'),
        );
        const caja = (s: string) =>
          document.querySelector(s)!.getBoundingClientRect();
        const texto = caja('header .texto');
        const enlace = document.querySelector('header .enlaces');
        const figura = caja('figure .escena');
        const datos = caja('dl');
        const lado = innerWidth > 800;
        return {
          sobra: todos
            .filter((e) => e.getBoundingClientRect().right > limite + 1)
            .map((e) => `${e.tagName} ${e.className} ${e.textContent?.trim()}`),
          encima: [
            lado ? texto.right > figura.left : texto.bottom > figura.top,
            figura.bottom > datos.top,
            !!enlace && enlace.getBoundingClientRect().bottom > datos.top,
            caja('h1 .nombre').right > (lado ? figura.left : limite),
          ],
        };
      });
      const donde = `${width}x${height}`;
      expect.soft(sobra, donde).toEqual([]);
      expect.soft(encima, donde).toEqual([false, false, false, false]);
      // Un marco vacío ocupa lo mismo que uno con captura.
      for (const alto of await page
        .locator('article .pantalla')
        .evaluateAll((l) => l.map((e) => e.getBoundingClientRect().height))) {
        expect.soft(alto, donde).toBeGreaterThan(140);
      }
    }
  });
}

test('una dirección que no existe ofrece ir al cine', async ({ page }) => {
  const respuesta = await page.goto('/projects/no-existe');
  expect(respuesta!.status()).toBe(404);
  await page.getByRole('link', { name: 'Ver proyectos' }).click();
  await expect(page).toHaveURL('/projects');
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('se lee todo y las capturas se abren', async ({ page }) => {
    await page.goto('/lab/sheet/full');
    for (const e of await page.locator('[data-aparece]').all()) {
      await expect(e).toHaveCSS('opacity', '1');
    }
    await page.getByRole('link', { name: /Captura 1/ }).click();
    await expect(page).toHaveURL(/\.webp$/);
  });
});
