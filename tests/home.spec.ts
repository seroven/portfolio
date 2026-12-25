import { expect, test } from '@playwright/test';

test('la portada carga sin errores', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  const answer = await page.goto('/');

  expect(answer?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Sebastián Rodríguez',
  );
  expect(errors).toEqual([]);
});
