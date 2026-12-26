import { expect, test, type Page } from '@playwright/test';
import { EDUCATION, EXPERIENCE, MANAGEMENT } from '../src/content/experience';

test.use({ locale: 'es-PE' });

/** El que pone `playwright.config.ts` al compilar. */
const EMAIL = 'hola@example.com';
const CONTACT = EXPERIENCE.length + 1;
const stage = (page: Page, i: number) => page.locator('[data-stage]').nth(i);
const opacityValue = (page: Page, i: number) =>
  stage(page, i).evaluate((e) => Number(getComputedStyle(e).opacity));
/** 0 es la superficie, después un puesto por capa y al final el contacto. */
const goToPage = (page: Page, stop: number) =>
  page.evaluate((n) => {
    const { top } = document
      .getElementById('experience')!
      .getBoundingClientRect();
    scrollTo({
      top: scrollY + top + n * 0.9 * innerHeight,
      behavior: 'instant',
    });
  }, stop);
const copyTo = (page: Page) => page.locator('[data-copy-email]');

test('cada capa muestra su puesto, con lo que dice el archivo', async ({
  page,
}) => {
  await page.goto('/');
  await goToPage(page, 0);
  await expect.poll(() => opacityValue(page, 0)).toBe(1);
  await expect(stage(page, 0).getByRole('listitem')).toHaveText(MANAGEMENT);

  for (const [i, { jobTitle, dates, achievements }] of EXPERIENCE.entries()) {
    await goToPage(page, i + 1);
    await expect.poll(() => opacityValue(page, i + 1)).toBe(1);
    const isPresent = stage(page, i + 1);
    await expect(isPresent.getByRole('heading', { level: 3 })).toHaveText(
      jobTitle.es,
      {
        useInnerText: true,
      },
    );
    await expect(isPresent.getByText(dates.es).first()).toBeVisible();
    const education = i === EXPERIENCE.length - 1 ? EDUCATION.length : 0;
    await expect(isPresent.getByRole('listitem')).toHaveCount(
      achievements.length + education,
    );
    for (let other = 0; other <= CONTACT; other++) {
      if (other !== i + 1) expect(await opacityValue(page, other)).toBe(0);
    }
  }
});

test('los textos caben en pantalla, en los dos idiomas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [
    [1440, 900],
    [1100, 700],
    [390, 844],
    [360, 640],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    for (const language of ['es', 'en']) {
      await page.evaluate((i) => {
        document.documentElement.lang = i;
      }, language);
      for (let i = 0; i <= CONTACT; i++) {
        await goToPage(page, i);
        await expect.poll(() => opacityValue(page, i)).toBe(1);
        const [above, below, rightSide] = await stage(page, i).evaluate((e) => {
          const boxes = [...e.children].map((h) => h.getBoundingClientRect());
          return [
            Math.min(...boxes.map(({ top }) => top)),
            Math.max(...boxes.map(({ bottom }) => bottom)),
            Math.max(...boxes.map(({ right }) => right)),
          ] as const;
        });
        const where = `${width}×${height}, ${language}, parada ${i}`;
        expect(above, where).toBeGreaterThan(64);
        expect(below, where).toBeLessThanOrEqual(height);
        expect(rightSide, where).toBeLessThanOrEqual(width);
      }
    }
  }
});

test('el correo se copia y lo confirma', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#contact');
  await expect.poll(() => opacityValue(page, CONTACT)).toBe(1);
  await copyTo(page).click();
  await expect(copyTo(page)).toHaveText('Correo copiado', {
    useInnerText: true,
  });
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
  await expect(copyTo(page)).toHaveText('Copiar mi correo', {
    useInnerText: true,
  });
});

test('sin acceso al portapapeles se copia de la otra forma', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('no'));
  });
  await page.goto('/#contact');
  await expect.poll(() => opacityValue(page, CONTACT)).toBe(1);
  await copyTo(page).click();
  await expect(copyTo(page)).toHaveText('Correo copiado', {
    useInnerText: true,
  });
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
});

