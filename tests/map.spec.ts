import { expect, test, type Locator, type Page } from '@playwright/test';
import { IDS } from './support/projects';

test.use({ locale: 'es-PE' });

const island = (page: Page, id: string) =>
  page.locator(`[data-island="${id}"]`);
const steps = (page: Page) => page.locator('[data-step]');
const activeIslands = (page: Page) =>
  page
    .locator('[data-island][data-active]')
    .evaluateAll((islands) =>
      islands.map((e) => (e as HTMLElement).dataset.island).sort(),
    );

async function openMap(page: Page, id = 'epla') {
  await page.goto(`/projects/${id}`);
  await expect(page.locator('[data-with-map]')).toBeAttached();
  await page.locator('[data-map]').scrollIntoViewIfNeeded();
}

/** Espera a que la escena esté dibujada: antes no hay pasos. */
const isDrawn = (page: Page) =>
  expect
    .poll(
      () =>
        page
          .locator('[data-map] canvas')
          .evaluate((canvas: HTMLCanvasElement) => {
            const { width, height } = canvas;
            return canvas
              .getContext('2d')!
              .getImageData(width >> 1, height >> 1, 1, 1).data[3];
          }),
      { timeout: 15_000 },
    )
    .toBe(255);

for (const id of IDS) {
  test(`los carteles y globos de ${id} caben en todos los anchos`, async ({
    page,
  }) => {
    test.slow();
    await openMap(page, id);
    for (const language of ['es', 'en']) {
      await page.evaluate((i) => {
        document.documentElement.lang = i;
      }, language);
      for (const width of [320, 360, 390, 768, 801, 820, 1100, 1440, 1920]) {
        await page.setViewportSize({ width, height: 1200 });
        await page.locator('[data-map]').evaluate((map) => {
          map.scrollIntoView({ block: 'center', behavior: 'instant' });
        });
        const collisions = await page.evaluate(() => {
          const boxes = (selector: string) =>
            [...document.querySelectorAll(selector)].map((e) =>
              e.getBoundingClientRect(),
            );
          const labels = boxes('[data-island] .label');
          const islands = [...document.querySelectorAll('[data-island]')];
          /** La isla que respondería a un toque en ese punto. */
          const answers = (x: number, y: number) =>
            document
              .elementsFromPoint(x, y)
              .find((e) => e.closest('[data-island]'))
              ?.closest('[data-island]');
          const steps = document
            .querySelector('[data-inside] ol')!
            .getBoundingClientRect();
          const balloons = boxes('[data-island] .feature');
          const start = document
            .querySelector('[data-inside] .start')!
            .getBoundingClientRect();
          const collide = (a: DOMRect, b: DOMRect) =>
            a.left < b.right - 1 &&
            b.left < a.right - 1 &&
            a.top < b.bottom - 1 &&
            b.top < a.bottom - 1;
          return labels.flatMap((a, i) => [
            ...(balloons[i]!.left < 0 || balloons[i]!.right > innerWidth
              ? [`el globo ${i} se sale`]
              : []),
            ...(balloons[i]!.top < start.bottom
              ? [`el globo ${i} tapa la entrada`]
              : []),
            ...(a.left < 0 || a.right > innerWidth ? [`${i} se sale`] : []),
            ...(a.bottom > steps.top ? [`${i} tapa los pasos`] : []),
            ...labels
              .slice(i + 1)
              .flatMap((b, j) =>
                collide(a, b) ? [`${i} y ${i + 1 + j}`] : [],
              ),
            ...[a.top + 6, a.bottom - 6].flatMap((y) =>
              answers((a.left + a.right) / 2, y) === islands[i]
                ? []
                : [`el cartel ${i} no responde a su toque`],
            ),
          ]);
        });
        expect(collisions, `${id}, ${language}, ${width} px`).toEqual([]);
      }
    }
  });
}

test('la historia recorre los pasos en orden y se puede elegir uno', async ({
  page,
}) => {
  test.slow();
  await openMap(page);
  const current = page.locator('[data-step][aria-current="step"]');
  await expect(steps(page).nth(0)).toHaveAttribute('aria-current', 'step', {
    timeout: 20_000,
  });
  expect(await activeIslands(page)).toEqual(['api', 'app', 'bot', 'web']);
  await expect(steps(page).nth(1)).toHaveAttribute('aria-current', 'step', {
    timeout: 20_000,
  });
  await expect(current).toHaveCount(1);

  await steps(page).nth(0).click();
  await expect(steps(page).nth(0)).toHaveAttribute('aria-current', 'step');
  await expect(current).toHaveCount(1);
  expect(await activeIslands(page)).toEqual(['api', 'app', 'bot', 'web']);
});

