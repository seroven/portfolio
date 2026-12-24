import { expect, test } from '@playwright/test';

const NOMBRES = ['EPLA', 'ERP', 'EVA', 'SEIMA', 'Taskia', 'Vocalis', 'Profy'];

test('el listado y las fichas salen del contenido', async ({ page }) => {
  await page.goto('/lab/content');
  await expect(page.locator('li h2')).toHaveText(NOMBRES);
  await expect(page.locator('[data-tipo="principal"]')).toHaveCount(5);

  // "Siguiente proyecto" los recorre todos y vuelve al primero.
  await page.getByRole('link', { name: 'EPLA' }).click();
  for (const nombre of [...NOMBRES, 'EPLA']) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(nombre);
    await page.getByRole('link', { name: 'Siguiente proyecto' }).click();
  }
});

test('lo opcional se oculta y lo pendiente se ve', async ({ page }) => {
  await page.goto('/lab/content/vocalis');
  await expect(page.locator('[data-seccion="numeros"]')).toHaveCount(0);
  await expect(page.locator('mark:visible').first()).toContainText(
    /Pendiente|Pending/,
  );
  await page.goto('/lab/content/epla');
  await expect(page.locator('[data-seccion="numeros"]')).toBeVisible();
});
