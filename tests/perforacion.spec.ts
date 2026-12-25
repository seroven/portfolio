import { expect, test, type Page } from '@playwright/test';
import { ESTUDIOS, EXPERIENCIA, GESTION } from '../src/content/experiencia';

test.use({ locale: 'es-PE' });

/** El que pone `playwright.config.ts` al compilar. */
const CORREO = 'hola@example.com';
const CONTACTO = EXPERIENCIA.length + 1;
const etapa = (page: Page, i: number) => page.locator('[data-etapa]').nth(i);
const opacidad = (page: Page, i: number) =>
  etapa(page, i).evaluate((e) => Number(getComputedStyle(e).opacity));
/** 0 es la superficie, después un puesto por capa y al final el contacto. */
const irA = (page: Page, parada: number) =>
  page.evaluate((n) => {
    const { top } = document
      .getElementById('experience')!
      .getBoundingClientRect();
    scrollTo({
      top: scrollY + top + n * 0.9 * innerHeight,
      behavior: 'instant',
    });
  }, parada);
const copiar = (page: Page) => page.locator('[data-copiar-correo]');

test('cada capa muestra su puesto, con lo que dice el archivo', async ({
  page,
}) => {
  await page.goto('/');
  await irA(page, 0);
  await expect.poll(() => opacidad(page, 0)).toBe(1);
  await expect(etapa(page, 0).getByRole('listitem')).toHaveText(GESTION);

  for (const [i, { cargo, fechas, logros }] of EXPERIENCIA.entries()) {
    await irA(page, i + 1);
    await expect.poll(() => opacidad(page, i + 1)).toBe(1);
    const esta = etapa(page, i + 1);
    await expect(esta.getByRole('heading', { level: 3 })).toHaveText(cargo.es, {
      useInnerText: true,
    });
    await expect(esta.getByText(fechas.es).first()).toBeVisible();
    const estudios = i === EXPERIENCIA.length - 1 ? ESTUDIOS.length : 0;
    await expect(esta.getByRole('listitem')).toHaveCount(
      logros.length + estudios,
    );
    for (let otra = 0; otra <= CONTACTO; otra++) {
      if (otra !== i + 1) expect(await opacidad(page, otra)).toBe(0);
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
    for (const idioma of ['es', 'en']) {
      await page.evaluate((i) => {
        document.documentElement.lang = i;
      }, idioma);
      for (let i = 0; i <= CONTACTO; i++) {
        await irA(page, i);
        await expect.poll(() => opacidad(page, i)).toBe(1);
        const [arriba, abajo, derecha] = await etapa(page, i).evaluate((e) => {
          const cajas = [...e.children].map((h) => h.getBoundingClientRect());
          return [
            Math.min(...cajas.map(({ top }) => top)),
            Math.max(...cajas.map(({ bottom }) => bottom)),
            Math.max(...cajas.map(({ right }) => right)),
          ] as const;
        });
        const donde = `${width}×${height}, ${idioma}, parada ${i}`;
        expect(arriba, donde).toBeGreaterThan(64);
        expect(abajo, donde).toBeLessThanOrEqual(height);
        expect(derecha, donde).toBeLessThanOrEqual(width);
      }
    }
  }
});

test('el correo se copia y lo confirma', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#contact');
  await expect.poll(() => opacidad(page, CONTACTO)).toBe(1);
  await copiar(page).click();
  await expect(copiar(page)).toHaveText('Correo copiado', {
    useInnerText: true,
  });
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    CORREO,
  );
  await expect(copiar(page)).toHaveText('Copiar mi correo', {
    useInnerText: true,
  });
});

test('si el navegador no deja copiar, el correo queda marcado', async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('no'));
  });
  await page.goto('/#contact');
  await expect.poll(() => opacidad(page, CONTACTO)).toBe(1);
  await copiar(page).click();
  await expect(copiar(page)).toHaveText('Cópialo desde aquí abajo', {
    useInnerText: true,
  });
  expect(await page.evaluate(() => getSelection()?.toString().trim())).toBe(
    CORREO,
  );
});

test('los enlaces de contacto son correctos y seguros', async ({ page }) => {
  await page.goto('/#contact');
  const contacto = etapa(page, CONTACTO);
  await expect(contacto.getByRole('link', { name: CORREO })).toHaveAttribute(
    'href',
    `mailto:${CORREO}`,
  );
  for (const [name, url] of [
    ['LinkedIn', /^https:\/\/linkedin\.com\/in\//],
    ['GitHub', /^https:\/\/github\.com\/seroven$/],
  ] as const) {
    const enlace = contacto.getByRole('link', { name });
    await expect(enlace).toHaveAttribute('href', url);
    await expect(enlace).toHaveAttribute('target', '_blank');
    await expect(enlace).toHaveAttribute('rel', /noopener/);
  }
  // El teléfono va solo en el CV.
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test('con el teclado se llega al contacto y se ve', async ({ page }) => {
  await page.goto('/');
  await irA(page, 1);
  await expect.poll(() => opacidad(page, 1)).toBe(1);
  await page.locator('[data-lamina] a:not([tabindex])').last().focus();
  await page.keyboard.press('Tab');
  await expect(copiar(page)).toBeFocused();
  await expect.poll(() => opacidad(page, CONTACTO)).toBe(1);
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
  for (let i = 0; i <= CONTACTO; i++) {
    await irA(page, i);
    await expect.poll(() => opacidad(page, i)).toBe(1);
  }
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('todo queda en fila y visible', async ({ page }) => {
    await page.goto('/');
    let anterior = 0;
    for (const esta of await page.locator('[data-etapa]').all()) {
      await expect(esta).toBeVisible();
      const { y, height } = (await esta.boundingBox())!;
      expect(y).toBeGreaterThanOrEqual(anterior);
      anterior = y + height - 1;
    }
    await expect(copiar(page)).toBeHidden();
    await expect(page.getByRole('link', { name: CORREO })).toBeVisible();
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
      return 'soltar' in window ? original.apply(this, args) : this.UNSIGNALED;
    };
  });
  await page.goto('/');
  await page.waitForTimeout(1500);
  await irA(page, 2);
  await expect.poll(() => opacidad(page, 2)).toBe(1);
  const minima = await page.evaluate(async () => {
    Object.assign(window, { soltar: true });
    const lienzo = document.querySelector<HTMLCanvasElement>(
      '[data-perforacion] canvas',
    )!;
    const etapa = document.querySelectorAll<HTMLElement>('[data-etapa]')[2]!;
    const dibujado = () =>
      lienzo.getContext('2d')!.getImageData(9, 9, 1, 1).data[3] === 255;
    let menor = 1;
    for (let despues = 0; despues < 30;) {
      await new Promise(requestAnimationFrame);
      if (dibujado()) despues++;
      menor = Math.min(menor, Number(etapa.style.opacity));
    }
    return menor;
  });
  expect(minima).toBeGreaterThan(0.95);
});