test('si no hay forma de copiar, lo dice', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('no'));
    document.execCommand = () => false;
  });
  await page.goto('/#contact');
  await expect.poll(() => opacityValue(page, CONTACT)).toBe(1);
  await copyTo(page).click();
  await expect(copyTo(page)).toHaveText('No se pudo copiar', {
    useInnerText: true,
  });
});

test('el correo no está escrito en la página', async ({ page }) => {
  const answer = await page.goto('/');
  expect(await answer!.text()).not.toContain(EMAIL);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
});

test('los enlaces de contacto son correctos y seguros', async ({ page }) => {
  await page.goto('/#contact');
  const contact = stage(page, CONTACT);
  for (const [name, url] of [
    ['LinkedIn', /^https:\/\/linkedin\.com\/in\//],
    ['GitHub', /^https:\/\/github\.com\/seroven$/],
  ] as const) {
    const link = contact.getByRole('link', { name });
    await expect(link).toHaveAttribute('href', url);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
  }
  // El teléfono va solo en el CV.
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test('con el teclado se llega al contacto y se ve', async ({ page }) => {
  await page.goto('/');
  await goToPage(page, 1);
  await expect.poll(() => opacityValue(page, 1)).toBe(1);
  await page.locator('[data-panel] a:not([tabindex])').last().focus();
  await page.keyboard.press('Tab');
  await expect(copyTo(page)).toBeFocused();
  await expect.poll(() => opacityValue(page, CONTACT)).toBe(1);
});

test('sin WebGL se leen los puestos y el contacto', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: unknown[]
    ) {
      if (String(args[0]).startsWith('webgl')) return null;
      return Reflect.apply(original, this, args) as null;
    } as typeof original;
  });
  await page.goto('/');
  for (let i = 0; i <= CONTACT; i++) {
    await goToPage(page, i);
    await expect.poll(() => opacityValue(page, i)).toBe(1);
  }
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('todo queda en fila y visible', async ({ page }) => {
    await page.goto('/');
    let previous = 0;
    for (const isPresent of await page.locator('[data-stage]').all()) {
      await expect(isPresent).toBeVisible();
      const { y, height } = (await isPresent.boundingBox())!;
      expect(y).toBeGreaterThanOrEqual(previous);
      previous = y + height - 1;
    }
    await expect(copyTo(page)).toBeHidden();
    await expect(
      stage(page, CONTACT).getByRole('link', { name: 'LinkedIn' }),
    ).toBeVisible();
  });
});

test('si se baja antes de que llegue el 3D, los textos no retroceden', async ({
  page,
}) => {
  // La tarjeta gráfica no avisa que terminó hasta que la prueba lo permite.
  await page.addInitScript(() => {
    const { prototype } = WebGL2RenderingContext;
    const original = prototype.getSyncParameter;
    prototype.getSyncParameter = function (...args) {
      return 'release' in window ? original.apply(this, args) : this.UNSIGNALED;
    };
  });
  await page.goto('/');
  await page.waitForTimeout(1500);
  await goToPage(page, 2);
  await expect.poll(() => opacityValue(page, 2)).toBe(1);
  const minimal = await page.evaluate(async () => {
    Object.assign(window, { release: true });
    const canvas = document.querySelector<HTMLCanvasElement>(
      '[data-drill] canvas',
    )!;
    const stage = document.querySelectorAll<HTMLElement>('[data-stage]')[2]!;
    const isDrawn = () =>
      canvas.getContext('2d')!.getImageData(9, 9, 1, 1).data[3] === 255;
    let smaller = 1;
    for (let after = 0; after < 30;) {
      await new Promise(requestAnimationFrame);
      if (isDrawn()) after++;
      smaller = Math.min(smaller, Number(stage.style.opacity));
    }
    return smaller;
  });
  expect(minimal).toBeGreaterThan(0.95);
});
