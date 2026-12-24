import { expect, test, type Page } from '@playwright/test';
import { datos as epla } from '../src/content/proyectos/epla/datos';
import { datos as erp } from '../src/content/proyectos/erp/datos';
import { datos as eva } from '../src/content/proyectos/eva/datos';
import { datos as seima } from '../src/content/proyectos/seima/datos';
import { datos as taskia } from '../src/content/proyectos/taskia/datos';

test.use({ locale: 'es-PE' });

const PRINCIPALES = Object.entries({ epla, erp, eva, seima, taskia });
const lamina = (page: Page, id: string) =>
  page.locator(`[data-lamina="${id}"]`);

/** Pone la lámina en su sitio, o la pasa tantos altos de pantalla. */
const irA = (page: Page, id: string, pasada = 0) =>
  page.evaluate(
    ([id, pasada]) => {
      const { top } = document.getElementById(id)!.getBoundingClientRect();
      scrollTo({
        top: scrollY + top + pasada * innerHeight,
        behavior: 'instant',
      });
    },
    [id, pasada] as const,
  );
const opacidad = (page: Page, id: string, parte: string) =>
  lamina(page, id)
    .locator(parte)
    .evaluate((e) => Number(getComputedStyle(e).opacity));

test('las láminas salen del contenido, en orden', async ({ page }) => {
  await page.goto('/');
  const ids = await page
    .locator('[data-lamina]')
    .evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.lamina));
  expect(ids).toEqual(PRINCIPALES.map(([id]) => id));

  for (const [id, { nombre, tecnologias, enlaces }] of PRINCIPALES) {
    const esta = lamina(page, id);
    await expect(esta.getByRole('heading', { level: 3 })).toHaveText(nombre);
    await expect(esta.getByRole('listitem')).toHaveText(tecnologias);
    // Los enlaces externos van en la ficha.
    const destinos = await esta
      .locator('a')
      .evaluateAll((l) => l.map((a) => a.getAttribute('href')));
    expect(new Set(destinos.filter((d) => d !== '/projects'))).toEqual(
      new Set([`/projects/${id}`]),
    );
    for (const { url } of enlaces) expect(destinos).not.toContain(url);
  }
  await expect(page.locator('[data-lamina] a[href="/projects"]')).toHaveCount(
    1,
  );
});

test('al bajar cambia el texto y el botón no se mueve', async ({ page }) => {
  await page.goto('/');
  await irA(page, 'epla');
  const boton = lamina(page, 'epla').getByRole('link', {
    name: 'Ver proyecto EPLA',
  });
  await expect(boton).toBeInViewport({ ratio: 1 });
  await expect.poll(() => opacidad(page, 'epla', '.primero')).toBe(1);
  const antes = await boton.boundingBox();

  await irA(page, 'epla', 0.8);
  await expect.poll(() => opacidad(page, 'epla', '.segundo')).toBe(1);
  await expect.poll(() => opacidad(page, 'epla', '.primero')).toBe(0);
  expect(await boton.boundingBox()).toEqual(antes);
});

for (const cantidad of [4, 5]) {
  test(`con ${cantidad} láminas cada una tapa a la anterior`, async ({
    page,
  }) => {
    await page.goto(`/lab/panels/${cantidad}`);
    const ids = PRINCIPALES.slice(0, cantidad).map(([id]) => id);
    await expect(page.locator('[data-lamina]')).toHaveCount(cantidad);
    for (const id of ids) {
      await irA(page, id);
      const arriba = await page.evaluate(
        () =>
          document
            .elementFromPoint(innerWidth / 2, innerHeight / 2)
            ?.closest<HTMLElement>('[data-lamina]')?.dataset.lamina,
      );
      expect(arriba).toBe(id);
    }
    // El botón del final sale en la última, sean cuantas sean.
    await expect(
      lamina(page, ids.at(-1)!).getByRole('link', { name: 'Ver todos' }),
    ).toBeInViewport();
    await expect(page.getByRole('link', { name: 'Ver todos' })).toHaveCount(1);
  });
}

