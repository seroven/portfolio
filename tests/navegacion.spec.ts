import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'es-PE' });

const barra = (page: Page) => page.locator('[data-barra]');
const abrir = (page: Page) => page.locator('[data-abrir-menu]');
const menu = (page: Page) => page.locator('#menu');
const volver = (page: Page) => page.locator('[data-volver]');
const enCelular = (page: Page) => (page.viewportSize()?.width ?? 0) <= 800;
/** Baja o sube como una persona, no de un salto. */
const desplazar = async (page: Page, y: number) => {
  await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
  await page.waitForTimeout(100);
};

const DESTINOS = [
  { nombre: 'Proyectos', url: /\/projects\/?$/, id: null },
  { nombre: 'Habilidades', url: /\/#skills$/, id: 'skills' },
  { nombre: 'Experiencia', url: /\/#experience$/, id: 'experience' },
  { nombre: 'Contacto', url: /\/#contact$/, id: 'contact' },
];

for (const origen of ['/', '/projects', '/projects/epla']) {
  test(`desde ${origen} se llega a todas las secciones`, async ({ page }) => {
    for (const { nombre, url, id } of DESTINOS) {
      await page.goto(origen);
      if (enCelular(page)) await abrir(page).click();
      const lugar = enCelular(page) ? menu(page) : barra(page).locator('nav');
      await lugar.getByRole('link', { name: nombre }).click();
      await expect(page).toHaveURL(url);
      await expect(page.locator('[data-menu]')).toHaveAttribute(
        'data-menu',
        'cerrado',
      );
      if (!id) continue;
      await expect
        .poll(() =>
          page
            .locator(`#${id}`)
            .evaluate((s) => Math.abs(s.getBoundingClientRect().top)),
        )
        .toBeLessThan(2);
      await expect(barra(page)).not.toHaveAttribute('data-oculta');
    }
  });
}

test('marca la sección en la que se está', async ({ page }) => {
  const marcada = page.locator('nav [aria-current]');
  await page.goto('/');
  await expect(marcada).toHaveCount(0);
  for (const id of ['skills', 'projects', 'experience', 'contact']) {
    await page.evaluate(
      (s) => document.getElementById(s)!.scrollIntoView(),
      id,
    );
    await expect(marcada).toHaveAttribute('data-seccion-enlace', id);
  }
  await page.goto('/projects');
  await expect(marcada).toHaveAttribute('aria-current', 'page');
  await page.goto('/projects/epla');
  await expect(marcada).toHaveAttribute('data-seccion-enlace', 'projects');
  await expect(marcada).toHaveAttribute('aria-current', 'true');
});

test('es clara en la portada y se esconde al bajar', async ({ page }) => {
  await page.goto('/');
  await expect(barra(page)).toHaveAttribute('data-clara');
  await desplazar(page, 900);
  await expect(barra(page)).toHaveAttribute('data-oculta');
  await expect(barra(page)).not.toHaveAttribute('data-clara');
  await desplazar(page, 700);
  await expect(barra(page)).not.toHaveAttribute('data-oculta');
  await page.goto('/projects');
  await expect(barra(page)).not.toHaveAttribute('data-clara');
});

test('la barra es la misma al navegar', async ({ page }) => {
  await page.goto('/');
  await barra(page).evaluate((b) => (b.dataset.prueba = 'misma'));
  await page.evaluate(() =>
    document.querySelector<HTMLElement>('nav a, #menu a')!.click(),
  );
  await expect(page).toHaveURL(/projects/);
  await expect(barra(page)).toHaveAttribute('data-prueba', 'misma');
  await expect(barra(page)).not.toHaveAttribute('data-clara');
  await page.goBack();
  await expect(barra(page)).toHaveAttribute('data-clara');
});

test('el nombre en el inicio sube sin recargar', async ({ page }) => {
  await page.goto('/#experience');
  await page.evaluate(() => Object.assign(window, { sigue: true }));
  await page.locator('[data-inicio]').evaluate((e: HTMLElement) => e.click());
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page).toHaveURL(/\/$/);
  expect(await page.evaluate(() => 'sigue' in window)).toBe(true);
});

test('volver arriba aparece al bajar y sube', async ({ page }) => {
  await page.goto('/');
  await expect(volver(page)).toBeHidden();
  await desplazar(page, 1200);
  await expect(volver(page)).toBeVisible();
  await expect(volver(page)).toHaveAccessibleName('Volver arriba');
  await volver(page).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(volver(page)).toBeHidden();
  await expect(page.locator('[data-inicio]')).toBeFocused();
});

test('volver arriba no tapa lo que se lee', async ({ page }) => {
  await page.goto('/');
  // Un texto de lado a lado y otro corto, que deja libre la esquina.
  await page.evaluate(() => {
    const [largo, corto] = ['largo', 'corto'].map((id) => {
      const seccion = document.createElement('section');
      seccion.id = id;
      document.querySelector('main')!.append(seccion);
      return seccion;
    });
    const llenar = (s: HTMLElement, texto: string) =>
      (s.innerHTML = `<p>${texto}<br></p>`.repeat(60));
    llenar(largo!, 'palabra '.repeat(80));
    llenar(corto!, 'corto');
  });
  const arriba = (id: string) =>
    page
      .locator(`#${id}`)
      .evaluate((s) => s.getBoundingClientRect().top + scrollY);
  await desplazar(page, (await arriba('largo')) + 200);
  await expect(volver(page)).toBeHidden();
  await desplazar(page, (await arriba('corto')) + 200);
  await expect(volver(page)).toBeVisible();
  // Quien sube lo está buscando: ahí sí aparece.
  await desplazar(page, (await arriba('largo')) + 400);
  await expect(volver(page)).toBeVisible();
});

test('volver arriba no tapa la imagen de una lámina', async ({ page }) => {
  await page.goto('/');
  // La imagen entra con movimiento, después de que termina el scroll.
  const top = await page
    .locator('#epla')
    .evaluate((s) => s.getBoundingClientRect().top + scrollY);
  await desplazar(page, top + 200);
  await expect(page.locator('#epla')).toHaveAttribute('data-aqui');
  await expect(volver(page)).toBeHidden();
});

test.describe('menú de celular', () => {
  test.use({ viewport: { width: 390, height: 780 } });
  test.beforeEach(({ page }) => page.goto('/projects'));

  test('se cierra con Escape y devuelve el foco', async ({ page }) => {
    await expect(menu(page)).toBeHidden();
    await abrir(page).click();
    await expect(menu(page)).toBeVisible();
    await expect(abrir(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(abrir(page)).toHaveAccessibleName('Cerrar');
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    await expect(abrir(page)).toBeFocused();
  });

  test('se cierra al tocar el fondo', async ({ page }) => {
    await abrir(page).click();
    await expect(menu(page)).toBeVisible();
    const caja = (await menu(page).boundingBox())!;
    await page.mouse.click(caja.x + 200, caja.y + 80);
    await expect(menu(page)).toBeHidden();
  });

  test('el foco no sale a la página de atrás', async ({ page }) => {
    await abrir(page).click();
    const visitados = new Set<string>();
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      visitados.add(
        await page.evaluate(() => {
          const e = document.activeElement!;
          if (e === document.body) return 'navegador';
          return e.closest('#menu, [data-barra]') ? 'menú' : 'página';
        }),
      );
    }
    expect(visitados).toContain('menú');
    expect(visitados).not.toContain('página');
  });

  test('atrás no se desplaza y al agrandar se cierra', async ({
    page,
    browserName,
  }) => {
    await abrir(page).click();
    await page.mouse.move(200, 400);
    // El WebKit de celular de Playwright no tiene rueda.
    if (browserName !== 'webkit') await page.mouse.wheel(0, 500);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.setViewportSize({ width: 1000, height: 780 });
    await expect(abrir(page)).toBeHidden();
    await expect(page.locator('main')).not.toHaveAttribute('inert');
  });
});

test('nada se corta en ningún ancho, en los dos idiomas', async ({ page }) => {
  await page.goto('/projects');
  for (const idioma of ['es', 'en']) {
    await expect(page.locator('html')).toHaveAttribute('lang', idioma);
    for (const width of [
      320, 360, 390, 800, 801, 819, 820, 861, 921, 961, 1280,
    ]) {
      await page.setViewportSize({ width, height: 780 });
      for (const abierto of width <= 800 ? [false, true] : [false]) {
        if (abierto) await abrir(page).click();
        const problemas = await page.evaluate(() => {
          const caja = (e: Element) => e.getBoundingClientRect();
          const placa = caja(document.querySelector('[data-barra] .placa')!);
          const piezas = [
            ...document.querySelectorAll(
              '.nombre, [data-barra] nav > a, [data-cambiar-idioma], [data-abrir-menu]',
            ),
          ].filter((e) => caja(e).width > 0);
          return piezas.flatMap((e, i) => {
            const siguiente = piezas[i + 1];
            const mal = [
              e.scrollWidth > Math.ceil(caja(e).width) + 1 && 'cortado',
              caja(e).right > placa.right + 0.5 && 'fuera',
              siguiente &&
                caja(e).right > caja(siguiente).left + 0.5 &&
                'encima',
            ].filter(Boolean);
            return mal.length ? [`${e.className}: ${mal.join(', ')}`] : [];
          });
        });
        // El globo se coloca aparte y no cuenta como contenido cortado.
        expect(
          problemas.filter(
            (p) => !p.endsWith(': cortado') || !p.startsWith(':'),
          ),
          `${idioma}, ${width}`,
        ).toEqual([]);
        if (abierto) await page.keyboard.press('Escape');
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    }
    await page.locator('[data-cambiar-idioma]').click();
  }
});

test('el globo del idioma no queda recortado por la barra', async ({
  page,
}) => {
  await page.goto('/projects');
  const debajo = await page.evaluate(() => {
    const letras = document.querySelector('.globo .letras')!;
    const recortes: string[] = [];
    for (let e = letras.parentElement; e; e = e.parentElement) {
      if (getComputedStyle(e).clipPath !== 'none') recortes.push(e.className);
    }
    return recortes;
  });
  expect(debajo).toEqual([]);
});

test.describe('con menos movimiento', () => {
  test('sube de inmediato y el pingüino se queda quieto', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await desplazar(page, 1200);
    await volver(page).click();
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.waitForTimeout(4200);
    await expect(page.locator('[data-pinguino]')).not.toHaveAttribute('style');
  });
});
