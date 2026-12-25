import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { RUTAS } from './apoyo/proyectos';

test.use({ locale: 'es-PE' });

for (const ruta of RUTAS) {
  test(`${ruta} carga completa, sin errores ni desborde`, async ({ page }) => {
    const problemas: string[] = [];
    page.on('pageerror', ({ message }) => problemas.push(message));
    page.on('console', (mensaje) => {
      // El propio 404 de la página que no existe.
      if (mensaje.type() === 'error' && !mensaje.location().url.endsWith(ruta))
        problemas.push(mensaje.text());
    });
    page.on('response', (r) => {
      if (r.status() >= 400 && !r.url().endsWith(ruta))
        problemas.push(`${r.status()} ${r.url()}`);
    });
    page.on('requestfailed', (pedido) => {
      // Al irse o cambiar de video el navegador corta la descarga: no es fallo.
      if (pedido.failure()?.errorText !== 'net::ERR_ABORTED')
        problemas.push(`no cargó ${pedido.url()}`);
    });
    const respuesta = await page.goto(ruta);
    expect(respuesta!.status()).toBe(ruta === '/no-existe' ? 404 : 200);
    // Se recorre entera: hay piezas que solo se cargan al verse.
    await page.evaluate(async () => {
      const largo = () => document.documentElement.scrollHeight;
      for (let y = 0; y < largo(); y += innerHeight) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise((listo) => setTimeout(listo, 60));
      }
    });
    await page.waitForLoadState('networkidle');
    expect(problemas).toEqual([]);
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(sobra).toBeLessThanOrEqual(0);
  });
}

for (const [idioma, nombre] of [
  ['es', 'CV_Sebastian_Rodriguez.pdf'],
  ['en', 'Sebastian_Rodriguez_Resume.pdf'],
] as const) {
  test(`el CV en ${idioma} se descarga`, async ({ page }) => {
    test.skip(!existsSync(`src/cv/${idioma}.pdf`), 'Falta el archivo del CV');
    await page.addInitScript((i) => localStorage.setItem('idioma', i), idioma);
    await page.goto('/');
    const enlace = page.locator('main a[download]:visible').first();
    const [descarga] = await Promise.all([
      page.waitForEvent('download'),
      enlace.click(),
    ]);
    expect(descarga.suggestedFilename()).toBe(nombre);
    expect(await descarga.failure()).toBeNull();
  });
}
