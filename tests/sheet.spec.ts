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
    await expect(page.locator('[data-sheet] article')).toHaveCount(
      Math.max(...data.screenshots.map(({ feature }) => feature)),
    );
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

test('la captura crece desde su lugar y vuelve a él', async ({ page }) => {
  await page.goto('/projects/eva');
  const link = page.getByRole('link', { name: /Ampliar/ }).first();
  await link.scrollIntoViewIfNeeded();
  const section = link.locator('xpath=ancestor::*[@data-appear]');
  await expect(section).toHaveAttribute('data-visible');
  await section.evaluate((e) =>
    Promise.all(e.getAnimations().map(({ finished }) => finished)),
  );
  /** Abre o cierra, y mide el alto de la imagen en ese instante. */
  const heights = (selector: string) =>
    page.evaluate(async (selector) => {
      const image = document.querySelector('[data-viewer] img')!;
      const height = () => image.getBoundingClientRect().height;
      document.querySelector<HTMLElement>(selector)!.click();
      const start = height();
      const motions = image.getAnimations();
      await Promise.all(motions.map(({ finished }) => finished));
      return { start, moves: motions.length };
    }, selector);
  const small = (await link.locator('img').boundingBox())!.height;
  const opening = await heights('[data-enlarge]');
  expect(opening.moves).toBe(1);
  expect(Math.abs(opening.start - small)).toBeLessThan(3);
  const big = (await viewer(page).locator('img').boundingBox())!.height;
  const closing = await heights('[data-viewer] img');
  expect(closing.moves).toBe(1);
  expect(Math.abs(closing.start - big)).toBeLessThan(3);
  await expect(viewer(page)).toBeHidden();

  // Cerrar a mitad de camino, y con menos movimiento.
  await link.click();
  await page.keyboard.press('Escape');
  await expect(viewer(page)).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await heights('[data-enlarge]')).moves).toBe(0);
  await viewer(page).locator('img').click();
  await expect(viewer(page)).toBeHidden();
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

const playing = (page: Page, device: string) =>
  page
    .locator(`[data-clips="${device}"] > *`)
    .evaluateAll((clips) =>
      clips.findIndex(
        (clip) =>
          !(clip as HTMLElement).hidden && !clip.querySelector('video')!.paused,
      ),
    );
/** Lleva al final el video que se ve. */
const finish = (page: Page, device: string) =>
  page
    .locator(`[data-clips="${device}"] > :not([hidden]) video`)
    .evaluate((video: HTMLVideoElement) => {
      video.currentTime = video.duration - 0.05;
    });

test('los videos pasan solos y del último se vuelve al primero', async ({
  page,
}) => {
  await page.goto('/lab/sheet/media');
  const phone = page.getByRole('group', { name: 'Videos en el celular' });
  await expect.poll(() => playing(page, 'phone')).toBe(0);
  await expect(phone).toContainText('Video 5', {
    useInnerText: true,
  });
  await finish(page, 'phone');
  await expect.poll(() => playing(page, 'phone')).toBe(1);
  await expect(phone).toContainText('Video 6', {
    useInnerText: true,
  });
  await expect(phone.locator('[data-current]')).toHaveText('2');
  await finish(page, 'phone');
  await expect.poll(() => playing(page, 'phone')).toBe(0);
  // Cada aparato va por su lado.
  await phone.getByRole('button', { name: 'Video anterior' }).click();
  await expect.poll(() => playing(page, 'phone')).toBe(1);
});

test('solo se descarga el video que se ve', async ({ page }) => {
  await page.goto('/lab/sheet/media');
  await expect.poll(() => playing(page, 'browser')).toBe(0);
  const preloads = await page
    .locator('[data-clips="browser"] video')
    .evaluateAll((l) => l.map((v) => (v as HTMLVideoElement).preload));
  expect(preloads.slice(2)).toEqual(['none', 'none']);
});

test('se elige un video, y en pausa no arranca', async ({ page }) => {
  await page.goto('/lab/sheet/media');
  const web = page.getByRole('group', { name: 'Videos en el navegador' });
  const next = web.getByRole('button', { name: 'Video siguiente' });
  await expect.poll(() => playing(page, 'browser')).toBe(0);
  await next.click();
  await expect.poll(() => playing(page, 'browser')).toBe(1);
  await page.getByRole('button', { name: 'Pausar los videos' }).click();
  await next.click();
  await expect(web.locator('[data-current]')).toHaveText('3');
  await page.waitForTimeout(400);
  expect(await playing(page, 'browser')).toBe(-1);
});

