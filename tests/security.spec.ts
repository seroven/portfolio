import { expect, test } from '@playwright/test';
import { IDS } from './support/projects';

declare global {
  interface Window {
    blocked: string[];
  }
}

test.beforeEach(({ page }) =>
  page.addInitScript(() => {
    window.blocked = [];
    document.addEventListener('securitypolicyviolation', (ev) =>
      window.blocked.push(`${ev.violatedDirective} ${ev.blockedURI}`),
    );
  }),
);

for (const route of ['/', '/projects', '/404', `/projects/${IDS[0]}`]) {
  test(`la seguridad no bloquea nada en ${route}`, async ({ page }) => {
    const response = await page.goto(route);
    const { 'content-security-policy': policy } = response!.headers();
    expect(policy).toMatch(/script-src 'self' [^;]*'sha256-/);
    if (route !== '/404') {
      await expect(page.locator('canvas:visible').first()).toBeVisible();
    }
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => window.blocked)).toEqual([]);
  });
}

test('un script ajeno no corre', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'document.title = "ajeno"';
    document.head.append(script);
  });
  await expect
    .poll(() => page.evaluate(() => window.blocked))
    .toEqual(['script-src-elem inline']);
  await expect(page).not.toHaveTitle('ajeno');
});
