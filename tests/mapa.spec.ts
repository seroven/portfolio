import { expect, test, type Locator, type Page } from '@playwright/test';
import { IDS } from './apoyo/proyectos';

test.use({ locale: 'es-PE' });

const isla = (page: Page, id: string) => page.locator(`[data-isla="${id}"]`);
const pasos = (page: Page) => page.locator('[data-paso]');
const activas = (page: Page) =>
  page
    .locator('[data-isla][data-activa]')
    .evaluateAll((islas) =>
      islas.map((e) => (e as HTMLElement).dataset.isla).sort(),
    );

async function abrirMapa(page: Page, id = 'epla') {
  await page.goto(`/projects/${id}`);
  await expect(page.locator('[data-con-mapa]')).toBeAttached();
  await page.locator('[data-mapa]').scrollIntoViewIfNeeded();
}

/** Espera a que la escena esté dibujada: antes no hay pasos. */
const dibujado = (page: Page) =>
  expect
    .poll(
      () =>
        page
          .locator('[data-mapa] canvas')
          .evaluate((lienzo: HTMLCanvasElement) => {
            const { width, height } = lienzo;
            return lienzo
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
    await abrirMapa(page, id);
    for (const idioma of ['es', 'en']) {
      await page.evaluate((i) => {
        document.documentElement.lang = i;
      }, idioma);
      for (const width of [320, 360, 390, 768, 801, 820, 1100, 1440, 1920]) {
        await page.setViewportSize({ width, height: 1200 });
        await page.locator('[data-mapa]').evaluate((mapa) => {
          mapa.scrollIntoView({ block: 'center', behavior: 'instant' });
        });
        const choques = await page.evaluate(() => {
          const cajas = (selector: string) =>
            [...document.querySelectorAll(selector)].map((e) =>
              e.getBoundingClientRect(),
            );
          const carteles = cajas('[data-isla] .cartel');
          const islas = [...document.querySelectorAll('[data-isla]')];
          /** La isla que respondería a un toque en ese punto. */
          const responde = (x: number, y: number) =>
            document
              .elementsFromPoint(x, y)
              .find((e) => e.closest('[data-isla]'))
              ?.closest('[data-isla]');
          const pasos = document
            .querySelector('[data-dentro] ol')!
            .getBoundingClientRect();
          const globos = cajas('[data-isla] .funcion');
          const inicio = document
            .querySelector('[data-dentro] .inicio')!
            .getBoundingClientRect();
          const chocan = (a: DOMRect, b: DOMRect) =>
            a.left < b.right - 1 &&
            b.left < a.right - 1 &&
            a.top < b.bottom - 1 &&
            b.top < a.bottom - 1;
          return carteles.flatMap((a, i) => [
            ...(globos[i]!.left < 0 || globos[i]!.right > innerWidth
              ? [`el globo ${i} se sale`]
              : []),
            ...(globos[i]!.top < inicio.bottom
              ? [`el globo ${i} tapa la entrada`]
              : []),
            ...(a.left < 0 || a.right > innerWidth ? [`${i} se sale`] : []),
            ...(a.bottom > pasos.top ? [`${i} tapa los pasos`] : []),
            ...carteles
              .slice(i + 1)
              .flatMap((b, j) => (chocan(a, b) ? [`${i} y ${i + 1 + j}`] : [])),
            ...[a.top + 6, a.bottom - 6].flatMap((y) =>
              responde((a.left + a.right) / 2, y) === islas[i]
                ? []
                : [`el cartel ${i} no responde a su toque`],
            ),
          ]);
        });
        expect(choques, `${id}, ${idioma}, ${width} px`).toEqual([]);
      }
    }
  });
}

test('la historia recorre los pasos en orden y se puede elegir uno', async ({
  page,
}) => {
  test.slow();
  await abrirMapa(page);
  const actual = page.locator('[data-paso][aria-current="step"]');
  await expect(pasos(page).nth(0)).toHaveAttribute('aria-current', 'step', {
    timeout: 20_000,
  });
  expect(await activas(page)).toEqual(['api', 'app', 'bot', 'ia']);
  await expect(pasos(page).nth(1)).toHaveAttribute('aria-current', 'step', {
    timeout: 20_000,
  });
  await expect(actual).toHaveCount(1);

  await pasos(page).nth(0).click();
  await expect(pasos(page).nth(0)).toHaveAttribute('aria-current', 'step');
  await expect(actual).toHaveCount(1);
  expect(await activas(page)).toEqual(['api', 'app', 'bot', 'ia']);
});

