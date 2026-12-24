import { globSync, readdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'es-PE' });

const boton = (page: Page) => page.locator('[data-cambiar-idioma]');
const recargas = (page: Page) =>
  page.evaluate(() => performance.getEntriesByType('navigation').length);

test('la bandera cambia todo sin recargar y se recuerda', async ({ page }) => {
  await page.goto('/lab/languages');
  await expect(boton(page)).toHaveAccessibleName('Cambiar a inglés');
  await expect(page).toHaveTitle('Laboratorio de idiomas');
  await page.evaluate(() => Object.assign(window, { sigue: true }));

  await boton(page).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(boton(page)).toHaveAccessibleName('Switch to Spanish');
  await expect(page).toHaveTitle('Language lab');
  await expect(page.getByRole('img', { name: 'A square' })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    /Languages/,
    { useInnerText: true },
  );
  expect(await page.evaluate(() => 'sigue' in window)).toBe(true);
  expect(await recargas(page)).toBe(1);
  expect(new URL(page.url()).pathname).toBe('/lab/languages');

  await page.reload();
  await expect(page).toHaveTitle('Language lab');
  await boton(page).click();
  await expect(page).toHaveTitle('Laboratorio de idiomas');
});

test('se ve una sola bandera, la del idioma activo', async ({ page }) => {
  await page.goto('/lab/languages');
  const ancho = (idioma: string) =>
    page
      .locator(`.bandera.${idioma}`)
      .evaluate((b) => b.getBoundingClientRect().width);
  await expect.poll(() => ancho('en')).toBe(0);
  expect(await ancho('es')).toBeGreaterThan(20);
  await boton(page).click();
  await expect.poll(() => ancho('es')).toBe(0);
  expect(await ancho('en')).toBeGreaterThan(20);
});

test('lo que se está leyendo no se mueve', async ({ page }) => {
  await page.goto('/lab/languages');
  // Con página de sobra debajo: al final no hay a dónde bajar.
  const titulo = page.locator('section h2').nth(4);
  await titulo.evaluate((t) => t.scrollIntoView({ block: 'start' }));
  const arriba = () => titulo.evaluate((t) => t.getBoundingClientRect().top);
  const alto = () => page.evaluate(() => document.documentElement.scrollHeight);
  const [antes, altoAntes] = [await arriba(), await alto()];

  for (let i = 0; i < 2; i++) {
    await boton(page).click();
    // Deja pasar cuadros: el navegador también corrige la posición por su cuenta.
    await page.waitForTimeout(150);
    expect(Math.abs((await arriba()) - antes)).toBeLessThanOrEqual(1);
    if (!i) expect(altoAntes - (await alto())).toBeGreaterThan(100);
  }
});

test('el idioma y el título siguen al navegar', async ({ page }) => {
  await page.goto('/lab/languages');
  await boton(page).click();
  await page.locator('main a').click();
  await expect(page).toHaveURL(/lab\/content/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.goBack();
  await expect(page).toHaveTitle('Language lab');
  await boton(page).click();
  await expect(page).toHaveTitle('Laboratorio de idiomas');
});

test('el globo sale con el teclado y no con el toque', async ({ page }) => {
  await page.goto('/lab/languages');
  const globo = page.locator('.globo');
  await expect(globo).toHaveCSS('opacity', '0');
  await page.keyboard.press('Tab');
  await expect(boton(page)).toBeFocused();
  await expect(globo).toHaveCSS('opacity', '1');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('con el almacenamiento bloqueado también cambia', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('bloqueado');
      },
    });
  });
  await page.goto('/lab/languages');
  await boton(page).click();
  await expect(page).toHaveTitle('Language lab');
});

const proyectos = readdirSync('src/content/proyectos');
/** Las páginas del sitio, sin las de prueba. */
const paginas = globSync('src/pages/**/*.astro')
  .map((ruta) => ruta.replaceAll('\\', '/').replace('src/pages', ''))
  .filter((ruta) => !ruta.startsWith('/lab/'))
  .map((ruta) => ruta.replace(/(\/index)?\.astro$/, '') || '/')
  .flatMap((ruta) =>
    ruta.includes('[id]')
      ? proyectos.map((id) => ruta.replace('[id]', id))
      : [ruta],
  );

for (const pagina of paginas) {
  test(`${pagina} no deja textos sin traducir`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('idioma', 'en'));
    await page.goto(pagina);
    const sueltos = await page.evaluate(() => {
      const textos: string[] = [];
      const nodos = document.createTreeWalker(document.body, 4);
      while (nodos.nextNode()) {
        const { parentElement: padre, textContent } = nodos.currentNode;
        const texto = textContent?.trim() ?? '';
        // Los nombres propios llevan translate="no".
        if (!/\p{L}/u.test(texto) || padre!.closest('script, style')) continue;
        if (!padre!.closest('[data-idioma], [translate="no"]')) {
          textos.push(texto);
        }
      }
      for (const nombre of ['alt', 'aria-label', 'title']) {
        for (const e of document.querySelectorAll(`[${nombre}]`)) {
          const valor = e.getAttribute(nombre);
          if (valor && e.getAttribute('data-traducir') !== nombre) {
            textos.push(`${nombre}: ${valor}`);
          }
        }
      }
      return textos;
    });
    expect(sueltos).toEqual([]);
  });
}
