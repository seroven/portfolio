import { expect, test } from '@playwright/test';

const ES = 'Desarrollador full-stack: web, móvil e IA.';
const EN = 'Full-stack developer: web, mobile and AI.';

const cases = [
  { browser: 'es-PE', stored: null, wait: 'es' },
  { browser: 'en-US', stored: null, wait: 'en' },
  { browser: 'fr-FR', stored: null, wait: 'en' },
  { browser: 'es-PE', stored: 'en', wait: 'en' },
  { browser: 'en-US', stored: 'es', wait: 'es' },
];

for (const { browser, stored, wait } of cases) {
  test.describe(`navegador ${browser}, elegido ${stored}`, () => {
    test.use({ locale: browser });

    test(`se ve en ${wait} desde el inicio`, async ({ page }) => {
      await page.addInitScript((value) => {
        if (value) localStorage.setItem('language', value);
        // Guarda el idioma que había al aparecer el contenido.
        new MutationObserver((_, observer) => {
          if (!document.body) return;
          sessionStorage.setItem('on-appear', document.documentElement.lang);
          observer.disconnect();
        }).observe(document, { childList: true, subtree: true });
      }, stored);

      await page.goto('/');

      expect(
        await page.evaluate(() => sessionStorage.getItem('on-appear')),
      ).toBe(wait);
      await expect(page.locator('html')).toHaveAttribute('lang', wait);
      // El texto sale cuando se abren las nubes de la portada.
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.getByText(ES)).toBeVisible({
        visible: wait === 'es',
      });
      await expect(page.getByText(EN)).toBeVisible({
        visible: wait === 'en',
      });
      expect(new URL(page.url()).pathname).toBe('/');
    });
  });
}

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false, locale: 'en-US' });

  test('se ve solo el español', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(ES)).toBeVisible();
    await expect(page.getByText(EN)).toBeHidden();
  });
});
