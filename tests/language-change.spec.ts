import { globSync, readdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'es-PE' });

const button = (page: Page) => page.locator('[data-change-language]');
const reloads = (page: Page) =>
  page.evaluate(() => performance.getEntriesByType('navigation').length);

test('la bandera cambia todo sin recargar y se recuerda', async ({ page }) => {
  await page.goto('/lab/languages');
  await expect(button(page)).toHaveAccessibleName('Cambiar a inglés');
  await expect(page).toHaveTitle('Laboratorio de idiomas');
  await page.evaluate(() => Object.assign(window, { follows: true }));

  await button(page).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(button(page)).toHaveAccessibleName('Switch to Spanish');
  await expect(page).toHaveTitle('Language lab');
  await expect(page.getByRole('img', { name: 'A square' })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    /Languages/,
    { useInnerText: true },
  );
  expect(await page.evaluate(() => 'follows' in window)).toBe(true);
  expect(await reloads(page)).toBe(1);
  expect(new URL(page.url()).pathname).toBe('/lab/languages');

  await page.reload();
  await expect(page).toHaveTitle('Language lab');
  await button(page).click();
  await expect(page).toHaveTitle('Laboratorio de idiomas');
});

test('se ve una sola bandera, la del idioma activo', async ({ page }) => {
  await page.goto('/lab/languages');
  const width = (language: string) =>
    page
      .locator(`.flag.${language}`)
      .evaluate((b) => b.getBoundingClientRect().width);
  await expect.poll(() => width('en')).toBe(0);
  expect(await width('es')).toBeGreaterThan(20);
  await button(page).click();
  await expect.poll(() => width('es')).toBe(0);
  expect(await width('en')).toBeGreaterThan(20);
});

test('lo que se está leyendo no se mueve', async ({ page }) => {
  await page.goto('/lab/languages');
  // Con página de sobra debajo: al final no hay a dónde bajar.
  const title = page.locator('section h2').nth(4);
  await title.evaluate((t) => t.scrollIntoView({ block: 'start' }));
  const above = () => title.evaluate((t) => t.getBoundingClientRect().top);
  const height = () =>
    page.evaluate(() => document.documentElement.scrollHeight);
  const [before, heightBefore] = [await above(), await height()];

  for (let i = 0; i < 2; i++) {
    await button(page).click();
    // Deja pasar cuadros: el navegador también corrige la posición por su cuenta.
    await page.waitForTimeout(150);
    expect(Math.abs((await above()) - before)).toBeLessThanOrEqual(1);
    if (!i) expect(heightBefore - (await height())).toBeGreaterThan(100);
  }
});

test('el idioma y el título siguen al navegar', async ({ page }) => {
  await page.goto('/lab/languages');
  await button(page).click();
  await page.locator('main a').click();
  await expect(page).toHaveURL(/lab\/content/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.goBack();
  await expect(page).toHaveTitle('Language lab');
  await button(page).click();
  await expect(page).toHaveTitle('Laboratorio de idiomas');
});

test('el globo sale con el teclado y no con el toque', async ({ page }) => {
  await page.goto('/lab/languages');
  const balloon = page.locator('.balloon');
  await expect(balloon).toHaveCSS('opacity', '0');
  await page.keyboard.press('Tab');
  await expect(button(page)).toBeFocused();
  await expect(balloon).toHaveCSS('opacity', '1');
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
  await button(page).click();
  await expect(page).toHaveTitle('Language lab');
});

const projects = readdirSync('src/content/projects');
/** Las páginas del sitio, sin las de prueba. */
const pages = globSync('src/pages/**/*.astro')
  .map((route) => route.replaceAll('\\', '/').replace('src/pages', ''))
  .filter((route) => !route.startsWith('/lab/'))
  .map((route) => route.replace(/(\/index)?\.astro$/, '') || '/')
  .flatMap((route) =>
    route.includes('[id]')
      ? projects.map((id) => route.replace('[id]', id))
      : [route],
  );

for (const currentPage of pages) {
  test(`${currentPage} no deja textos sin traducir`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('language', 'en'));
    await page.goto(currentPage);
    const strays = await page.evaluate(() => {
      const texts: string[] = [];
      const treeNodes = document.createTreeWalker(document.body, 4);
      while (treeNodes.nextNode()) {
        const { parentElement: parent, textContent } = treeNodes.currentNode;
        const text = textContent?.trim() ?? '';
        // Los nombres propios llevan translate="no".
        if (!/\p{L}/u.test(text) || parent!.closest('script, style')) continue;
        if (!parent!.closest('[data-language], [translate="no"]')) {
          texts.push(text);
        }
      }
      for (const name of ['alt', 'aria-label', 'title']) {
        for (const e of document.querySelectorAll(`[${name}]`)) {
          const value = e.getAttribute(name);
          if (value && e.getAttribute('data-translate') !== name) {
            texts.push(`${name}: ${value}`);
          }
        }
      }
      return texts;
    });
    expect(strays).toEqual([]);
  });
}
