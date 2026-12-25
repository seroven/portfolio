/*
 * Hace la imagen quieta de cada escena, para quien no tiene WebGL. Se corre
 * con el sitio servido, cuando cambia el arte o se agrega un proyecto:
 *
 *   npm run build && npm run preview
 *   npm run fijas -- http://localhost:4321
 */
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { chromium, type Page } from '@playwright/test';
import sharp from 'sharp';

const SITIO = process.argv[2] ?? 'http://localhost:4321';
const CARPETA = 'src/ambientes/fijas';
/**
 * Un píxel del dibujo mide `pixel` píxeles de la página (`nucleo/vista.ts`).
 * `escala` hace que ambos calcen en la captura.
 */
const FORMAS = {
  ancha: { width: 1280, height: 800, pixel: 2, escala: 1 },
  alta: { width: 400, height: 860, pixel: 1.25, escala: 4 },
};
type Forma = keyof typeof FORMAS;
/** La sala se ve más ancha: en una ventana baja se asoma más mar. */
const ANCHO_CINE = 1920;
/** Dónde está la pantalla en la imagen del cine, en partes de su ancho. */
const pantallas: Partial<
  Record<Forma, { x: number; y: number; ancho: number }>
> = {};

const navegador = await chromium.launch();
await mkdir(CARPETA, { recursive: true });

async function guardar(page: Page, nombre: string, forma: Forma) {
  const { width, height } = page.viewportSize()!;
  const pixel = Math.max(FORMAS[forma].pixel, width / 640);
  // Con menos movimiento la escena se dibuja quieta y ya armada.
  await page.waitForTimeout(1500);
  await page.addStyleTag({
    content: `body * { visibility: hidden !important }
      canvas { visibility: visible !important; opacity: 1 !important }`,
  });
  await page.waitForTimeout(300);
  // La orilla no llega al borde de la ventana.
  const abajo = await page.evaluate(() =>
    Math.max(
      ...[...document.querySelectorAll('canvas')].map((lienzo) => {
        const { top, bottom } = lienzo.parentElement!.getBoundingClientRect();
        return top < innerHeight / 2 ? bottom : 0;
      }),
    ),
  );
  const alto = Math.min(height, Math.floor(abajo / pixel) * pixel);
  const clip = { x: 0, y: 0, width, height: alto };
  await sharp(await page.screenshot({ clip }))
    .resize({ width: Math.round(width / pixel), kernel: 'nearest' })
    .webp({ lossless: true, effort: 6 })
    .toFile(`${CARPETA}/${nombre}-${forma}.webp`);
}

async function abrir(forma: Forma, ruta: string, width = FORMAS[forma].width) {
  const { height, escala } = FORMAS[forma];
  const page = await navegador.newPage({
    viewport: { width, height },
    deviceScaleFactor: escala,
    reducedMotion: 'reduce',
  });
  await page.goto(SITIO + ruta);
  return page;
}

for (const forma of Object.keys(FORMAS) as Forma[]) {
  const inicio = await abrir(forma, '/');
  const laminas = await inicio
    .locator('[data-lamina]')
    .evaluateAll((todas) =>
      (todas as HTMLElement[]).map(
        ({ id, dataset }) => [id, dataset.ambiente!] as const,
      ),
    );
  await guardar(inicio, 'portada', forma);
  await inicio.close();

  const ambientes = new Map(laminas.map(([id, ambiente]) => [ambiente, id]));
  const secciones = [
    ...[...ambientes].map(([ambiente, id]) => [`lamina-${ambiente}`, id]),
    ['perforacion', 'experience'],
  ] as [string, string][];
  await Promise.all(
    secciones.map(async ([nombre, id]) => {
      const page = await abrir(forma, '/');
      await page.evaluate((ancla) => {
        const { top } = document.getElementById(ancla)!.getBoundingClientRect();
        scrollTo({ top: top + scrollY + 2, behavior: 'instant' });
      }, id);
      await guardar(page, nombre, forma);
      await page.close();
    }),
  );

  const cine = await abrir(
    forma,
    '/projects',
    forma === 'ancha' ? ANCHO_CINE : undefined,
  );
  const proyectos = await cine
    .locator('[data-fila]')
    .evaluateAll((filas) =>
      (filas as HTMLElement[]).map((fila) => fila.dataset.fila!),
    );
  await guardar(cine, 'cine', forma);
  pantallas[forma] = await cine.locator('[data-pantalla]').evaluate((e) => {
    const { left, top, width } = e.getBoundingClientRect();
    const parte = (n: number) => Number((n / innerWidth).toFixed(4));
    return { x: parte(left), y: parte(top), ancho: parte(width) };
  });
  await cine.close();
  await Promise.all(
    proyectos.map(async (id) => {
      const page = await abrir(forma, `/projects/${id}`);
      await guardar(page, `orilla-${id}`, forma);
      await page.close();
    }),
  );
}
await writeFile(
  `${CARPETA}/cine.json`,
  `${JSON.stringify(pantallas, null, 2)}\n`,
);
await navegador.close();
console.log((await readdir(CARPETA)).length, 'imágenes');
