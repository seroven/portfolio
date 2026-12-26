import { expect, test } from '@playwright/test';

const NAMES = ['EPLA', 'FBS', 'EVA', 'SEIMA', 'Taskia', 'Seroven', 'Profy'];

test('el listado y las fichas salen del contenido', async ({ page }) => {
  await page.goto('/lab/content');
  await expect(page.locator('li h2')).toHaveText(NAMES);
  await expect(page.locator('[data-kind="main"]')).toHaveCount(5);

  // "Siguiente proyecto" los recorre todos y vuelve al primero.
  await page.getByRole('link', { name: 'EPLA' }).click();
  for (const name of [...NAMES, 'EPLA']) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await page.getByRole('link', { name: 'Siguiente proyecto' }).click();
  }
});

test('lo opcional se oculta y lo pendiente se ve', async ({ page }) => {
  await page.goto('/lab/content/profy');
  await expect(page.locator('[data-section="stats"]')).toHaveCount(0);
  await page.goto('/lab/content/seroven');
  await expect(page.locator('mark:visible').first()).toContainText(
    /Pendiente|Pending/,
  );
  await page.goto('/lab/content/epla');
  await expect(page.locator('[data-section="stats"]')).toBeVisible();
});