test('con ancho, pocos videos se eligen por su nombre', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/lab/sheet/names');
  const third = page.getByRole('button', { name: 'Video 3' });
  for (const [route, width] of [
    ['/lab/sheet/names', 1101],
    ['/projects/eva', 1101],
    ['/projects/eva', 1366],
  ] as const) {
    await page.setViewportSize({ width, height: 768 });
    await page.goto(route);
    const names = page.locator('figure [data-pick]');
    await expect(names.first()).toBeVisible();
    // Todos en la misma fila.
    const rows = await names.evaluateAll(
      (l) => new Set(l.map((e) => (e as HTMLElement).offsetTop)).size,
    );
    expect(rows, `${route} a ${width}`).toBe(1);
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/lab/sheet/names');
  await expect(third).toHaveAttribute('aria-pressed', 'false');
  await third.click();
  await expect(third).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => playing(page, 'browser')).toBe(2);
});

const videoViewer = (page: Page) => page.locator('[data-video-viewer][open]');
const timeOf = (page: Page) =>
  page
    .locator('[data-clips="browser"] > :not([hidden]) video')
    .evaluate((video: HTMLVideoElement) => video.currentTime);

for (const route of ['/projects/epla', '/projects/eva']) {
  test(`${route}: el video se ve en grande, con sus controles`, async ({
    page,
  }) => {
    await page.goto(route);
    const large = videoViewer(page);
    const film = page.locator('figure [data-film]').first();
    await expect.poll(() => playing(page, 'browser')).toBe(0);
    await expect.poll(() => timeOf(page)).toBeGreaterThan(0.5);
    const small = (await film.boundingBox())!.width;
    const before = await timeOf(page);
    await film.click();
    // Es el mismo video, y sigue donde iba.
    await expect(large.locator('[data-clips] video').first()).toBeAttached();
    await expect.poll(() => timeOf(page)).toBeGreaterThan(before);
    await expect.poll(() => playing(page, 'browser')).toBe(0);
    await expect
      .poll(
        async () => (await large.locator('video').first().boundingBox())!.width,
      )
      .toBeGreaterThanOrEqual(small);

    // Los controles no lo cierran, y los de la página siguen el mismo video.
    const current = page.locator('[data-playlist="browser"] [data-current]');
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => playing(page, 'browser')).toBe(1);
    await expect(current).toHaveText(['2', '2']);
    const second = large.locator('[data-pick="2"]');
    if (await second.isVisible()) await second.click();
    else await large.getByRole('button', { name: 'Video siguiente' }).click();
    await expect.poll(() => playing(page, 'browser')).toBe(2);
    await large.getByRole('button', { name: 'Pausar los videos' }).click();
    await expect.poll(() => playing(page, 'browser')).toBe(-1);
    await large.locator('[data-pause]').click();
    await expect.poll(() => playing(page, 'browser')).toBe(2);
    await finish(page, 'browser');
    await expect.poll(() => playing(page, 'browser')).toBe(3);

    await large.getByRole('button', { name: 'Cerrar el video' }).click();
    await expect(large).toHaveCount(0);
    await expect(film.locator('[data-clips]')).toBeAttached();
    await expect.poll(() => playing(page, 'browser')).toBe(3);
  });
}

test('el video del celular también se amplía, y solo corre ese', async ({
  page,
}) => {
  await page.goto('/projects/epla');
  const large = videoViewer(page);
  const phone = page.locator('figure .phone [data-enlarge-video]');
  await expect.poll(() => playing(page, 'browser')).toBe(0);
  await phone.click();
  await expect(large).toHaveAttribute('data-video-viewer', 'phone');
  await expect.poll(() => playing(page, 'phone')).toBe(0);
  await expect.poll(() => playing(page, 'browser')).toBe(-1);
  const stage = (await large.locator('[data-stage]').boundingBox())!;
  expect(stage.width / stage.height).toBeCloseTo(9 / 19, 1);
  await page.keyboard.press('Escape');
  await expect(large).toHaveCount(0);
  await expect(phone).toBeFocused();
  await expect.poll(() => playing(page, 'browser')).toBe(0);
  await expect.poll(() => playing(page, 'phone')).toBe(0);
  // Un clic en el video lo cierra, y dos Escape seguidos no lo pierden.
  await phone.click();
  await large.locator('video').first().click();
  await expect(large).toHaveCount(0);
  await phone.click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(large).toHaveCount(0);
  const { videos } = PROJECTS.find(({ id }) => id === 'epla')!.data;
  await expect(page.locator('figure .phone video')).toHaveCount(
    videos.filter(({ device }) => device === 'phone').length,
  );
});

test('volver atrás con un video en grande no lo pierde', async ({ page }) => {
  await page.goto('/projects');
  await page.goto('/projects/epla');
  await page.locator('figure [data-enlarge-video]').first().click();
  await expect(videoViewer(page)).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/projects');
  await expect(videoViewer(page)).toHaveCount(0);
});

test('un solo video se amplía con su pausa', async ({ page }) => {
  await page.goto('/lab/sheet/phone');
  await page.locator('[data-enlarge-video]').click();
  const large = videoViewer(page);
  await expect(large.locator('video')).toHaveJSProperty('paused', false);
  await expect(large.locator('[data-pause]')).toBeVisible();
  await expect(large.locator('[data-playlist]')).toHaveCount(0);
});

