import { expect, test } from '@playwright/test';

const ES = 'Desarrollador full-stack: web, móvil e IA.';
const EN = 'Full-stack developer: web, mobile and AI.';

const casos = [
  { navegador: 'es-PE', elegido: null, espera: 'es' },
  { navegador: 'en-US', elegido: null, espera: 'en' },
  { navegador: 'fr-FR', elegido: null, espera: 'en' },
  { navegador: 'es-PE', elegido: 'en', espera: 'en' },
  { navegador: 'en-US', elegido: 'es', espera: 'es' },
];

for (const { navegador, elegido, espera } of casos) {
  test.describe(`navegador ${navegador}, elegido ${elegido}`, () => {
    test.use({ locale: navegador });

    test(`se ve en ${espera} desde el inicio`, async ({ page }) => {
      await page.addInitScript((valor) => {
        if (valor) localStorage.setItem('idioma', valor);
        // Guarda el idioma que había al aparecer el contenido.
        new MutationObserver((_, observador) => {
          if (!document.body) return;
          sessionStorage.setItem('al-aparecer', document.documentElement.lang);
          observador.disconnect();
        }).observe(document, { childList: true, subtree: true });
      }, elegido);

      await page.goto('/');

      expect(
        await page.evaluate(() => sessionStorage.getItem('al-aparecer')),
      ).toBe(espera);
      await expect(page.locator('html')).toHaveAttribute('lang', espera);
      // El texto sale cuando se abren las nubes de la portada.
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.getByText(ES)).toBeVisible({
        visible: espera === 'es',
      });
      await expect(page.getByText(EN)).toBeVisible({
        visible: espera === 'en',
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
