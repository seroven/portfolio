import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { ROUTES } from './support/projects';

test.use({ locale: 'es-PE' });

for (const route of ROUTES) {
  test(`${route} carga completa, sin errores ni desborde`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', ({ message }) => problems.push(message));
    page.on('console', (message) => {
      // El propio 404 de la página que no existe.
      if (message.type() === 'error' && !message.location().url.endsWith(route))
        problems.push(message.text());
    });
    page.on('response', (r) => {
      if (r.status() >= 400 && !r.url().endsWith(route))
        problems.push(`${r.status()} ${r.url()}`);
    });
    page.on('requestfailed', (requested) => {
      // Al irse o cambiar de video el navegador corta la descarga: no es fallo.
      if (requested.failure()?.errorText !== 'net::ERR_ABORTED')
        problems.push(`no cargó ${requested.url()}`);
    });
    const answer = await page.goto(route);
    expect(answer!.status()).toBe(route === '/no-existe' ? 404 : 200);
    // Se recorre entera: hay piezas que solo se cargan al verse.
    await page.evaluate(async () => {
      const len = () => document.documentElement.scrollHeight;
      for (let y = 0; y < len(); y += innerHeight) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise((ready) => setTimeout(ready, 60));
      }
    });
    await page.waitForLoadState('networkidle');
    expect(problems).toEqual([]);
    const isExtra = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(isExtra).toBeLessThanOrEqual(0);
  });
}

for (const [language, name] of [
  ['es', 'CV_Sebastian_Rodriguez.pdf'],
  ['en', 'Sebastian_Rodriguez_Resume.pdf'],
] as const) {
  test(`el CV en ${language} se descarga`, async ({ page }) => {
    test.skip(!existsSync(`src/cv/${language}.pdf`), 'Falta el archivo del CV');
    await page.addInitScript(
      (i) => localStorage.setItem('language', i),
      language,
    );
    await page.goto('/');
    const link = page.locator('main a[download]:visible').first();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      link.click(),
    ]);
    expect(download.suggestedFilename()).toBe(name);
    expect(await download.failure()).toBeNull();
  });
}