test('el video en grande y sus controles caben en todos los tamaños', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const route of ['/projects/epla', '/projects/eva']) {
    await page.goto(route);
    const buttons = page.locator('figure [data-enlarge-video]');
    for (let i = 0; i < (await buttons.count()); i++) {
      await buttons.nth(i).click();
      for (const [width, height] of [
        [320, 568],
        [390, 780],
        [844, 390],
        [1024, 700],
        [1366, 768],
        [2560, 1300],
      ] as const) {
        await page.setViewportSize({ width, height });
        const out = await videoViewer(page).evaluate((dialog) => {
          const boxes = [
            ...dialog.querySelectorAll('[data-stage], button'),
          ].filter((e) => e.checkVisibility());
          // Si algo sobra, aunque sea un píxel, sale otra barra de desplazamiento.
          const { scrollHeight, clientHeight } = dialog;
          const extra = scrollHeight - clientHeight;
          if (extra > 0) return [`sobran ${extra} px de alto`];
          return boxes.flatMap((e) => {
            const { left, top, right, bottom } = e.getBoundingClientRect();
            return left < 0 ||
              top < 0 ||
              right > innerWidth ||
              bottom > innerHeight
              ? [e.outerHTML.slice(0, 60)]
              : [];
          });
        });
        expect(out, `${route} ${i}, ${width} × ${height}`).toEqual([]);
      }
      await page.keyboard.press('Escape');
    }
  }
});

test('con menos movimiento los videos solo se pasan a mano', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/lab/sheet/media');
  const web = page.getByRole('group', { name: 'Videos en el navegador' });
  await web.getByRole('button', { name: 'Video siguiente' }).click();
  await expect(web.locator('[data-current]')).toHaveText('2');
  expect(await playing(page, 'browser')).toBe(-1);
});

test('las capturas de una función se pasan con botones y teclado', async ({
  page,
}) => {
  await page.goto('/lab/sheet/media');
  // La función 3 tiene una sola: no lleva controles.
  await expect(page.locator('[data-gallery]')).toHaveCount(2);
  const gallery = page.locator('[data-gallery]').first();
  const next = gallery.getByRole('button', { name: 'Captura siguiente' });
  const isSeen = (n: number) =>
    expect(gallery.getByRole('link', { name: `Captura ${n}` })).toBeInViewport({
      ratio: 0.5,
    });
  const says = gallery.locator('[aria-live]');
  await next.scrollIntoViewIfNeeded();
  // Mientras la sección aparece, el botón se mueve y Playwright baja la página.
  const section = gallery.locator('xpath=ancestor-or-self::*[@data-appear]');
  await expect(section).toHaveAttribute('data-visible');
  await section.evaluate((e) =>
    Promise.all(e.getAnimations().map(({ finished }) => finished)),
  );
  await next.click();
  await expect(says).toContainText('Título 2', {
    useInnerText: true,
  });
  await isSeen(2);
  await next.press('ArrowRight');
  await expect(says).toContainText('Título 3', {
    useInnerText: true,
  });
  await isSeen(3);
  await next.click();
  await expect(says).toContainText('Título 1', {
    useInnerText: true,
  });
  await isSeen(1);
  // Dos clics seguidos pasan dos, sin esperar a que termine de moverse.
  await next.evaluate((button: HTMLElement) => {
    button.click();
    button.click();
  });
  await isSeen(3);
  await next.click();
  await isSeen(1);
  await gallery.getByRole('button', { name: 'Captura anterior' }).click();
  await expect(says).toContainText('Título 3', {
    useInnerText: true,
  });
  // La que se ve es la que se amplía.
  await gallery.getByRole('link', { name: 'Captura 3' }).click();
  await expect(viewer(page).locator('img')).toHaveAttribute('alt', 'Captura 3');
});

test('las capturas también se deslizan', async ({ page }) => {
  await page.goto('/lab/sheet/media');
  const gallery = page.locator('[data-gallery]').first();
  await gallery.locator('[data-reel]').evaluate((reel) => {
    reel.scrollTo({ left: reel.clientWidth, behavior: 'instant' });
  });
  await expect(gallery.locator('[data-current]')).toHaveText('2');
});

test('las fichas sin varios medios no llevan controles', async ({ page }) => {
  for (const route of ['/projects/taskia', '/lab/sheet/full']) {
    await page.goto(route);
    await expect(page.locator('[data-playlist], [data-gallery]')).toHaveCount(
      0,
    );
  }
});

for (const currentPage of [
  '/projects/epla',
  '/projects/eva',
  '/projects/vocalis',
  '/lab/sheet/full',
  '/lab/sheet/phone',
  '/lab/sheet/media',
  '/lab/sheet/names',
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
            !e.closest('[data-shore], [data-map] canvas') &&
            // Las capturas que esperan su turno están fuera a propósito.
            !e.closest('[data-reel] > :not(:first-child)'),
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
