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

for (const locale of ['es-PE', 'en-US']) {
  test.describe(`botones en ${locale}`, () => {
    test.use({ locale });

    test('ninguno corta su texto en celulares angostos', async ({ page }) => {
      await page.goto('/');
      for (const width of [320, 360, 390, 412]) {
        await page.setViewportSize({ width, height: 760 });
        const cut = await page
          .locator('main .button')
          .evaluateAll((all) =>
            all
              .filter((b) => b.scrollWidth > b.clientWidth)
              .map((b) => (b as HTMLElement).innerText),
          );
        expect(cut, `a ${width} px`).toEqual([]);
      }
    });
  });
}