test('solo se reproduce el video de la lámina que se ve', async ({ page }) => {
  await page.goto('/lab/panels/5');
  const enMarcha = () =>
    page
      .locator('video')
      .evaluateAll((l) => [
        ...new Set(
          l
            .filter((v) => !(v as HTMLVideoElement).paused)
            .map(
              (v) => v.closest<HTMLElement>('[data-lamina]')!.dataset.lamina,
            ),
        ),
      ]);
  for (const id of ['epla', 'eva', 'taskia', 'erp']) {
    await irA(page, id, 0.4);
    await expect.poll(enMarcha).toEqual([id]);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await irA(page, 'epla', 0.4);
  await expect.poll(enMarcha).toEqual([]);
});

for (const [desde, elegir] of [
  ['el nombre', 'h3 a'],
  ['la imagen', '.medio'],
  ['el botón', '.acciones a'],
] as const) {
  test(`se entra desde ${desde} y se vuelve al mismo lugar`, async ({
    page,
  }) => {
    await page.goto('/');
    await irA(page, 'eva', 0.3);
    // Mientras la imagen entra, Playwright movería la página para alcanzarla.
    await expect
      .poll(() =>
        lamina(page, 'eva')
          .locator('.medio')
          .evaluate((e) => e.getAnimations().length),
      )
      .toBe(0);
    expect(await opacidad(page, 'eva', '.medio')).toBe(1);
    const antes = await page.evaluate(() => scrollY);
    await lamina(page, 'eva').locator(elegir).first().click();
    await expect(page).toHaveURL('/projects/eva');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('EVA');
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect
      .poll(() => page.evaluate(() => Math.round(scrollY)))
      .toBe(Math.round(antes));
    // Ya estaba en su sitio: no vuelve a entrar.
    expect(await opacidad(page, 'eva', '.medio')).toBe(1);
  });
}

test('solo la lámina que se abre lleva nombre de transición', async ({
  page,
}) => {
  await page.goto('/');
  await irA(page, 'eva', 0.3);
  await page.evaluate(() => {
    document.addEventListener('astro:before-swap', () => {
      const nombres = [
        ...document.querySelectorAll<HTMLElement>('[data-lamina] [data-viaja]'),
      ]
        .map((e) => e.style.viewTransitionName)
        .filter(Boolean);
      Object.assign(window, { nombres });
    });
  });
  await lamina(page, 'eva').locator('.acciones a').first().click();
  await expect(page).toHaveURL('/projects/eva');
  expect(
    await page.evaluate(() => (window as { nombres?: string[] }).nombres),
  ).toEqual(['nombre-eva', 'ventana-eva']);
});

test('con el teclado se llega a cada proyecto y se ve cuál es', async ({
  page,
}) => {
  await page.goto('/');
  await irA(page, 'taskia');
  await lamina(page, 'taskia').locator('.acciones a').first().focus();
  await page.keyboard.press('Shift+Tab');
  await expect(
    lamina(page, 'seima').getByRole('link', { name: 'Ver proyecto SEIMA' }),
  ).toBeFocused();
  // La anterior estaba tapada: la página va hasta ella.
  await expect
    .poll(() =>
      lamina(page, 'seima').evaluate((e) =>
        Math.abs(Math.round(e.getBoundingClientRect().top)),
      ),
    )
    .toBeLessThan(2);
});

test('nada se sale ni se encima en ningún tamaño', async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 780],
    [820, 1180],
    [1024, 680],
    [1280, 720],
    [1920, 1080],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const [id] of PRINCIPALES) {
      await irA(page, id);
      await expect(lamina(page, id)).toHaveAttribute('data-aqui');
      const m = await lamina(page, id).evaluate((e) => {
        const caja = (s: string) => e.querySelector(s)!.getBoundingClientRect();
        const partes = [
          ...e.querySelectorAll(
            'h3 a, h4, p, strong, .etiqueta, .boton, .escena',
          ),
        ].map((x) => x.getBoundingClientRect());
        const cifras = [...e.querySelectorAll('.numeros strong')].map((x) => {
          const rango = document.createRange();
          rango.selectNodeContents(x);
          return rango.getBoundingClientRect();
        });
        const [botones, medio] = [caja('.acciones'), caja('.escena')];
        return {
          derecha: Math.max(...partes.map((c) => c.right)) - innerWidth,
          abajo:
            Math.max(...partes.map((c) => c.bottom)) -
            e.querySelector('[data-fijo]')!.getBoundingClientRect().bottom,
          encima:
            innerWidth > 800
              ? Math.max(
                  ...[...e.querySelectorAll('.columna p, h3 a')].map(
                    (p) => p.getBoundingClientRect().right,
                  ),
                ) - medio.left
              : botones.bottom - medio.top,
          cifras: Math.max(
            -1,
            ...cifras.slice(1).map((c, i) => cifras[i]!.right - c.left),
          ),
          texto: Math.max(
            ...[...e.querySelectorAll('.boton')].map(
              (x) => x.scrollWidth - x.clientWidth,
            ),
          ),
          ancho: medio.width / innerWidth,
        };
      });
      const donde = `${id}, ${width}x${height}`;
      expect.soft(m.derecha, donde).toBeLessThanOrEqual(0);
      expect.soft(m.abajo, donde).toBeLessThanOrEqual(0);
      expect.soft(m.encima, donde).toBeLessThanOrEqual(0);
      expect.soft(m.cifras, donde).toBeLessThanOrEqual(0);
      expect.soft(m.texto, donde).toBeLessThanOrEqual(0);
      expect.soft(m.ancho, donde).toBeGreaterThan(0.3);
    }
  }
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('se leen todos los textos y se puede entrar', async ({ page }) => {
    await page.goto('/');
    for (const [id, { nombre }] of PRINCIPALES) {
      const esta = lamina(page, id);
      expect(await opacidad(page, id, '.segundo')).toBe(1);
      await esta.getByRole('link', { name: `Ver proyecto ${nombre}` }).hover();
    }
  });
});
