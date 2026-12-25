import { expect, test, type Page } from '@playwright/test';
import { IDS } from './support/projects';

test.use({ locale: 'es-PE' });

const ORDER = IDS;
const onPhone = (page: Page) => page.viewportSize()!.width <= 800;
const row = (page: Page, id: string) => page.locator(`[data-row="${id}"]`);
const chosenId = (page: Page) =>
  page.locator('[data-row][aria-current]').getAttribute('data-row');
const currentPage = (page: Page) => page.locator('[data-page]');
const turnPage = (page: Page, name: string) =>
  page.getByRole('button', { name: name });
const inSight = (page: Page) =>
  page.locator('[data-row]:not([data-outside])').count();

/** Todo lo que depende del proyecto muestra el mismo. */
async function sample(page: Page, id: string) {
  await expect.poll(() => chosenId(page)).toBe(id);
  await expect(page.locator('.film:visible')).toHaveAttribute(
    'href',
    `/projects/${id}`,
  );
  await expect(page.locator('.details a:visible')).toHaveAttribute(
    'href',
    `/projects/${id}`,
  );
}

test('están todos los proyectos, en orden, como enlaces', async ({ page }) => {
  await page.goto('/projects');
  const list = page.getByRole('list').filter({ has: row(page, 'epla') });
  // También los de la segunda página: se leen aunque no se vean.
  await expect(list.getByRole('link')).toHaveCount(ORDER.length);
  const targets = await list
    .getByRole('link')
    .evaluateAll((l) => l.map((a) => a.getAttribute('href')));
  expect(targets).toEqual(ORDER.map((id) => `/projects/${id}`));
  await sample(page, 'epla');
});

test('se recorre con el teclado', async ({ page }) => {
  await page.goto('/projects');
  await page.keyboard.press('ArrowRight');
  await sample(page, 'vocalis');
  await expect(currentPage(page)).toHaveText('2');
  await page.keyboard.press('ArrowRight');
  await sample(page, 'vocalis');
  await page.keyboard.press('ArrowLeft');
  await sample(page, 'epla');

  await row(page, 'epla').focus();
  for (const id of ORDER.slice(1)) {
    await page.keyboard.press('ArrowDown');
    await expect(row(page, id)).toBeFocused();
    await sample(page, id);
  }
  // Del último pasa al primero, y Tab también cambia de página.
  await page.keyboard.press('ArrowDown');
  await sample(page, 'epla');
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  await sample(page, 'vocalis');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/projects/vocalis');
});

test('se elige con el mouse o con el dedo, y se entra', async ({ page }) => {
  await page.goto('/projects');
  if (onPhone(page)) {
    await row(page, 'eva').tap();
    await sample(page, 'eva');
    await expect(page).toHaveURL('/projects');
    await row(page, 'eva').tap();
  } else {
    await row(page, 'eva').hover();
    await sample(page, 'eva');
    await row(page, 'eva').click();
  }
  await expect(page).toHaveURL('/projects/eva');
});

