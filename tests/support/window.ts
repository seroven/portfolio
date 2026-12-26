import type { Page } from '@playwright/test';

/**
 * Cambia el tamaño y espera a que la página se entere: hasta entonces, lo que
 * se baje se pierde, porque al girar el sitio vuelve a donde estaba.
 */
export async function resize(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      ),
  );
}
