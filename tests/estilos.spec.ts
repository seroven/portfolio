import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => page.goto('/lab/components'));

test('las letras se cargan desde el propio sitio', async ({ page }) => {
  const usadas = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((f) => f.status === 'loaded')
      .map((f) => f.family);
  });
  expect(usadas.sort()).toEqual(['Figtree', 'Jersey']);
  const origenes = await page.evaluate(() =>
    performance.getEntriesByType('resource').map((r) => new URL(r.name).origin),
  );
  expect([...new Set(origenes)]).toEqual([new URL(page.url()).origin]);
});

test('todos los textos contrastan con su fondo', async ({ page }) => {
  const { malos, total } = await page.evaluate(() => {
    const lienzo = document.createElement('canvas').getContext('2d')!;
    const rgba = (color: string) => {
      lienzo.clearRect(0, 0, 1, 1);
      lienzo.fillStyle = color;
      lienzo.fillRect(0, 0, 1, 1);
      return [...lienzo.getImageData(0, 0, 1, 1).data];
    };
    const luz = (color: string) => {
      const [r, g, b] = rgba(color).map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const fondoDe = (e: Element): string => {
      const { backgroundColor } = getComputedStyle(e);
      if (rgba(backgroundColor)[3] === 255) return backgroundColor;
      return fondoDe(e.parentElement!);
    };

    const malos: string[] = [];
    let total = 0;
    for (const e of document.querySelectorAll('main *')) {
      const propio = [...e.childNodes].some(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim(),
      );
      if (!propio || e.matches(':disabled')) continue;
      total++;
      const { color, fontSize, fontFamily } = getComputedStyle(e);
      const [a, b] = [luz(color), luz(fondoDe(e))];
      const razon = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      // Jersey se dibuja un 42 % más grande de lo que dice su tamaño.
      const escala = fontFamily.startsWith('Jersey') ? 1.42 : 1;
      const minimo = parseFloat(fontSize) * escala >= 24 ? 3 : 4.5;
      if (razon < minimo) {
        const ambiente = e.closest<HTMLElement>('[data-ambiente]')!.dataset;
        malos.push(
          `${ambiente.ambiente}: "${e.textContent!.trim()}" ${razon.toFixed(2)}`,
        );
      }
    }
    return { malos, total };
  });
  expect(malos).toEqual([]);
  expect(total).toBeGreaterThan(150);
});

test('las piezas tienen las esquinas en escalones', async ({ page }) => {
  const rectas = await page
    .locator('.recorte')
    .evaluateAll(
      (piezas) =>
        piezas.filter(
          (e) => !getComputedStyle(e).clipPath.startsWith('polygon'),
        ).length,
    );
  expect(rectas).toBe(0);
  expect(await page.locator('.boton:not(.recorte)').count()).toBe(0);
});

test('el botón responde al mouse, al teclado y a estar deshabilitado', async ({
  page,
  isMobile,
}) => {
  const boton = page.getByRole('button', { name: 'Ver normal' }).first();
  const estilo = () =>
    boton.evaluate((e) => {
      const { transform, backgroundColor, outlineStyle } = getComputedStyle(e);
      return { transform, backgroundColor, outlineStyle };
    });
  const normal = await estilo();

  if (!isMobile) {
    await boton.hover();
    await expect
      .poll(async () => (await estilo()).transform)
      .toBe('matrix(1, 0, 0, 1, 0, -2)');
    expect((await estilo()).backgroundColor).not.toBe(normal.backgroundColor);
    await page.mouse.down();
    await expect
      .poll(async () => (await estilo()).transform)
      .toBe('matrix(1, 0, 0, 1, 0, 3)');
    await page.mouse.up();
  }

  await page.keyboard.press('Tab');
  await boton.focus();
  expect((await estilo()).outlineStyle).toBe('solid');

  await expect(
    page.getByRole('button', { name: 'Deshabilitado' }).first(),
  ).toBeDisabled();
});

test('lo que aparece al bajar espera a que se llegue', async ({ page }) => {
  const ultimo = page.locator('[data-aparece]').last();
  await expect(ultimo).toHaveCSS('opacity', '0');
  await ultimo.scrollIntoViewIfNeeded();
  await expect(ultimo).toHaveCSS('opacity', '1');
  // Lo que quedó arriba también se muestra, aunque se haya saltado.
  await expect(page.locator('[data-aparece]:not([data-visible])')).toHaveCount(
    0,
  );
});

for (const opciones of [
  { javaScriptEnabled: false },
  { contextOptions: { reducedMotion: 'reduce' as const } },
]) {
  test.describe(`con ${JSON.stringify(opciones)}`, () => {
    test.use(opciones);

    test('nada queda escondido', async ({ page }) => {
      for (const e of await page.locator('[data-aparece]').all()) {
        await expect(e).toHaveCSS('opacity', '1');
      }
    });
  });
}

for (const ancho of [320, 390, 768, 1280]) {
  test(`no se desborda a ${ancho} px`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    const sobra = await page.evaluate(() => {
      const limite = document.documentElement.clientWidth;
      return [...document.querySelectorAll('main *')]
        .filter((e) => e.getBoundingClientRect().right > limite + 1)
        .map((e) => `${e.tagName} ${e.className} ${e.textContent?.trim()}`);
    });
    expect(sobra).toEqual([]);
  });
}
