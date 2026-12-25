import { existsSync } from 'node:fs';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'es-PE' });

const PROYECTOS = [
  'epla',
  'erp',
  'eva',
  'seima',
  'taskia',
  'vocalis',
  'profy',
] as const;
const RUTAS = [
  '/',
  '/projects',
  ...PROYECTOS.map((id) => `/projects/${id}`),
  '/no-existe',
];
const conFoco = (page: Page) =>
  page.evaluate(() => {
    const e = document.activeElement;
    return e?.matches('h1, h2, h3') ? (e as HTMLElement).innerText.trim() : '';
  });

for (const ruta of RUTAS) {
  test(`axe no encuentra errores en ${ruta}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(ruta);
    // En la landing cada texto se ve solo al llegar a él.
    const anclas =
      ruta === '/'
        ? ['skills', 'projects', 'epla', 'taskia', 'experience', 'contact']
        : [];
    for (const ancla of ['', ...anclas]) {
      if (ancla) {
        await page.evaluate(
          (id) => document.getElementById(id)!.scrollIntoView(),
          ancla,
        );
        await page.waitForTimeout(300);
      }
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)]),
        ancla,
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
  const enlace = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(enlace).toBeFocused();
  await expect(enlace).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Enter');
  await expect.poll(() => conFoco(page)).toBe('EPLA');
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
    await expect.poll(() => conFoco(page)).toBe('EPLA');
    await page.goBack();
    await expect(page).toHaveURL('/projects');
    await expect.poll(() => conFoco(page)).toBe('Proyectos');

    await page.goto('/#eva');
    await page.waitForLoadState('networkidle');
    await page.locator('#eva .acciones a').first().press('Enter');
    await expect(page).toHaveURL('/projects/eva');
    await expect.poll(() => conFoco(page)).toBe('EVA');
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
  const elegido = () =>
    page.evaluate(() => document.activeElement?.outerHTML.slice(0, 120));
  const antes = await elegido();
  await page.waitForTimeout(3000);
  expect(await elegido()).toBe(antes);
});

test('los videos se pausan en todo el sitio con un botón', async ({ page }) => {
  await page.goto('/lab/cinema/7');
  const parado = () =>
    page
      .locator('[data-cine] a:not([hidden]) video')
      .evaluate((v: HTMLVideoElement) => v.paused);
  await expect.poll(parado).toBe(false);
  const boton = page.getByRole('button', { name: 'Pausar los videos' });
  await boton.press('Enter');
  await expect(boton).toHaveAttribute('aria-pressed', 'true');
  expect(await parado()).toBe(true);
  // Elegir otro proyecto no lo pone a correr.
  await page.locator('[data-fila]').nth(1).focus();
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(300);
  expect(await parado()).toBe(true);
  await boton.click();
  await expect.poll(parado).toBe(false);
});

test.describe('sin WebGL', () => {
  test.beforeEach(({ page }) =>
    page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        tipo: string,
        ...resto: unknown[]
      ) {
        if (tipo.startsWith('webgl')) return null;
        return original.call(this, tipo as '2d', ...(resto as []));
      } as typeof original;
    }),
  );

  test('cada escena tiene su imagen y se recorre todo el sitio', async ({
    page,
  }) => {
    const fondo = (selector: string) =>
      page
        .locator(`${selector} canvas`)
        .first()
        .evaluate((e) => getComputedStyle(e).backgroundImage);
    await page.goto('/');
    for (const [seccion, nombre] of [
      ['[data-inmersion]', 'portada'],
      ['#eva', 'lamina-ventisca'],
      ['#experience', 'perforacion'],
    ] as const) {
      await expect.poll(() => fondo(seccion)).toContain(nombre);
    }
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.locator('#taskia a[href="/projects"]').press('Enter');
    await expect.poll(() => fondo('[data-cine]')).toContain('cine');
    await page
      .locator('main')
      .getByRole('link', { name: 'Ver proyecto' })
      .press('Enter');
    // El cine recuerda el último proyecto que se vio.
    await expect(page).toHaveURL('/projects/taskia');
    await expect.poll(() => fondo('[data-orilla]')).toContain('orilla-taskia');
    await expect(page.getByRole('heading', { name: 'Por dentro' })).toHaveCount(
      1,
    );
  });
});

test('con WebGL no se descarga ninguna imagen fija', async ({ page }) => {
  const pedidas: string[] = [];
  page.on('request', (r) => pedidas.push(r.url()));
  await page.goto('/projects/epla');
  await page.waitForLoadState('networkidle');
  expect(pedidas.filter((url) => /orilla-|lamina-/.test(url))).toEqual([]);
});

test('ningún proyecto se queda sin imagen fija', () => {
  for (const id of PROYECTOS) {
    for (const forma of ['ancha', 'alta']) {
      const archivo = `src/ambientes/fijas/orilla-${id}-${forma}.webp`;
      expect(existsSync(archivo), `Falta ${archivo}: npm run fijas`).toBe(true);
    }
  }
});
