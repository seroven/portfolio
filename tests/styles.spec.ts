import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => page.goto('/lab/components'));

test('las letras se cargan desde el propio sitio', async ({ page }) => {
  const used = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((f) => f.status === 'loaded')
      .map((f) => f.family);
  });
  expect(used.sort()).toEqual(['Figtree', 'Jersey']);
  const origins = await page.evaluate(() =>
    performance.getEntriesByType('resource').map((r) => new URL(r.name).origin),
  );
  expect([...new Set(origins)]).toEqual([new URL(page.url()).origin]);
});

test('todos los textos contrastan con su fondo', async ({ page }) => {
  const { bad, total } = await page.evaluate(() => {
    const canvas = document.createElement('canvas').getContext('2d')!;
    const rgba = (color: string) => {
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      return [...canvas.getImageData(0, 0, 1, 1).data];
    };
    const light = (color: string) => {
      const [r, g, b] = rgba(color).map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const backdropOf = (e: Element): string => {
      const { backgroundColor } = getComputedStyle(e);
      if (rgba(backgroundColor)[3] === 255) return backgroundColor;
      return backdropOf(e.parentElement!);
    };

    const bad: string[] = [];
    let total = 0;
    for (const e of document.querySelectorAll('main *')) {
      const own = [...e.childNodes].some(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim(),
      );
      if (!own || e.matches(':disabled')) continue;
      total++;
      const { color, fontSize, fontFamily } = getComputedStyle(e);
      const [a, b] = [light(color), light(backdropOf(e))];
      const reason = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      // Jersey se dibuja un 42 % más grande de lo que dice su tamaño.
      const scale = fontFamily.startsWith('Jersey') ? 1.42 : 1;
      const minimum = parseFloat(fontSize) * scale >= 24 ? 3 : 4.5;
      if (reason < minimum) {
        const environment =
          e.closest<HTMLElement>('[data-environment]')!.dataset;
        bad.push(
          `${environment.environment}: "${e.textContent!.trim()}" ${reason.toFixed(2)}`,
        );
      }
    }
    return { bad, total };
  });
  expect(bad).toEqual([]);
  expect(total).toBeGreaterThan(150);
});

test('las piezas tienen las esquinas en escalones', async ({ page }) => {
  const straights = await page
    .locator('.clip')
    .evaluateAll(
      (pieces) =>
        pieces.filter(
          (e) => !getComputedStyle(e).clipPath.startsWith('polygon'),
        ).length,
    );
  expect(straights).toBe(0);
  expect(await page.locator('.button:not(.clip)').count()).toBe(0);
});

test('el botón responde al mouse, al teclado y a estar deshabilitado', async ({
  page,
  isMobile,
}) => {
  const button = page.getByRole('button', { name: 'Ver normal' }).first();
  const styling = () =>
    button.evaluate((e) => {
      const { transform, backgroundColor, outlineStyle } = getComputedStyle(e);
      return { transform, backgroundColor, outlineStyle };
    });
  const normal = await styling();

  if (!isMobile) {
    await button.hover();
    await expect
      .poll(async () => (await styling()).transform)
      .toBe('matrix(1, 0, 0, 1, 0, -2)');
    expect((await styling()).backgroundColor).not.toBe(normal.backgroundColor);
    await page.mouse.down();
    await expect
      .poll(async () => (await styling()).transform)
      .toBe('matrix(1, 0, 0, 1, 0, 3)');
    await page.mouse.up();
  }

  await page.keyboard.press('Tab');
  await button.focus();
  expect((await styling()).outlineStyle).toBe('solid');

  await expect(
    page.getByRole('button', { name: 'Deshabilitado' }).first(),
  ).toBeDisabled();
});

test('lo que aparece al bajar espera a que se llegue', async ({ page }) => {
  const last = page.locator('[data-appear]').last();
  await expect(last).toHaveCSS('opacity', '0');
  await last.scrollIntoViewIfNeeded();
  await expect(last).toHaveCSS('opacity', '1');
  // Lo que quedó arriba también se muestra, aunque se haya saltado.
  await expect(page.locator('[data-appear]:not([data-visible])')).toHaveCount(
    0,
  );
});

for (const options of [
  { javaScriptEnabled: false },
  { contextOptions: { reducedMotion: 'reduce' as const } },
]) {
  test.describe(`con ${JSON.stringify(options)}`, () => {
    test.use(options);

    test('nada queda escondido', async ({ page }) => {
      for (const e of await page.locator('[data-appear]').all()) {
        await expect(e).toHaveCSS('opacity', '1');
      }
    });
  });
}

for (const width of [320, 390, 768, 1280]) {
  test(`no se desborda a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width: width, height: 800 });
    const isExtra = await page.evaluate(() => {
      const limit = document.documentElement.clientWidth;
      return [...document.querySelectorAll('main *')]
        .filter((e) => e.getBoundingClientRect().right > limit + 1)
        .map((e) => `${e.tagName} ${e.className} ${e.textContent?.trim()}`);
    });
    expect(isExtra).toEqual([]);
  });
}