for (const from of ['.film:visible', '.details a:visible']) {
  test(`al volver de la ficha sigue elegido (${from})`, async ({ page }) => {
    await page.goto('/projects');
    await turnPage(page, 'Más proyectos').click();
    await row(page, 'vocalis').focus();
    await page.keyboard.press('ArrowDown');
    await sample(page, 'profy');
    await page.locator(from).click();
    await expect(page).toHaveURL('/projects/profy');
    await page.goBack();
    await expect(page).toHaveURL('/projects');
    await sample(page, 'profy');
    await expect(currentPage(page)).toHaveText('2');
    // Y todo sigue respondiendo.
    await turnPage(page, 'Proyectos anteriores').click();
    await sample(page, 'epla');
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
  await sample(page, 'vocalis');
});

test('deslizar la lista cambia de página', async ({ page }) => {
  test.skip(!onPhone(page), 'es un gesto de celular');
  await page.goto('/projects');
  const slide = (dx: number, dy = 0) =>
    page.evaluate(
      ([dx, dy]) => {
        const list = document.querySelector('[data-list]')!;
        const touch = (x: number, y: number) =>
          new Touch({ identifier: 1, target: list, clientX: x, clientY: y });
        list.dispatchEvent(
          new TouchEvent('touchstart', { touches: [touch(200, 600)] }),
        );
        list.dispatchEvent(
          new TouchEvent('touchend', {
            changedTouches: [touch(200 + dx, 600 + dy)],
          }),
        );
      },
      [dx, dy] as const,
    );
  await slide(-90);
  await sample(page, 'vocalis');
  await slide(90);
  await sample(page, 'epla');
  // Un arrastre hacia arriba no es un cambio de página.
  await slide(-70, -120);
  await sample(page, 'epla');
});

for (const [amount, pages] of [
  [5, 1],
  [6, 2],
  [7, 2],
  [12, 3],
] as const) {
  test(`el control con ${amount} proyectos`, async ({ page }) => {
    await page.goto(`/lab/cinema/${amount}`);
    await expect(page.locator('[data-row]')).toHaveCount(amount);
    if (pages === 1) {
      await expect(page.locator('.pages')).toHaveCount(0);
      await page.keyboard.press('ArrowRight');
      await sample(page, 'epla');
      return;
    }
    await expect(turnPage(page, 'Proyectos anteriores')).toBeDisabled();
    const height = () =>
      page.locator('.pages').evaluate((e) => e.getBoundingClientRect().top);
    // Con la tipografía de reserva los textos miden otra cosa.
    await page.evaluate(async () => {
      await Promise.all([...document.fonts].map((f) => f.load()));
    });
    const before = await height();
    for (let n = 1; n <= pages; n++) {
      await expect(currentPage(page)).toHaveText(String(n));
      expect(await inSight(page)).toBe(
        n < pages ? 5 : amount - 5 * (pages - 1),
      );
      // Los botones no se mueven aunque la página traiga menos nombres.
      expect(Math.abs((await height()) - before)).toBeLessThan(1);
      if (n < pages) await turnPage(page, 'Más proyectos').click();
    }
    // Se apagó el que se tocó: el foco pasa al otro.
    await expect(turnPage(page, 'Más proyectos')).toBeDisabled();
    await expect(turnPage(page, 'Proyectos anteriores')).toBeFocused();
  });
}

test('solo se reproduce el video elegido', async ({ page }) => {
  await page.goto('/lab/cinema/7');
  const running = () =>
    page
      .locator('video')
      .evaluateAll((l) =>
        l
          .filter((v) => !(v as HTMLVideoElement).paused)
          .map((v) => v.closest<HTMLElement>('[data-only]')!.dataset.only),
      );
  await expect.poll(running).toEqual(['epla']);
  await page.keyboard.press('ArrowRight');
  await expect.poll(running).toEqual(['vocalis']);
});

test('la pantalla ya está en su sitio antes de la escena', async ({ page }) => {
  const box = () =>
    page.locator('[data-screen]').evaluate((e) => {
      const { x, y, width, height } = e.getBoundingClientRect();
      return { place: [x, y, width, height], placed: !!e.style.left };
    });
  await page.route(/scene.*\.js/, async (route) => {
    await new Promise((ready) => setTimeout(ready, 1500));
    await route.continue();
  });
  await page.goto('/projects', { waitUntil: 'commit' });
  await expect(page.locator('[data-screen]')).toBeVisible();
  const before = await box();
  expect(before.placed).toBe(false);
  await expect.poll(async () => (await box()).placed).toBe(true);
  const { place } = await box();
  place.forEach((v, i) =>
    expect(Math.abs(v - before.place[i]!)).toBeLessThan(6),
  );
});

test('con menos movimiento la sala cambia igual', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects');
  const photo = () =>
    page
      .locator('[data-cinema] canvas')
      .evaluate((l: HTMLCanvasElement) => l.toDataURL());
  await expect.poll(async () => (await photo()).length).toBeGreaterThan(9000);
  const before = await photo();
  await page.keyboard.press('ArrowRight');
  await sample(page, 'vocalis');
  await expect.poll(async () => (await photo()) === before).toBe(false);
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
    for (const language of ['es', 'en']) {
      await page.evaluate((l) => (document.documentElement.lang = l), language);
      for (const id of ORDER) {
        await row(page, id).focus();
        await page.keyboard.press('Shift');
        if ((await chosenId(page)) !== id) {
          await row(page, id).evaluate((e) =>
            e.dispatchEvent(
              new PointerEvent('pointermove', {
                bubbles: true,
                pointerType: 'mouse',
              }),
            ),
          );
        }
        const m = await page.evaluate(() => {
          const box = (s: string) =>
            [...document.querySelectorAll(s)]
              .map((e) => e.getBoundingClientRect())
              .filter((r) => r.width > 1);
          const [screen] = box('[data-screen]');
          const names = box('.row:not([data-outside]) h2');
          const parts = [
            ...names,
            ...box('.pages, .details > div:not([hidden]) :is(p, a, .tag)'),
          ];
          const [pages] = box('.pages');
          const crosses = names.some(
            (r) =>
              r.right > pages!.left &&
              r.left < pages!.right &&
              r.bottom - 6 > pages!.top &&
              r.top < pages!.bottom,
          );
          return {
            rightSide:
              Math.max(...parts.map((r) => r.right), screen!.right) -
              innerWidth,
            below:
              Math.max(...parts.map((r) => r.bottom)) -
              document.querySelector('[data-cinema]')!.getBoundingClientRect()
                .bottom,
            screen:
              innerWidth > 800
                ? Math.max(...parts.map((r) => r.right)) - screen!.left
                : screen!.bottom - Math.min(...parts.map((r) => r.top)),
            crosses,
          };
        });
        const where = `${id}, ${language}, ${width}x${height}`;
        expect.soft(m.rightSide, where).toBeLessThanOrEqual(0);
        expect.soft(m.below, where).toBeLessThanOrEqual(0);
        expect.soft(m.screen, where).toBeLessThanOrEqual(0);
        expect.soft(m.crosses, where).toBe(false);
      }
    }
  }
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('se ven todos los proyectos y se puede entrar', async ({ page }) => {
    await page.goto('/projects');
    for (const id of ORDER) await expect(row(page, id)).toBeInViewport();
    await row(page, 'profy').click();
    await expect(page).toHaveURL('/projects/profy');
  });
});
