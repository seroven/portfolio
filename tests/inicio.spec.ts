import { expect, test } from '@playwright/test';

test('la portada carga sin errores', async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (error) => errores.push(error.message));

  const respuesta = await page.goto('/');

  expect(respuesta?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Sebastián Rodríguez',
  );
  expect(errores).toEqual([]);
});
