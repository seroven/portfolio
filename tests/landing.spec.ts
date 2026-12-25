import { expect, test, type Page } from '@playwright/test';
import { HABILIDADES } from '../src/content/habilidades';

test.use({ locale: 'es-PE' });

const fijo = (page: Page) => page.locator('[data-inmersion] [data-fijo]');
const nivel = (page: Page, i: number) => page.locator('[data-nivel]').nth(i);
const opacidad = (page: Page, i: number) =>
  nivel(page, i).evaluate((e) => Number(getComputedStyle(e).opacity));
/** Va a una parada de la cámara: 0 es la portada y 6, el fondo. */
const irA = (page: Page, parada: number) =>
  page.evaluate(
    (n) => scrollTo({ top: n * 0.8 * innerHeight, behavior: 'instant' }),
    parada,
  );
/** Colores distintos de lo dibujado: un lienzo vacío tiene uno. */
const colores = (page: Page) =>
  fijo(page)
    .locator('canvas')
    .evaluate((lienzo: HTMLCanvasElement) => {
      const { width, height } = lienzo;
      if (!width) return 0;
      const { data } = lienzo
        .getContext('2d')!
        .getImageData(0, 0, width, height);
      const vistos = new Set<number>();
      for (let i = 0; i < data.length; i += 4 * 7) {
        vistos.add((data[i]! << 16) | (data[i + 1]! << 8) | data[i + 2]!);
      }
      return vistos.size;
    });

test('después de la primera visita, el texto no espera al 3D', async ({
  page,
}) => {
  await page.addInitScript(() => sessionStorage.setItem('entrada', 'vista'));
  // El motor no llega nunca.
  await page.route(/escena.*\.js|motor.*\.js/, () => {});
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    /Sebastián\s+Rodríguez/,
  );
  await expect(page.getByText('Convierto procesos lentos')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver proyectos' })).toBeVisible();
  expect(await colores(page)).toBeLessThan(2);
  // Y los niveles siguen al scroll igual.
  await irA(page, 3);
  await expect.poll(() => opacidad(page, 2)).toBe(1);
});

test('cada parada muestra su nivel, con las habilidades del archivo', async ({
  page,
}) => {
  await page.goto('/');
  await expect.poll(() => colores(page)).toBeGreaterThan(2);
  for (const [i, { titulo, tecnologias }] of HABILIDADES.entries()) {
    await irA(page, i + 1);
    await expect.poll(() => opacidad(page, i)).toBe(1);
    await expect(nivel(page, i).getByRole('heading')).toHaveText(titulo.es, {
      useInnerText: true,
    });
    await expect(nivel(page, i).getByRole('listitem')).toHaveCount(
      tecnologias.length,
    );
    for (let otro = 0; otro < HABILIDADES.length; otro++) {
      if (otro !== i) expect(await opacidad(page, otro)).toBe(0);
    }
  }
  await irA(page, 6);
  await expect
    .poll(() =>
      page
        .locator('[data-puente]')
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
    await page.setViewportSize({ width, height });
    for (const idioma of ['es', 'en']) {
      await page.evaluate((l) => (document.documentElement.lang = l), idioma);
      for (let i = 0; i < HABILIDADES.length; i++) {
        await irA(page, i + 1);
        await expect.poll(() => opacidad(page, i)).toBe(1);
        const sobra = await nivel(page, i).evaluate((e) => {
          const cajas = [...e.querySelectorAll('h3, p, .etiqueta')].map((x) =>
            x.getBoundingClientRect(),
          );
          return {
            derecha: Math.max(...cajas.map((c) => c.right)) - innerWidth,
            arriba: -Math.min(...cajas.map((c) => c.top)),
            abajo: Math.max(...cajas.map((c) => c.bottom)) - innerHeight,
          };
        });
        const donde = `${width}x${height}, ${idioma}, nivel ${i + 1}`;
        expect.soft(sobra.derecha, donde).toBeLessThanOrEqual(0);
        expect.soft(sobra.arriba, donde).toBeLessThanOrEqual(0);
        expect.soft(sobra.abajo, donde).toBeLessThanOrEqual(0);
      }
    }
  }
});

