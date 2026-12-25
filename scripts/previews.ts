/*
 * Hace la imagen de 1200 × 630 que se ve al compartir cada página, con su
 * propia escena, y el ícono para iPhone. Con el sitio servido:
 *
 *   npm run previews -- http://localhost:4321
 */
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const SITE = process.argv[2] ?? 'http://localhost:4321';
const FOLDER = 'src/seo/previews';
await mkdir(FOLDER, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1200, height: 630 },
  reducedMotion: 'reduce',
  locale: 'es-PE',
});

async function make(route: string, file: string) {
  const page = await context.newPage();
  await page.goto(SITE + route);
  // La orilla llena la imagen.
  await page.addStyleTag({
    content: '[data-sheet] > header { min-height: 100svh !important }',
  });
  // Con menos movimiento la escena se dibuja quieta y ya armada.
  await page.waitForTimeout(2000);
  // Antes de ocultar: `innerText` deja fuera el otro idioma.
  const { name, color } = await page
    .locator('main h1')
    .first()
    .evaluate((e: HTMLElement) => ({
      name: e.innerText.replace(/\s+/g, ' ').trim(),
      color: getComputedStyle(e).color,
    }));
  await page.addStyleTag({
    content: `body * { visibility: hidden !important }
      canvas { visibility: visible !important }
      .view, .view * { visibility: visible !important }
      .view { position: fixed; inset: 0; z-index: 99; padding: 160px 72px 0;
        font-family: var(--font-title); line-height: .82 }
      .view b { display: block; font-weight: 400; font-size: 180px }
      .view i { display: block; margin-top: 26px; font-style: normal;
        font-size: 50px }
      .view.cover { text-align: center; padding-top: 44px }
      .view.long b { font-size: 116px }
      .view.cover b { font-size: 100px; white-space: nowrap }`,
  });
  const cover = route === '/';
  await page.evaluate(
    ({ cover, name: text, color }) => {
      const view = document.createElement('div');
      view.className = cover ? 'view cover' : 'view';
      view.style.color = color;
      view.classList.toggle('long', text.length > 7);
      const name = document.createElement('b');
      name.textContent = text;
      const line = document.createElement('i');
      line.textContent = cover
        ? 'Desarrollador full-stack'
        : 'Sebastián Rodríguez';
      view.append(name, line);
      document.body.append(view);
    },
    { cover, name, color: route === '/projects' ? 'var(--paper)' : color },
  );
  await sharp(await page.screenshot())
    .png({ palette: true, effort: 10 })
    .toFile(`${FOLDER}/${file}.png`);
  await page.close();
}

const index = await context.newPage();
await index.goto(`${SITE}/projects`);
const projects = await index
  .locator('[data-row]')
  .evaluateAll((rows) =>
    (rows as HTMLElement[]).map((row) => row.dataset.row!),
  );
await index.close();
await Promise.all([
  make('/', 'home'),
  make('/projects', 'projects'),
  ...projects.map((id) => make(`/projects/${id}`, id)),
]);
await browser.close();

// El ícono: 19 píxeles de dibujo, a 9 cada uno, sobre el fondo de la placa.
await sharp(await readFile('public/favicon.svg'), { density: 72 * 9 })
  .resize(171, 171, { kernel: 'nearest' })
  .extend({ top: 4, bottom: 5, left: 4, right: 5, background: '#0f1c2e' })
  .flatten({ background: '#0f1c2e' })
  .png({ palette: true })
  .toFile('public/apple-touch-icon.png');
