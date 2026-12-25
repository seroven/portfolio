import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'es-PE' });

const bar = (page: Page) => page.locator('[data-bar]');
const expand = (page: Page) => page.locator('[data-open-menu]');
const menu = (page: Page) => page.locator('#menu');
const back = (page: Page) => page.locator('[data-back]');
const onPhone = (page: Page) => (page.viewportSize()?.width ?? 0) <= 800;
/** Baja o sube como una persona, no de un salto. */
const scrollBy = async (page: Page, y: number) => {
  await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
  await page.waitForTimeout(100);
};

const TARGETS = [
  { name: 'Proyectos', url: /\/projects\/?$/, id: null },
  { name: 'Habilidades', url: /\/#skills$/, id: 'skills' },
  { name: 'Experiencia', url: /\/#experience$/, id: 'experience' },
  { name: 'Contacto', url: /\/#contact$/, id: 'contact' },
];

for (const origin of ['/', '/projects', '/projects/epla']) {
  test(`desde ${origin} se llega a todas las secciones`, async ({ page }) => {
    for (const { name, url, id } of TARGETS) {
      await page.goto(origin);
      if (onPhone(page)) await expand(page).click();
      const place = onPhone(page) ? menu(page) : bar(page).locator('nav');
      await place.getByRole('link', { name: name }).click();
      await expect(page).toHaveURL(url);
      await expect(page.locator('[data-menu]')).toHaveAttribute(
        'data-menu',
        'closed',
      );
      if (!id) continue;
      await expect
        .poll(() =>
          page
            .locator(`#${id}`)
            .evaluate((s) => Math.abs(s.getBoundingClientRect().top)),
        )
        .toBeLessThan(2);
      await expect(bar(page)).not.toHaveAttribute('data-concealed');
    }
  });
}

test('marca la sección en la que se está', async ({ page }) => {
  const marked = page.locator('nav [aria-current]');
  await page.goto('/');
  await expect(marked).toHaveCount(0);
  for (const id of ['skills', 'projects', 'experience', 'contact']) {
    await page.evaluate(
      (s) => document.getElementById(s)!.scrollIntoView(),
      id,
    );
    await expect(marked).toHaveAttribute('data-section-link', id);
  }
  await page.goto('/projects');
  await expect(marked).toHaveAttribute('aria-current', 'page');
  await page.goto('/projects/epla');
  await expect(marked).toHaveAttribute('data-section-link', 'projects');
  await expect(marked).toHaveAttribute('aria-current', 'true');
});

test('es clara en la portada y se esconde al bajar', async ({ page }) => {
  await page.goto('/');
  await expect(bar(page)).toHaveAttribute('data-light');
  await scrollBy(page, 900);
  await expect(bar(page)).toHaveAttribute('data-concealed');
  await expect(bar(page)).not.toHaveAttribute('data-light');
  await scrollBy(page, 700);
  await expect(bar(page)).not.toHaveAttribute('data-concealed');
  await page.goto('/projects');
  await expect(bar(page)).not.toHaveAttribute('data-light');
});

test('la barra es la misma al navegar', async ({ page }) => {
  await page.goto('/');
  await bar(page).evaluate((b) => (b.dataset.test = 'misma'));
  await page.evaluate(() =>
    document.querySelector<HTMLElement>('nav a, #menu a')!.click(),
  );
  await expect(page).toHaveURL(/projects/);
  await expect(bar(page)).toHaveAttribute('data-test', 'misma');
  await expect(bar(page)).not.toHaveAttribute('data-light');
  await page.goBack();
  await expect(bar(page)).toHaveAttribute('data-light');
});

test('el nombre en el inicio sube sin recargar', async ({ page }) => {
  await page.goto('/#experience');
  await page.evaluate(() => Object.assign(window, { follows: true }));
  await page.locator('[data-home]').evaluate((e: HTMLElement) => e.click());
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page).toHaveURL(/\/$/);
  expect(await page.evaluate(() => 'follows' in window)).toBe(true);
});

test('volver arriba aparece al bajar y sube', async ({ page }) => {
  await page.goto('/');
  await expect(back(page)).toBeHidden();
  await scrollBy(page, 1200);
  await expect(back(page)).toBeVisible();
  await expect(back(page)).toHaveAccessibleName('Volver arriba');
  await back(page).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(back(page)).toBeHidden();
  await expect(page.locator('[data-home]')).toBeFocused();
});

test('volver arriba no tapa lo que se lee', async ({ page }) => {
  await page.goto('/');
  // Un texto de lado a lado y otro corto, que deja libre la esquina.
  await page.evaluate(() => {
    const [len, short] = ['long', 'short'].map((id) => {
      const section = document.createElement('section');
      section.id = id;
      document.querySelector('main')!.append(section);
      return section;
    });
    const fillUp = (s: HTMLElement, text: string) =>
      (s.innerHTML = `<p>${text}<br></p>`.repeat(60));
    fillUp(len!, 'palabra '.repeat(80));
    fillUp(short!, 'short');
  });
  const above = (id: string) =>
    page
      .locator(`#${id}`)
      .evaluate((s) => s.getBoundingClientRect().top + scrollY);
  await scrollBy(page, (await above('long')) + 200);
  await expect(back(page)).toBeHidden();
  await scrollBy(page, (await above('short')) + 200);
  await expect(back(page)).toBeVisible();
  // Quien sube lo está buscando: ahí sí aparece.
  await scrollBy(page, (await above('long')) + 400);
  await expect(back(page)).toBeVisible();
});

test('volver arriba no tapa la imagen de una lámina', async ({ page }) => {
  await page.goto('/');
  // La imagen entra con movimiento, después de que termina el scroll.
  const top = await page
    .locator('#epla')
    .evaluate((s) => s.getBoundingClientRect().top + scrollY);
  await scrollBy(page, top + 200);
  await expect(page.locator('#epla')).toHaveAttribute('data-here');
  await expect(back(page)).toBeHidden();
});

test.describe('menú de celular', () => {
  test.use({ viewport: { width: 390, height: 780 } });
  test.beforeEach(({ page }) => page.goto('/projects'));

  test('se cierra con Escape y devuelve el foco', async ({ page }) => {
    await expect(menu(page)).toBeHidden();
    await expand(page).click();
    await expect(menu(page)).toBeVisible();
    await expect(expand(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(expand(page)).toHaveAccessibleName('Cerrar');
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    await expect(expand(page)).toBeFocused();
  });

  test('se cierra al tocar el fondo', async ({ page }) => {
    await expand(page).click();
    await expect(menu(page)).toBeVisible();
    const box = (await menu(page).boundingBox())!;
    await page.mouse.click(box.x + 200, box.y + 80);
    await expect(menu(page)).toBeHidden();
  });

  test('el foco no sale a la página de atrás', async ({ page }) => {
    await expand(page).click();
    const visited = new Set<string>();
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      visited.add(
        await page.evaluate(() => {
          const e = document.activeElement!;
          if (e === document.body) return 'browser';
          return e.closest('#menu, [data-bar]') ? 'menú' : 'página';
        }),
      );
    }
    expect(visited).toContain('menú');
    expect(visited).not.toContain('página');
  });

  test('atrás no se desplaza y al agrandar se cierra', async ({
    page,
    browserName,
  }) => {
    await expand(page).click();
    await page.mouse.move(200, 400);
    // El WebKit de celular de Playwright no tiene rueda.
    if (browserName !== 'webkit') await page.mouse.wheel(0, 500);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.setViewportSize({ width: 1000, height: 780 });
    await expect(expand(page)).toBeHidden();
    await expect(page.locator('main')).not.toHaveAttribute('inert');
  });
});

test('nada se corta en ningún ancho, en los dos idiomas', async ({ page }) => {
  await page.goto('/projects');
  for (const language of ['es', 'en']) {
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    for (const width of [
      320, 360, 390, 800, 801, 819, 820, 861, 921, 961, 1280,
    ]) {
      await page.setViewportSize({ width, height: 780 });
      for (const isOpen of width <= 800 ? [false, true] : [false]) {
        if (isOpen) await expand(page).click();
        const problems = await page.evaluate(() => {
          const box = (e: Element) => e.getBoundingClientRect();
          const plate = box(document.querySelector('[data-bar] .plate')!);
          const pieces = [
            ...document.querySelectorAll(
              '.name, [data-bar] nav > a, [data-change-language], [data-open-menu]',
            ),
          ].filter((e) => box(e).width > 0);
          return pieces.flatMap((e, i) => {
            const next = pieces[i + 1];
            const wrong = [
              e.scrollWidth > Math.ceil(box(e).width) + 1 && 'cutOff',
              box(e).right > plate.right + 0.5 && 'fuera',
              next && box(e).right > box(next).left + 0.5 && 'onTop',
            ].filter(Boolean);
            return wrong.length ? [`${e.className}: ${wrong.join(', ')}`] : [];
          });
        });
        // El globo se coloca aparte y no cuenta como contenido cortado.
        expect(
          problems.filter(
            (p) => !p.endsWith(': cortado') || !p.startsWith(':'),
          ),
          `${language}, ${width}`,
        ).toEqual([]);
        if (isOpen) await page.keyboard.press('Escape');
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    }
    await page.locator('[data-change-language]').click();
  }
});

test('el globo del idioma no queda recortado por la barra', async ({
  page,
}) => {
  await page.goto('/projects');
  const underneath = await page.evaluate(() => {
    const letters = document.querySelector('.balloon .letters')!;
    const clippings: string[] = [];
    for (let e = letters.parentElement; e; e = e.parentElement) {
      if (getComputedStyle(e).clipPath !== 'none') clippings.push(e.className);
    }
    return clippings;
  });
  expect(underneath).toEqual([]);
});

test.describe('con menos movimiento', () => {
  test('sube de inmediato y el pingüino se queda quieto', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await scrollBy(page, 1200);
    await back(page).click();
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.waitForTimeout(4200);
    await expect(page.locator('[data-penguin]')).not.toHaveAttribute('style');
  });
});