test.describe('entrada de nubes', () => {
  const conEntrada = (page: Page) =>
    page.evaluate(() => sessionStorage.getItem('entrada-prueba'));
  test.beforeEach(({ page }) =>
    page.addInitScript(() => {
      // Anota si la sección llegó a pedir la entrada en esta carga.
      sessionStorage.removeItem('entrada-prueba');
      new MutationObserver(() => {
        if (document.querySelector('[data-entrada]')) {
          sessionStorage.setItem('entrada-prueba', 'sí');
        }
      }).observe(document, {
        childList: true,
        subtree: true,
        attributes: true,
      });
    }),
  );

  test('sale una vez por sesión', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => colores(page)).toBeGreaterThan(2);
    expect(await conEntrada(page)).toBe('sí');
    await page.reload();
    await expect.poll(() => colores(page)).toBeGreaterThan(2);
    expect(await conEntrada(page)).toBeNull();
  });

  test('no sale si se llegó por una ficha o a una sección', async ({
    page,
    context,
  }) => {
    await page.goto('/#skills');
    expect(await conEntrada(page)).toBeNull();
    const otra = await context.newPage();
    await otra.goto('/projects/epla');
    await otra.locator('[data-inicio]').click();
    await expect(otra).toHaveURL(/\/$/);
    await expect
      .poll(() => colores(otra), { timeout: 15_000 })
      .toBeGreaterThan(2);
    await expect(otra.locator('[data-entrada]')).toHaveCount(0);
  });

  test('no sale con menos movimiento', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect.poll(() => colores(page)).toBeGreaterThan(2);
    expect(await conEntrada(page)).toBeNull();
  });

  test('el nombre y la barra salen cuando se abren las nubes', async ({
    page,
  }) => {
    await page.goto('/');
    const nombre = page.getByRole('heading', { level: 1 });
    const barra = page.locator('[data-barra]');
    await expect(nombre).toBeHidden();
    await expect(barra).toBeHidden();
    // Con las nubes ya dibujadas, todavía esperan.
    await expect.poll(() => colores(page)).toBeGreaterThan(2);
    await expect(nombre).toBeHidden();
    await expect(nombre).toBeVisible({ timeout: 8000 });
    await expect(barra).toBeVisible();
  });

  test('si el 3D no llega, el nombre sale solo', async ({ page }) => {
    await page.route(/\/escena\.[^/]*\.js/, () => {});
    await page.goto('/', { waitUntil: 'commit' });
    const nombre = page.locator('main h1');
    await expect(nombre).toBeHidden();
    await expect(nombre).toBeVisible({ timeout: 11_000 });
  });

  test('una tecla la salta', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => colores(page)).toBeGreaterThan(2);
    await page.keyboard.press('Shift');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('[data-barra]')).toBeVisible();
    await page.waitForTimeout(700);
    // Con las nubes ya abiertas se ve el mar, oscuro, en la parte de abajo.
    const claridad = await fijo(page)
      .locator('canvas')
      .evaluate((l: HTMLCanvasElement) => {
        const { data } = l
          .getContext('2d')!
          .getImageData(0, Math.floor(l.height * 0.8), 40, 1);
        return data.reduce((t, v, i) => t + (i % 4 === 3 ? 0 : v), 0) / 120;
      });
    expect(claridad).toBeLessThan(110);
  });
});

test('la escena vuelve al navegar y no se acumula', async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.goto('/');
  for (let i = 0; i < 3; i++) {
    await expect.poll(() => colores(page)).toBeGreaterThan(2);
    await page.evaluate(() =>
      document.querySelector<HTMLElement>('nav a')!.click(),
    );
    await expect(page).toHaveURL(/projects/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  }
  await expect.poll(() => colores(page)).toBeGreaterThan(2);
  expect(errores).toEqual([]);
});

test('volver atrás recupera el nivel en el que se estaba', async ({ page }) => {
  await page.goto('/');
  await irA(page, 4);
  await expect.poll(() => opacidad(page, 3)).toBe(1);
  await page.evaluate(() =>
    document.querySelector<HTMLElement>('nav a')!.click(),
  );
  await expect(page).toHaveURL(/projects/);
  await page.goBack();
  await expect.poll(() => opacidad(page, 3)).toBe(1);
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
  await expect(page.locator('[data-entrada]')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await irA(page, 1);
  await expect.poll(() => opacidad(page, 0)).toBe(1);
  await expect(fijo(page)).toHaveAttribute('data-hondo');
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('todo queda en fila y a la vista', async ({ page }) => {
    await page.goto('/');
    for (const { titulo } of HABILIDADES) {
      const cabeza = page.getByRole('heading', {
        name: titulo.es,
        level: 3,
        exact: true,
      });
      await cabeza.scrollIntoViewIfNeeded();
      await expect(cabeza).toBeInViewport();
    }
  });
});