test('el pingüino de la isla cuenta qué hace, al pasar o al tocar', async ({
  page,
  hasTouch,
}) => {
  await openMap(page);
  const [app, bot] = [island(page, 'app'), island(page, 'bot')];
  await expect(app.locator('.feature')).toBeHidden();
  const goTo = (name: Locator) =>
    hasTouch
      ? name.getByRole('button').tap()
      : name.getByRole('button').hover();
  await goTo(app);
  await expect(app.locator('.feature')).toBeVisible();
  await expect(app.locator('[data-penguin]:visible')).toHaveCount(1);
  await expect(app.locator('.category')).toHaveText('Interfaz', {
    useInnerText: true,
  });
  if (!hasTouch) {
    await app.getByRole('button').click();
    await expect(app.locator('.feature'), 'el clic no la cierra').toBeVisible();
  }
  await goTo(bot);
  await expect(bot.locator('.feature')).toBeVisible();
  await expect(app.locator('.feature')).toBeHidden();
  if (hasTouch) await goTo(bot);
  else await page.mouse.move(2, 2);
  await expect(bot.locator('.feature')).toBeHidden();
});

test('con el teclado el globo se abre al llegar a la isla', async ({
  page,
}) => {
  await openMap(page);
  const [app, bot] = [island(page, 'app'), island(page, 'bot')];
  await app.getByRole('button', { name: 'App móvil' }).focus();
  await page.keyboard.press('Tab');
  await expect(bot.locator('.feature')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(bot.locator('.feature')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(bot.locator('.feature')).toBeHidden();
});

test('dos islas iguales no tienen el mismo pingüino', async ({ page }) => {
  await openMap(page, 'fbs');
  const names = ['una', 'otra'].map((id) =>
    island(page, id)
      .locator('[data-penguin]:not([hidden]) [lang="es"]')
      .textContent(),
  );
  const [one, other] = await Promise.all(names);
  expect(one).toBeTruthy();
  expect(one).not.toBe(other);
});

test('la tecnología sin dato dice "Por confirmar"', async ({ page }) => {
  await page.goto('/lab/sheet/phone');
  await expect(page.locator('[data-island] .technology').first()).toHaveText(
    'Por confirmar',
    { useInnerText: true },
  );
});

test('al pasar a la ficha siguiente, el mapa es el suyo', async ({ page }) => {
  await openMap(page, 'epla');
  await page.getByRole('link', { name: /^Ver proyecto fbs/i }).click();
  await page.waitForURL('**/projects/fbs');
  await expect(page.locator('[data-outgoing]')).toHaveCount(0);
  await expect(page.locator('[data-with-map] [data-map="fbs"]')).toBeAttached();
  await page.locator('[data-map]').scrollIntoViewIfNeeded();
  await isDrawn(page);
  await steps(page).nth(3).click();
  expect(await activeIslands(page)).toEqual(['con', 'ini', 'qa']);
});

test('con menos movimiento el paso se ve ya recorrido, y se elige', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openMap(page);
  await expect(steps(page).nth(0)).toHaveAttribute('aria-current', 'step', {
    timeout: 15_000,
  });
  await isDrawn(page);
  const image = () =>
    page
      .locator('[data-map] canvas')
      .evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const first = await image();
  await page.waitForTimeout(1500);
  expect(await image(), 'nada se mueve solo').toBe(first);
  await steps(page).nth(1).click();
  expect(await image(), 'el paso elegido se dibuja').not.toBe(first);
});

const allTheText = async (page: Page) => {
  await expect(page.locator('[data-with-map]')).toHaveCount(0);
  await expect(page.locator('[data-island]')).toHaveCount(6);
  for (const feature of await page.locator('[data-island] .feature').all()) {
    await expect(feature).toBeVisible();
  }
  await expect(page.locator('[data-inside] button:visible')).toHaveCount(0);
};

test('sin WebGL quedan las piezas y los pasos como texto', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: unknown[]
    ) {
      if (String(args[0]).startsWith('webgl')) return null;
      return Reflect.apply(original, this, args) as never;
    } as typeof original;
  });
  await page.goto('/projects/epla');
  await allTheText(page);
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('quedan las piezas y los pasos como texto', async ({ page }) => {
    await page.goto('/projects/epla');
    await allTheText(page);
  });
});
