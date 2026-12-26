import { expect, test, type Page } from '@playwright/test';
import { SKILLS } from '../src/content/skills';
import { resize } from './support/window';

test.use({ locale: 'es-PE' });

const fixed = (page: Page) => page.locator('[data-dive] [data-fixed]');
const level = (page: Page, i: number) => page.locator('[data-level]').nth(i);
const opacityValue = (page: Page, i: number) =>
  level(page, i).evaluate((e) => Number(getComputedStyle(e).opacity));
/** Va a una parada de la cámara: 0 es la portada y 6, el fondo. */
const goToPage = (page: Page, stop: number) =>
  page.evaluate(
    (n) => scrollTo({ top: n * 0.8 * innerHeight, behavior: 'instant' }),
    stop,
  );
/** Colores distintos de lo dibujado: un lienzo vacío tiene uno. */
const colors = (page: Page) =>
  fixed(page)
    .locator('canvas')
    .evaluate((canvas: HTMLCanvasElement) => {
      const { width, height } = canvas;
      if (!width) return 0;
      const { data } = canvas
        .getContext('2d')!
        .getImageData(0, 0, width, height);
      const distinct = new Set<number>();
      for (let i = 0; i < data.length; i += 4 * 7) {
        distinct.add((data[i]! << 16) | (data[i + 1]! << 8) | data[i + 2]!);
      }
      return distinct.size;
    });

test('después de la primera visita, el texto no espera al 3D', async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem('entrance', 'view'));
  // El motor no llega nunca.
  await page.route(/scene.*\.js|engine.*\.js/, () => {});
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    /Sebastián\s+Rodríguez/,
  );
  await expect(page.getByText('Convierto procesos lentos')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver proyectos' })).toBeVisible();
  expect(await colors(page)).toBeLessThan(2);
  // Y los niveles siguen al scroll igual.
  await goToPage(page, 3);
  await expect.poll(() => opacityValue(page, 2)).toBe(1);
});

test('cada parada muestra su nivel, con las habilidades del archivo', async ({
  page,
}) => {
  await page.goto('/');
  await expect.poll(() => colors(page)).toBeGreaterThan(2);
  for (const [i, { title, technologies }] of SKILLS.entries()) {
    await goToPage(page, i + 1);
    await expect.poll(() => opacityValue(page, i)).toBe(1);
    await expect(level(page, i).getByRole('heading')).toHaveText(title.es, {
      useInnerText: true,
    });
    await expect(level(page, i).getByRole('listitem')).toHaveCount(
      technologies.length,
    );
    for (let other = 0; other < SKILLS.length; other++) {
      if (other !== i) expect(await opacityValue(page, other)).toBe(0);
    }
  }
  await goToPage(page, 6);
  await expect
    .poll(() =>
      page
        .locator('[data-bridge]')
        .evaluate((e) => Number(getComputedStyle(e).opacity)),
    )
    .toBe(1);
});

test('ningún nivel se sale de la pantalla', async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 780],
    [820, 1180],
    [1024, 680],
    [1280, 720],
    [1920, 1080],
  ] as const) {
    await resize(page, width, height);
    for (const language of ['es', 'en']) {
      await page.evaluate((l) => (document.documentElement.lang = l), language);
      for (let i = 0; i < SKILLS.length; i++) {
        await goToPage(page, i + 1);
        await expect.poll(() => opacityValue(page, i)).toBe(1);
        const isExtra = await level(page, i).evaluate((e) => {
          const boxes = [...e.querySelectorAll('h3, p, .tag')].map((x) =>
            x.getBoundingClientRect(),
          );
          return {
            rightSide: Math.max(...boxes.map((c) => c.right)) - innerWidth,
            above: -Math.min(...boxes.map((c) => c.top)),
            below: Math.max(...boxes.map((c) => c.bottom)) - innerHeight,
          };
        });
        const where = `${width}x${height}, ${language}, nivel ${i + 1}`;
        expect.soft(isExtra.rightSide, where).toBeLessThanOrEqual(0);
        expect.soft(isExtra.above, where).toBeLessThanOrEqual(0);
        expect.soft(isExtra.below, where).toBeLessThanOrEqual(0);
      }
    }
  }
});

