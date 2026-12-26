/*
 * Hace la imagen quieta de cada escena, para quien no tiene WebGL. Se corre
 * con el sitio servido, cuando cambia el arte o se agrega un proyecto:
 *
 *   npm run build && npm run preview
 *   npm run stills -- http://localhost:4321
 */
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { chromium, type Page } from '@playwright/test';
import sharp from 'sharp';

const SITE = process.argv[2] ?? 'http://localhost:4321';
const FOLDER = 'src/environments/stills';
/**
 * Un píxel del dibujo mide `pixel` píxeles de la página (`core/view.ts`).
 * `scale` hace que ambos calcen en la captura.
 */
const SHAPES = {
  wide: { width: 1280, height: 800, pixel: 2, scale: 1 },
  tall: { width: 400, height: 860, pixel: 1.25, scale: 4 },
};
type ScreenShape = keyof typeof SHAPES;
/** La sala se ve más ancha: en una ventana baja se asoma más mar. */
const CINEMA_WIDTH = 1920;
/** Dónde está la pantalla en la imagen del cine, en partes de su ancho. */
const screens: Partial<
  Record<ScreenShape, { x: number; y: number; width: number }>
> = {};

const browser = await chromium.launch();
await mkdir(FOLDER, { recursive: true });

async function save(page: Page, name: string, shape: ScreenShape) {
  const { width, height } = page.viewportSize()!;
  const pixel = Math.max(SHAPES[shape].pixel, width / 640);
  // Con menos movimiento la escena se dibuja quieta y ya armada.
  await page.waitForTimeout(1500);
  await page.addStyleTag({
    content: `body * { visibility: hidden !important }
      canvas { visibility: visible !important; opacity: 1 !important }`,
  });
  await page.waitForTimeout(300);
  // La orilla no llega al borde de la ventana.
  const below = await page.evaluate(() =>
    Math.max(
      ...[...document.querySelectorAll('canvas')].map((canvas) => {
        const { top, bottom } = canvas.parentElement!.getBoundingClientRect();
        return top < innerHeight / 2 ? bottom : 0;
      }),
    ),
  );
  const tall = Math.min(height, Math.floor(below / pixel) * pixel);
  const clip = { x: 0, y: 0, width, height: tall };
  await sharp(await page.screenshot({ clip }))
    .resize({ width: Math.round(width / pixel), kernel: 'nearest' })
    .webp({ lossless: true, effort: 6 })
    .toFile(`${FOLDER}/${name}-${shape}.webp`);
}

async function expand(
  shape: ScreenShape,
  route: string,
  width = SHAPES[shape].width,
) {
  const { height, scale } = SHAPES[shape];
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: scale,
    reducedMotion: 'reduce',
  });
  await page.goto(SITE + route);
  return page;
}

for (const shape of Object.keys(SHAPES) as ScreenShape[]) {
  const start = await expand(shape, '/');
  const panels = await start
    .locator('[data-panel]')
    .evaluateAll((panelNodes) =>
      (panelNodes as HTMLElement[]).map(
        ({ id, dataset }) => [id, dataset.environment!] as const,
      ),
    );
  await save(start, 'cover', shape);
  await start.close();

  const environments = new Map(
    panels.map(([id, environment]) => [environment, id]),
  );
  const sections = [
    ...[...environments].map(([environment, id]) => [
      `panel-${environment}`,
      id,
    ]),
    ['drill', 'experience'],
  ] as [string, string][];
  await Promise.all(
    sections.map(async ([name, id]) => {
      const page = await expand(shape, '/');
      await page.evaluate((anchor) => {
        const { top } = document
          .getElementById(anchor)!
          .getBoundingClientRect();
        scrollTo({ top: top + scrollY + 2, behavior: 'instant' });
      }, id);
      await save(page, name, shape);
      await page.close();
    }),
  );

  const cinema = await expand(
    shape,
    '/projects',
    shape === 'wide' ? CINEMA_WIDTH : undefined,
  );
  const projects = await cinema
    .locator('[data-row]')
    .evaluateAll((rows) =>
      (rows as HTMLElement[]).map((row) => row.dataset.row!),
    );
  await save(cinema, 'cinema', shape);
  screens[shape] = await cinema.locator('[data-screen]').evaluate((e) => {
    const { left, top, width } = e.getBoundingClientRect();
    const part = (n: number) => Number((n / innerWidth).toFixed(4));
    return { x: part(left), y: part(top), width: part(width) };
  });
  await cinema.close();
  await Promise.all(
    projects.map(async (id) => {
      const page = await expand(shape, `/projects/${id}`);
      // La orilla va al pie de la cabecera, que puede medir más que la ventana.
      await page.locator('[data-shore]').evaluate((shore) => {
        shore.parentElement!.style.cssText =
          'box-sizing: border-box; min-height: 0; max-height: 100vh; overflow: hidden';
      });
      await save(page, `shore-${id}`, shape);
      await page.close();
    }),
  );
}
await writeFile(
  `${FOLDER}/cinema.json`,
  `${JSON.stringify(screens, null, 2)}\n`,
);
await browser.close();
console.log((await readdir(FOLDER)).length, 'imágenes');
