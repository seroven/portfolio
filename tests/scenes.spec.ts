import { expect, test, type Page } from '@playwright/test';
import { IDS, PROJECTS } from './support/projects';

/*
 * Compara el dibujo de cada escena con su captura en `tests/snapshots`. Con
 * menos movimiento el reloj está detenido, así que siempre sale igual. Si el
 * arte cambia a propósito: `npm run snapshots`, y se revisan antes de subirlas.
 */
test.use({ locale: 'es-PE' });

/** Solo se compara el lienzo: los textos cambian seguido y tienen pruebas. */
async function compare(page: Page, zone: string, name: string) {
  await isDrawn(page, zone);
  await page.addStyleTag({
    content: `body * { visibility: hidden !important }
      canvas { visibility: visible !important; opacity: 1 !important }`,
  });
  await expect(page).toHaveScreenshot(`${name}.png`, {
    maxDiffPixelRatio: 0.002,
  });
}

/** Lleva una sección al borde de arriba, o la pasa tantos altos de pantalla. */
const goToPage = (page: Page, id: string, pass = 0) =>
  page.evaluate(
    ([id, pass]) => {
      const { top } = document.getElementById(id)!.getBoundingClientRect();
      const y = scrollY + top + pass * innerHeight + 1;
      scrollTo({ top: y, behavior: 'instant' });
    },
    [id, pass] as const,
  );

/**
 * Centra el mapa y lo fija a la pantalla, en un píxel entero. Si siguiera en la
 * página, su lugar dependería de cuánto texto tenga encima y la captura saldría
 * corrida un píxel al cambiar un texto.
 */
const centerMap = (page: Page) =>
  page.locator('[data-map]').evaluate((e) => {
    const map = e as HTMLElement;
    map.scrollIntoView({ block: 'center', behavior: 'instant' });
    const { left, width, height } = map.getBoundingClientRect();
    const middle = ((innerHeight - height) / 2) * devicePixelRatio;
    const top = Math.round(middle) / devicePixelRatio;
    // El hueco se queda: sin él, la página se correría.
    map.parentElement!.style.minHeight = `${map.parentElement!.offsetHeight}px`;
    map.style.cssText += `; position: fixed; margin: 0; top: ${top}px; left: ${left}px; width: ${width}px; height: ${height}px`;
  });

/**
 * La orilla se apoya en el borde de abajo de la cabecera, que crece con el texto
 * y con los controles de los videos. Aquí mide siempre lo mismo.
 */
const fixShore = (page: Page) =>
  page.locator('[data-shore]').evaluate((e) => {
    const header = e.parentElement!;
    header.style.cssText =
      'box-sizing: border-box; min-height: 0; height: 86vh; overflow: hidden';
  });

/** Espera a que el lienzo tenga un dibujo: vacío es de un solo color. */
const isDrawn = (page: Page, zone: string) =>
  expect
    .poll(() =>
      page
        .locator(`${zone} canvas`)
        .first()
        .evaluate((e) => {
          const canvas = e as HTMLCanvasElement;
          const { width, height } = canvas;
          if (!width || !height) return 0;
          const { data } = canvas
            .getContext('2d')!
            .getImageData(0, 0, width, height);
          return new Set(new Uint32Array(data.buffer)).size;
        }),
    )
    .toBeGreaterThan(8);

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }));

for (const stop of [0, 1, 3, 5]) {
  test(`portada, parada ${stop}`, async ({ page }) => {
    await page.goto('/');
    await page.evaluate(
      (n) => scrollTo({ top: n * 0.8 * innerHeight, behavior: 'instant' }),
      stop,
    );
    await compare(page, '[data-dive]', `cover-${stop}`);
  });
}

for (const stop of [0, 1, 3]) {
  test(`perforación, parada ${stop}`, async ({ page }) => {
    await page.goto('/');
    await goToPage(page, 'experience', stop * 0.9);
    await compare(page, '#experience', `drill-${stop}`);
  });
}

// Una lámina por ambiente: las demás repiten el dibujo.
const panels = new Map(
  PROJECTS.filter(({ data }) => data.kind === 'main').map(({ id, data }) => [
    data.environment,
    id,
  ]),
);
for (const [environment, id] of panels) {
  test(`lámina de ${environment}`, async ({ page }) => {
    await page.goto('/');
    await goToPage(page, id);
    await compare(page, `#${id}`, `panel-${environment}`);
  });
}

test('cinema', async ({ page }) => {
  await page.goto('/projects');
  await compare(page, '[data-cinema]', 'cinema');
});

for (const id of IDS) {
  test(`orilla y mapa de ${id}`, async ({ page }) => {
    await page.goto(`/projects/${id}`);
    await fixShore(page);
    await compare(page, '[data-shore]', `shore-${id}`);
    // El mapa se mide en la página tal como es.
    await page.reload();
    await centerMap(page);
    await compare(page, '[data-map]', `map-${id}`);
  });
}
