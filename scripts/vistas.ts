/*
 * Hace la imagen de 1200 × 630 que se ve al compartir cada página, con su
 * propia escena, y el ícono para iPhone. Con el sitio servido:
 *
 *   npm run vistas -- http://localhost:4321
 */
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const SITIO = process.argv[2] ?? 'http://localhost:4321';
const CARPETA = 'src/buscadores/vistas';
await mkdir(CARPETA, { recursive: true });

const navegador = await chromium.launch();
const contexto = await navegador.newContext({
  viewport: { width: 1200, height: 630 },
  reducedMotion: 'reduce',
  locale: 'es-PE',
});

async function hacer(ruta: string, archivo: string) {
  const page = await contexto.newPage();
  await page.goto(SITIO + ruta);
  // La orilla llena la imagen.
  await page.addStyleTag({
    content: '[data-ficha] > header { min-height: 100svh !important }',
  });
  // Con menos movimiento la escena se dibuja quieta y ya armada.
  await page.waitForTimeout(2000);
  // Antes de ocultar: `innerText` deja fuera el otro idioma.
  const { nombre, color } = await page
    .locator('main h1')
    .first()
    .evaluate((e: HTMLElement) => ({
      nombre: e.innerText.replace(/\s+/g, ' ').trim(),
      color: getComputedStyle(e).color,
    }));
  await page.addStyleTag({
    content: `body * { visibility: hidden !important }
      canvas { visibility: visible !important }
      .vista, .vista * { visibility: visible !important }
      .vista { position: fixed; inset: 0; z-index: 99; padding: 160px 72px 0;
        font-family: var(--fuente-titulo); line-height: .82 }
      .vista b { display: block; font-weight: 400; font-size: 180px }
      .vista i { display: block; margin-top: 26px; font-style: normal;
        font-size: 50px }
      .vista.portada { text-align: center; padding-top: 44px }
      .vista.largo b { font-size: 116px }
      .vista.portada b { font-size: 100px; white-space: nowrap }`,
  });
  const portada = ruta === '/';
  await page.evaluate(
    ({ portada, nombre: texto, color }) => {
      const vista = document.createElement('div');
      vista.className = portada ? 'vista portada' : 'vista';
      vista.style.color = color;
      vista.classList.toggle('largo', texto.length > 7);
      const nombre = document.createElement('b');
      nombre.textContent = texto;
      const linea = document.createElement('i');
      linea.textContent = portada
        ? 'Desarrollador full-stack'
        : 'Sebastián Rodríguez';
      vista.append(nombre, linea);
      document.body.append(vista);
    },
    { portada, nombre, color: ruta === '/projects' ? 'var(--papel)' : color },
  );
  await sharp(await page.screenshot())
    .png({ palette: true, effort: 10 })
    .toFile(`${CARPETA}/${archivo}.png`);
  await page.close();
}

const indice = await contexto.newPage();
await indice.goto(`${SITIO}/projects`);
const proyectos = await indice
  .locator('[data-fila]')
  .evaluateAll((filas) =>
    (filas as HTMLElement[]).map((fila) => fila.dataset.fila!),
  );
await indice.close();
await Promise.all([
  hacer('/', 'inicio'),
  hacer('/projects', 'proyectos'),
  ...proyectos.map((id) => hacer(`/projects/${id}`, id)),
]);
await navegador.close();

// El ícono: 19 píxeles de dibujo, a 9 cada uno, sobre el fondo de la placa.
await sharp(await readFile('public/favicon.svg'), { density: 72 * 9 })
  .resize(171, 171, { kernel: 'nearest' })
  .extend({ top: 4, bottom: 5, left: 4, right: 5, background: '#0f1c2e' })
  .flatten({ background: '#0f1c2e' })
  .png({ palette: true })
  .toFile('public/apple-touch-icon.png');