test('el pingüino de la isla cuenta qué hace, al pasar o al tocar', async ({
  page,
  hasTouch,
}) => {
  await abrirMapa(page);
  const [app, bot] = [isla(page, 'app'), isla(page, 'bot')];
  await expect(app.locator('.funcion')).toBeHidden();
  const ir = (nombre: Locator) =>
    hasTouch
      ? nombre.getByRole('button').tap()
      : nombre.getByRole('button').hover();
  await ir(app);
  await expect(app.locator('.funcion')).toBeVisible();
  await expect(app.locator('[data-pinguino]:visible')).toHaveCount(1);
  await expect(app.locator('.categoria')).toHaveText('Interfaz', {
    useInnerText: true,
  });
  if (!hasTouch) {
    await app.getByRole('button').click();
    await expect(app.locator('.funcion'), 'el clic no la cierra').toBeVisible();
  }
  await ir(bot);
  await expect(bot.locator('.funcion')).toBeVisible();
  await expect(app.locator('.funcion')).toBeHidden();
  if (hasTouch) await ir(bot);
  else await page.mouse.move(2, 2);
  await expect(bot.locator('.funcion')).toBeHidden();
});

test('con el teclado el globo se abre al llegar a la isla', async ({
  page,
}) => {
  await abrirMapa(page);
  const [app, bot] = [isla(page, 'app'), isla(page, 'bot')];
  await app.getByRole('button', { name: 'App móvil' }).focus();
  await page.keyboard.press('Tab');
  await expect(bot.locator('.funcion')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(bot.locator('.funcion')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(bot.locator('.funcion')).toBeHidden();
});

test('dos islas iguales no tienen el mismo pingüino', async ({ page }) => {
  await abrirMapa(page, 'erp');
  const nombres = ['fon', 'pre'].map((id) =>
    isla(page, id)
      .locator('[data-pinguino]:not([hidden]) [lang="es"]')
      .textContent(),
  );
  const [uno, otro] = await Promise.all(nombres);
  expect(uno).toBeTruthy();
  expect(uno).not.toBe(otro);
});

test('la tecnología sin dato dice "Por confirmar"', async ({ page }) => {
  await abrirMapa(page);
  await expect(isla(page, 'db').locator('.tecnologia')).toHaveText(
    'Por confirmar',
    { useInnerText: true },
  );
});

test('al pasar a la ficha siguiente, el mapa es el suyo', async ({ page }) => {
  await abrirMapa(page, 'epla');
  await page.getByRole('link', { name: /^Ver proyecto erp/i }).click();
  await page.waitForURL('**/projects/erp');
  await expect(page.locator('[data-saliente]')).toHaveCount(0);
  await expect(
    page.locator('[data-con-mapa] [data-mapa="erp"]'),
  ).toBeAttached();
  await page.locator('[data-mapa]').scrollIntoViewIfNeeded();
  await dibujado(page);
  await pasos(page).nth(2).click();
  expect(await activas(page)).toEqual(['ci', 'fon']);
});

test('con menos movimiento el paso se ve ya recorrido, y se elige', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await abrirMapa(page);
  await expect(pasos(page).nth(0)).toHaveAttribute('aria-current', 'step', {
    timeout: 15_000,
  });
  await dibujado(page);
  const imagen = () =>
    page
      .locator('[data-mapa] canvas')
      .evaluate((lienzo: HTMLCanvasElement) => lienzo.toDataURL());
  const primera = await imagen();
  await page.waitForTimeout(1500);
  expect(await imagen(), 'nada se mueve solo').toBe(primera);
  await pasos(page).nth(1).click();
  expect(await imagen(), 'el paso elegido se dibuja').not.toBe(primera);
});

const todoElTexto = async (page: Page) => {
  await expect(page.locator('[data-con-mapa]')).toHaveCount(0);
  await expect(page.locator('[data-isla]')).toHaveCount(6);
  for (const funcion of await page.locator('[data-isla] .funcion').all()) {
    await expect(funcion).toBeVisible();
  }
  await expect(page.locator('[data-dentro] button:visible')).toHaveCount(0);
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
  await todoElTexto(page);
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('quedan las piezas y los pasos como texto', async ({ page }) => {
    await page.goto('/projects/epla');
    await todoElTexto(page);
  });
});
