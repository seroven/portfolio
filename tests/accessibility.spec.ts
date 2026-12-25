import { existsSync } from 'node:fs';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { IDS, ROUTES } from './support/projects';

test.use({ locale: 'es-PE' });

const withFocus = (page: Page) =>
  page.evaluate(() => {
    const e = document.activeElement;
    return e?.matches('h1, h2, h3') ? (e as HTMLElement).innerText.trim() : '';
  });

for (const route of ROUTES) {
  test(`axe no encuentra errores en ${route}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    // En la landing cada texto se ve solo al llegar a él.
    const anchors =
      route === '/'
        ? ['skills', 'projects', 'epla', 'taskia', 'experience', 'contact']
        : [];
    for (const anchor of ['', ...anchors]) {
      if (anchor) {
        await page.evaluate(
          (id) => document.getElementById(id)!.scrollIntoView(),
          anchor,
        );
        await page.waitForTimeout(300);
      }
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)]),
        anchor,
      ).toEqual([]);
    }
  });
}

test('el primer Tab ofrece saltar al contenido', async ({
  page,
  browserName,
}) => {
  test.skip(browserName === 'webkit', 'Safari no enfoca enlaces con Tab');
  await page.goto('/projects/epla');
  await page.keyboard.press('Tab');
  const link = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Enter');
  await expect.poll(() => withFocus(page)).toBe('EPLA');
  await page.keyboard.press('Tab');
  // Lo siguiente ya es de la ficha, no de la barra.
  expect(
    await page.evaluate(() => !!document.activeElement?.closest('main')),
  ).toBe(true);
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`al navegar, el foco pasa al título (${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/projects');
    await page.waitForLoadState('networkidle');
    await page
      .locator('main')
      .getByRole('link', { name: 'Ver proyecto' })
      .press('Enter');
    await expect(page).toHaveURL('/projects/epla');
    await expect.poll(() => withFocus(page)).toBe('EPLA');
    await page.goBack();
    await expect(page).toHaveURL('/projects');
    await expect.poll(() => withFocus(page)).toBe('Proyectos');

    await page.goto('/#eva');
    await page.waitForLoadState('networkidle');
    await page.locator('#eva .actions a').first().press('Enter');
    await expect(page).toHaveURL('/projects/eva');
    await expect.poll(() => withFocus(page)).toBe('EVA');
    await page.goBack();
    await expect(page).toHaveURL('/#eva');
    await expect
      .poll(() =>
        page.evaluate(() => document.activeElement?.closest('article')?.id),
      )
      .toBe('eva');
  });

  test(`una sección de la landing recibe el foco al llegar (${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page
      .locator('main')
      .getByRole('link', { name: 'Ver proyectos' })
      .press('Enter');
    await expect
      .poll(() =>
        page.evaluate(() => document.activeElement?.closest('article')?.id),
      )
      .toBe('epla');
  });
}

test('el foco no se mueve si el visitante ya está en otra cosa', async ({
  page,
}) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page
    .locator('main')
    .getByRole('link', { name: 'Ver proyectos' })
    .press('Enter');
  await page.keyboard.press('Tab');
  const chosenId = () =>
    page.evaluate(() => document.activeElement?.outerHTML.slice(0, 120));
  const before = await chosenId();
  await page.waitForTimeout(3000);
  expect(await chosenId()).toBe(before);
});

test('los videos se pausan en todo el sitio con un botón', async ({ page }) => {
  await page.goto('/lab/cinema/7');
  const standing = () =>
    page
      .locator('[data-cinema] a:not([hidden]) video')
      .evaluate((v: HTMLVideoElement) => v.paused);
  await expect.poll(standing).toBe(false);
  const button = page.getByRole('button', { name: 'Pausar los videos' });
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(await standing()).toBe(true);
  // Elegir otro proyecto no lo pone a correr.
  await page.locator('[data-row]').nth(1).focus();
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(300);
  expect(await standing()).toBe(true);
  await button.click();
  await expect.poll(standing).toBe(false);
});

test.describe('sin WebGL', () => {
  test.beforeEach(({ page }) =>
    page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        kind: string,
        ...rest: unknown[]
      ) {
        if (kind.startsWith('webgl')) return null;
        return original.call(this, kind as '2d', ...(rest as []));
      } as typeof original;
    }),
  );

  test('cada escena tiene su imagen y se recorre todo el sitio', async ({
    page,
  }) => {
    const backdrop = (selector: string) =>
      page
        .locator(`${selector} canvas`)
        .first()
        .evaluate((e) => getComputedStyle(e).backgroundImage);
    await page.goto('/');
    for (const [section, name] of [
      ['[data-dive]', 'cover'],
      ['#eva', 'panel-blizzard'],
      ['#experience', 'drill'],
    ] as const) {
      await expect.poll(() => backdrop(section)).toContain(name);
    }
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.locator('#taskia a[href="/projects"]').press('Enter');
    await expect.poll(() => backdrop('[data-cinema]')).toContain('cinema');
    await page
      .locator('main')
      .getByRole('link', { name: 'Ver proyecto' })
      .press('Enter');
    // El cine recuerda el último proyecto que se vio.
    await expect(page).toHaveURL('/projects/taskia');
    await expect.poll(() => backdrop('[data-shore]')).toContain('shore-taskia');
    await expect(page.getByRole('heading', { name: 'Por dentro' })).toHaveCount(
      1,
    );
  });
});

test('con WebGL no se descarga ninguna imagen fija', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (r) => requested.push(r.url()));
  await page.goto('/projects/epla');
  await page.waitForLoadState('networkidle');
  expect(requested.filter((url) => /shore-|panel-/.test(url))).toEqual([]);
});

test('ningún proyecto se queda sin imagen fija', () => {
  for (const id of IDS) {
    for (const shape of ['wide', 'tall']) {
      const file = `src/environments/stills/shore-${id}-${shape}.webp`;
      expect(existsSync(file), `Falta ${file}: npm run stills`).toBe(true);
    }
  }
});
