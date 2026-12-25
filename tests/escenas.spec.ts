import { expect, test, type Page } from '@playwright/test';
import { IDS, PROYECTOS } from './apoyo/proyectos';

/*
 * Compara el dibujo de cada escena con su captura en `tests/capturas`. Con
 * menos movimiento el reloj está detenido, así que siempre sale igual. Si el
 * arte cambia a propósito: `npm run capturas`, y se revisan antes de subirlas.
 */
test.use({ locale: 'es-PE' });

/** Solo se compara el lienzo: los textos cambian seguido y tienen pruebas. */
async function comparar(page: Page, zona: string, nombre: string) {
  await dibujado(page, zona);
  await page.addStyleTag({
    content: `body * { visibility: hidden !important }
      canvas { visibility: visible !important; opacity: 1 !important }`,
  });
  await expect(page).toHaveScreenshot(`${nombre}.png`, {
    maxDiffPixelRatio: 0.002,
  });
}

/** Lleva una sección al borde de arriba, o la pasa tantos altos de pantalla. */
const irA = (page: Page, id: string, pasada = 0) =>
  page.evaluate(
    ([id, pasada]) => {
      const { top } = document.getElementById(id)!.getBoundingClientRect();
      const y = scrollY + top + pasada * innerHeight + 1;
      scrollTo({ top: y, behavior: 'instant' });
    },
    [id, pasada] as const,
  );

/** Espera a que el lienzo tenga un dibujo: vacío es de un solo color. */
const dibujado = (page: Page, zona: string) =>
  expect
    .poll(() =>
      page
        .locator(`${zona} canvas`)
        .first()
        .evaluate((e) => {
          const lienzo = e as HTMLCanvasElement;
          const { width, height } = lienzo;
          if (!width || !height) return 0;
          const { data } = lienzo
            .getContext('2d')!
            .getImageData(0, 0, width, height);
          return new Set(new Uint32Array(data.buffer)).size;
        }),
    )
    .toBeGreaterThan(8);

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }));

for (const parada of [0, 1, 3, 5]) {
  test(`portada, parada ${parada}`, async ({ page }) => {
    await page.goto('/');
    await page.evaluate(
      (n) => scrollTo({ top: n * 0.8 * innerHeight, behavior: 'instant' }),
      parada,
    );
    await comparar(page, '[data-inmersion]', `portada-${parada}`);
  });
}

for (const parada of [0, 1, 3]) {
  test(`perforación, parada ${parada}`, async ({ page }) => {
    await page.goto('/');
    await irA(page, 'experience', parada * 0.9);
    await comparar(page, '#experience', `perforacion-${parada}`);
  });
}

// Una lámina por ambiente: las demás repiten el dibujo.
const laminas = new Map(
  PROYECTOS.filter(({ datos }) => datos.tipo === 'principal').map(
    ({ id, datos }) => [datos.ambiente, id],
  ),
);
for (const [ambiente, id] of laminas) {
  test(`lámina de ${ambiente}`, async ({ page }) => {
    await page.goto('/');
    await irA(page, id);
    await comparar(page, `#${id}`, `lamina-${ambiente}`);
  });
}

test('cine', async ({ page }) => {
  await page.goto('/projects');
  await comparar(page, '[data-cine]', 'cine');
});

for (const id of IDS) {
  test(`orilla y mapa de ${id}`, async ({ page }) => {
    await page.goto(`/projects/${id}`);
    await comparar(page, '[data-orilla]', `orilla-${id}`);
    await page.locator('[data-mapa]').evaluate((mapa) => {
      mapa.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    await comparar(page, '[data-mapa]', `mapa-${id}`);
  });
}
