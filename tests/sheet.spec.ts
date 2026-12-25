import { expect, test, type Page } from '@playwright/test';
import { IDS, PROJECTS } from './support/projects';

test.use({ locale: 'es-PE' });

const ORDER = IDS;
const SECTIONS = [
  'El problema',
  'Lo que decidí',
  'Cómo se usa',
  'Por dentro',
  'El resultado',
];
const viewer = (page: Page) => page.locator('[data-viewer]');

for (const { id, data } of PROJECTS) {
  test(`${id} tiene la estructura fija y abre por enlace directo`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', ({ message }) => errors.push(message));
    await page.goto(`/projects/${id}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const titles = page.locator('[data-sheet] h2');
    const next = ORDER[(ORDER.indexOf(id) + 1) % ORDER.length]!;
    await expect(titles).toHaveText(
      [...SECTIONS, new RegExp(`^${next}$`, 'i')],
      { useInnerText: true },
    );
    await expect(page.locator('dt')).toHaveText(
      ['Plataforma', 'Procedencia', 'Mi rol', 'Estado'],
      { useInnerText: true },
    );
    await expect(page.locator('[data-sheet] article')).toHaveCount(3);
    await expect(
      page.getByText('Demostración con datos ficticios'),
    ).toHaveCount(data.sampleData ? 1 : 0);

    // La aplicación se ve entera en la primera pantalla.
    await expect(page.locator('figure .scene')).toBeInViewport({ ratio: 0.9 });
    await expect(page.locator('[data-shore] canvas')).toHaveAttribute(
      'width',
      /\d{2,}/,
      { timeout: 15_000 },
    );
    expect(errors).toEqual([]);
  });
}

test('"Siguiente proyecto" recorre todos y vuelve al primero', async ({
  page,
}) => {
  await page.goto('/projects/epla');
  for (const id of [...ORDER.slice(1), ORDER[0]!]) {
    await page
      .getByRole('navigation', { name: 'Siguiente proyecto' })
      .getByRole('link', { name: /^Ver proyecto/ })
      .click();
    await expect(page).toHaveURL(`/projects/${id}`);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  }
});

test('los enlaces externos solo aparecen si existen', async ({ page }) => {
  const external = page.locator('[data-sheet] a[target="_blank"]');
  await page.goto('/projects/seima');
  await expect(external).toHaveCount(1);
  await expect(external).toHaveAttribute('rel', 'noopener');
  await page.goto('/projects/epla');
  await expect(external).toHaveCount(0);
  await expect(page.locator('.links')).toHaveCount(0);
  await page.goto('/lab/sheet/full');
  await expect(external).toHaveCount(3);
});

test('las capturas se amplían y se cierran con clic o Escape', async ({
  page,
}) => {
  await page.goto('/lab/sheet/full');
  const screenshot = page.getByRole('link', { name: /Captura 1/ });
  await screenshot.click();
  await expect(viewer(page)).toBeVisible();
  await expect(viewer(page).locator('img')).toHaveAttribute('alt', 'Captura 1');
  await expect
    .poll(() =>
      viewer(page)
        .locator('img')
        .evaluate((i: HTMLImageElement) => i.naturalWidth),
    )
    .toBeGreaterThan(1000);
  await expect(page).toHaveURL('/lab/sheet/full');
  await viewer(page).locator('img').click();
  await expect(viewer(page)).toBeHidden();

  await screenshot.focus();
  await page.keyboard.press('Enter');
  await expect(viewer(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer(page)).toBeHidden();
  await expect(screenshot).toBeFocused();
});

test('los videos corren solo mientras se ven', async ({ page }) => {
  await page.goto('/lab/sheet/full');
  const onPause = () =>
    page
      .locator('[data-sheet] video')
      .evaluateAll((l) => l.map((v) => (v as HTMLVideoElement).paused));
  await expect.poll(onPause).toEqual([false, false]);
  await expect(page.locator('video').first()).toHaveAttribute(
    'aria-label',
    'Panel de prueba',
  );
  await page.evaluate(() => scrollTo(0, 3000));
  await expect.poll(onPause).toEqual([true, true]);
});

test('con menos movimiento el video no arranca, pero se puede ver', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab/sheet/phone');
  const video = page.locator('[data-sheet] video');
  await expect(video).toHaveJSProperty('controls', true);
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await expect(page.locator('[data-section="stats"]')).toHaveCount(0);
});

for (const currentPage of [
  '/projects/eva',
  '/projects/vocalis',
  '/lab/sheet/full',
  '/lab/sheet/phone',
]) {
  test(`${currentPage} cabe en todos los tamaños`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(currentPage);
    for (const [width, height] of [
      [320, 640],
      [390, 780],
      [801, 1100],
      [1024, 700],
      [1280, 720],
      [1920, 1080],
    ] as const) {
      await page.setViewportSize({ width, height });
      const { isExtra, onTop } = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        // El lienzo del mapa lleva un margen a propósito y su caja lo recorta:
        // la que no puede sobrar es la caja.
        const all = [...document.querySelectorAll('[data-sheet] *')].filter(
          (e) =>
            e.checkVisibility() &&
            !e.closest('[data-shore], [data-map] canvas'),
        );
        const box = (s: string) =>
          document.querySelector(s)!.getBoundingClientRect();
        const text = box('header .text');
        const link = document.querySelector('header .links');
        const figureBox = box('figure .scene');
        const data = box('dl');
        const side = innerWidth > 800;
        return {
          isExtra: all
            .filter((e) => e.getBoundingClientRect().right > limit + 1)
            .map((e) => `${e.tagName} ${e.className} ${e.textContent?.trim()}`),
          onTop: [
            side ? text.right > figureBox.left : text.bottom > figureBox.top,
            figureBox.bottom > data.top,
            !!link && link.getBoundingClientRect().bottom > data.top,
            box('h1 .name').right > (side ? figureBox.left : limit),
          ],
        };
      });
      const where = `${width}x${height}`;
      expect.soft(isExtra, where).toEqual([]);
      expect.soft(onTop, where).toEqual([false, false, false, false]);
      // Un marco vacío ocupa lo mismo que uno con captura.
      for (const height of await page
        .locator('article .screen')
        .evaluateAll((l) => l.map((e) => e.getBoundingClientRect().height))) {
        expect.soft(height, where).toBeGreaterThan(140);
      }
    }
  });
}

test('una dirección que no existe ofrece ir al cine', async ({ page }) => {
  const answer = await page.goto('/projects/no-existe');
  expect(answer!.status()).toBe(404);
  await page.getByRole('link', { name: 'Ver proyectos' }).click();
  await expect(page).toHaveURL('/projects');
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('se lee todo y las capturas se abren', async ({ page }) => {
    await page.goto('/lab/sheet/full');
    for (const e of await page.locator('[data-appear]').all()) {
      await expect(e).toHaveCSS('opacity', '1');
    }
    await page.getByRole('link', { name: /Captura 1/ }).click();
    await expect(page).toHaveURL(/\.webp$/);
  });
});