test.describe('entrada de nubes', () => {
  const withEntrance = (page: Page) =>
    page.evaluate(() => sessionStorage.getItem('test-entrance'));
  test.beforeEach(({ page }) =>
    page.addInitScript(() => {
      // Anota si la sección llegó a pedir la entrada en esta carga.
      sessionStorage.removeItem('test-entrance');
      new MutationObserver(() => {
        if (document.querySelector('[data-entrance]')) {
          sessionStorage.setItem('test-entrance', 'sí');
        }
      }).observe(document, {
        childList: true,
        subtree: true,
        attributes: true,
      });
    }),
  );

  test('sale al abrir y al recargar arriba del todo', async ({ page }) => {
    await page.goto('/');
    expect(await withEntrance(page)).toBe('sí');
    await page.reload();
    expect(await withEntrance(page)).toBe('sí');
    await expect.poll(() => colors(page)).toBeGreaterThan(2);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible({
      timeout: 10_000,
    });
  });

  test('no sale al recargar más abajo', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Shift');
    await page.evaluate(() => scrollTo(0, innerHeight * 2));
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
    await page.reload();
    expect(await withEntrance(page)).toBeNull();
  });

  test('tras recargar, no se repite al navegar ni al volver de otro sitio', async ({
    page,
  }) => {
    await page.goto('/');
    await page.reload();
    await page.keyboard.press('Shift');
    // En celular está dentro del menú: el clic se lanza desde la página.
    await page
      .locator('[data-bar] a[href="/projects"]')
      .first()
      .evaluate((link: HTMLAnchorElement) => link.click());
    await expect(page).toHaveURL(/\/projects$/);
    await page.evaluate(() => sessionStorage.removeItem('test-entrance'));
    await page.locator('[data-home]').click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('[data-dive]')).toBeAttached();
    expect(await withEntrance(page)).toBeNull();
    // Escribir la dirección otra vez no es recargar.
    await page.goto('about:blank');
    await page.goto('/');
    expect(await withEntrance(page)).toBeNull();
  });

  test('no sale si se llegó por una ficha o a una sección', async ({
    page,
    context,
  }) => {
    await page.goto('/#skills');
    expect(await withEntrance(page)).toBeNull();
    const otherPage = await context.newPage();
    await otherPage.goto('/projects/epla');
    await otherPage.locator('[data-home]').click();
    await expect(otherPage).toHaveURL(/\/$/);
    await expect
      .poll(() => colors(otherPage), { timeout: 15_000 })
      .toBeGreaterThan(2);
    await expect(otherPage.locator('[data-entrance]')).toHaveCount(0);
  });

  test('no sale con menos movimiento', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect.poll(() => colors(page)).toBeGreaterThan(2);
    expect(await withEntrance(page)).toBeNull();
  });

  test('el nombre y la barra salen cuando se abren las nubes', async ({
    page,
  }) => {
    await page.goto('/');
    const name = page.getByRole('heading', { level: 1 });
    const bar = page.locator('[data-bar]');
    await expect(name).toBeHidden();
    await expect(bar).toBeHidden();
    // Con las nubes ya dibujadas, todavía esperan.
    await expect.poll(() => colors(page)).toBeGreaterThan(2);
    await expect(name).toBeHidden();
    await expect(name).toBeVisible({ timeout: 8000 });
    await expect(bar).toBeVisible();
  });

  test('si el 3D no llega, el nombre sale solo', async ({ page }) => {
    await page.route(/\/scene\.[^/]*\.js/, () => {});
    await page.goto('/', { waitUntil: 'commit' });
    const name = page.locator('main h1');
    await expect(name).toBeHidden();
    await expect(name).toBeVisible({ timeout: 11_000 });
  });

  test('una tecla la salta', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => colors(page)).toBeGreaterThan(2);
    await page.keyboard.press('Shift');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('[data-bar]')).toBeVisible();
    await page.waitForTimeout(700);
    // Con las nubes ya abiertas se ve el mar, oscuro, en la parte de abajo.
    const lightness = await fixed(page)
      .locator('canvas')
      .evaluate((l: HTMLCanvasElement) => {
        const { data } = l
          .getContext('2d')!
          .getImageData(0, Math.floor(l.height * 0.8), 40, 1);
        return data.reduce((t, v, i) => t + (i % 4 === 3 ? 0 : v), 0) / 120;
      });
    expect(lightness).toBeLessThan(110);
  });
});

test('la escena vuelve al navegar y no se acumula', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  for (let i = 0; i < 3; i++) {
    await expect.poll(() => colors(page)).toBeGreaterThan(2);
    await page.evaluate(() =>
      document.querySelector<HTMLElement>('nav a')!.click(),
    );
    await expect(page).toHaveURL(/projects/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  }
  await expect.poll(() => colors(page)).toBeGreaterThan(2);
  expect(errors).toEqual([]);
});

test('volver atrás recupera el nivel en el que se estaba', async ({ page }) => {
  await page.goto('/');
  await goToPage(page, 4);
  await expect.poll(() => opacityValue(page, 3)).toBe(1);
  await page.evaluate(() =>
    document.querySelector<HTMLElement>('nav a')!.click(),
  );
  await expect(page).toHaveURL(/projects/);
  await page.goBack();
  await expect.poll(() => opacityValue(page, 3)).toBe(1);
});

test('sin WebGL se leen la portada y los niveles', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: unknown[]
    ) {
      if (String(args[0]).startsWith('webgl')) return null;
      return Reflect.apply(original, this, args) as null;
    } as typeof original;
  });
  await page.goto('/');
  await expect(page.locator('[data-entrance]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await goToPage(page, 1);
  await expect.poll(() => opacityValue(page, 0)).toBe(1);
  await expect(fixed(page)).toHaveAttribute('data-deep');
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('todo queda en fila y a la vista', async ({ page }) => {
    await page.goto('/');
    for (const { title } of SKILLS) {
      const head = page.getByRole('heading', {
        name: title.es,
        level: 3,
        exact: true,
      });
      await head.scrollIntoViewIfNeeded();
      await expect(head).toBeInViewport();
    }
  });
});
