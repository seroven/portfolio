import { expect, test, type Page } from '@playwright/test';

/*
 * Ningún texto se corta, se encima ni queda tapado. Cada prueba fija su propio
 * tamaño, así que basta con pasarlas una vez.
 */
test.skip(({ isMobile }) => isMobile, 'El tamaño lo pone cada prueba');

const TAMANOS = [
  ['celular chico', 320, 640],
  ['celular', 360, 640],
  ['celular alto', 390, 780],
  ['tableta de pie', 768, 1024],
  ['tableta grande de pie', 1024, 1366],
  ['laptop chica', 1024, 680],
  ['laptop', 1366, 768],
  ['laptop con barras', 1366, 600],
  ['monitor', 1920, 1080],
  ['monitor grande', 2560, 1440],
  ['celular echado', 844, 390],
  ['celular echado con barras', 844, 340],
  ['celular chico echado', 640, 300],
  ['monitor al 200 %', 960, 540],
  ['laptop al 200 %', 683, 384],
  ['tableta al 200 %', 512, 683],
] as const;

/** Dónde detenerse en la landing: cada nivel, lámina (dos textos) y etapa. */
const paradas = (page: Page) =>
  page.evaluate(() => {
    const arriba = (s: string) =>
      document.querySelector(s)!.getBoundingClientRect().top + scrollY;
    const nivel = arriba('#skills');
    const experiencia = arriba('#experience');
    const etapas = document.querySelectorAll('[data-etapa]').length - 1;
    const tramo = (arriba('#contact') - experiencia) / etapas;
    return [
      ['portada', 0],
      ...Array.from({ length: 5 }, (_, i) => [
        `nivel ${i + 1}`,
        nivel * (i + 1),
      ]),
      ['puente', arriba('#projects')],
      ...[...document.querySelectorAll('[data-lamina]')].flatMap((l) => [
        [l.id, arriba(`#${l.id}`) + innerHeight * 0.1],
        [`${l.id}, segundo texto`, arriba(`#${l.id}`) + innerHeight * 0.8],
      ]),
      ...Array.from({ length: etapas + 1 }, (_, i) => [
        `etapa ${i}`,
        experiencia + tramo * i,
      ]),
    ] as [string, number][];
  });

/** Lo que está mal en lo que se ve ahora, en palabras. */
const revisar = (page: Page) =>
  page.evaluate(() => {
    type Caja = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;
    const seVe = (e: Element | null): boolean => {
      for (let x = e; x; x = x.parentElement) {
        const s = getComputedStyle(x);
        if (s.display === 'none' || s.visibility === 'hidden') return false;
        if (Number(s.opacity) < 0.6 || s.clipPath === 'inset(50%)')
          return false;
      }
      return true;
    };
    /** Cuánto se meten una en otra, a lo ancho y a lo alto. */
    const cruce = (a: Caja, b: Caja) =>
      Math.min(
        Math.min(a.right, b.right) - Math.max(a.left, b.left),
        Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top),
      );
    const mal = new Set<string>();
    const fijo = [
      ...document.querySelectorAll<HTMLElement>('[data-fijo], [data-cine]'),
    ].findLast((f) => {
      const { top, bottom } = f.getBoundingClientRect();
      return top <= innerHeight * 0.3 && bottom > innerHeight * 0.3;
    })!;

    const textos: { e: Element; texto: string; caja: Caja }[] = [];
    const nodos = document.createTreeWalker(fijo, NodeFilter.SHOW_TEXT);
    while (nodos.nextNode()) {
      const nodo = nodos.currentNode;
      const e = nodo.parentElement!;
      const texto = nodo.textContent!.trim();
      if (!texto || e.closest('[data-fuera], .oculto') || !seVe(e)) continue;
      const rango = document.createRange();
      rango.selectNodeContents(nodo);
      // El renglón es más alto que la letra: se cuenta solo la letra.
      const aire = getComputedStyle(e).fontFamily.startsWith('Jersey')
        ? 0.22
        : 0.14;
      for (const r of rango.getClientRects()) {
        if (r.width < 2) continue;
        const { left, right } = r;
        const caja = {
          left,
          right,
          top: r.top + r.height * aire,
          bottom: r.bottom - r.height * aire,
        };
        textos.push({ e, texto, caja });
      }
    }
    if (!textos.length) mal.add('no se ve ningún texto');

    const capas = Object.entries({
      'Volver arriba': '[data-volver][data-visible]',
      'la barra': '[data-barra]:not([data-oculta])',
      'la captura': '[data-fijo] .escena, [data-pantalla]',
    }).flatMap(([nombre, selector]) =>
      [...document.querySelectorAll(selector)]
        .filter(seVe)
        .map((e) => ({ nombre, e, caja: e.getBoundingClientRect() })),
    );
    const suelo = Math.min(innerHeight, fijo.getBoundingClientRect().bottom);
    for (const [i, { e, texto, caja }] of textos.entries()) {
      if (caja.left < -1 || caja.right > innerWidth + 1) {
        mal.add(`"${texto}" se sale por un lado`);
      }
      if (caja.top < -1 || caja.bottom > suelo + 1) {
        mal.add(`"${texto}" se corta arriba o abajo`);
      }
      for (const capa of capas) {
        const suya = capa.nombre === 'la captura' && !fijo.contains(capa.e);
        if (!suya && !capa.e.contains(e) && cruce(caja, capa.caja) > 2) {
          mal.add(`${capa.nombre} tapa "${texto}"`);
        }
      }
      for (const otro of textos.slice(i + 1)) {
        if (e.contains(otro.e) || otro.e.contains(e)) continue;
        if (cruce(caja, otro.caja) > 2) {
          mal.add(`"${texto}" y "${otro.texto}" se enciman`);
        }
      }
    }
    if (document.documentElement.scrollWidth > innerWidth) {
      mal.add('la página se desborda a lo ancho');
    }
    return [...mal];
  });

for (const [nombre, width, height] of TAMANOS) {
  test.describe(`${nombre}, ${width}x${height}`, () => {
    test.use({ viewport: { width, height }, reducedMotion: 'reduce' });
    for (const locale of ['es-PE', 'en-US']) {
      test.describe(locale, () => {
        test.use({ locale });
        test('la landing se lee entera', async ({ page }) => {
          await page.goto('/');
          // El correo más largo que se espera poner.
          await page.evaluate(() => {
            const correo = document.querySelector('[data-etapa] .correo')!;
            const largo = 'nombreapellidoapellido@example.com';
            const hoja = document.createTreeWalker(
              correo,
              NodeFilter.SHOW_TEXT,
              (n) =>
                n.textContent!.includes('@')
                  ? NodeFilter.FILTER_ACCEPT
                  : NodeFilter.FILTER_SKIP,
            );
            hoja.nextNode()!.textContent = largo;
          });
          for (const [parada, y] of await paradas(page)) {
            await page.evaluate(
              (top) => scrollTo({ top, behavior: 'instant' }),
              y,
            );
            await expect
              .soft(async () => expect(await revisar(page)).toEqual([]), parada)
              .toPass({ timeout: 5_000 });
          }
        });

        test('el cine se lee entero', async ({ page }) => {
          await page.goto('/projects');
          for (const pagina of ['primera', 'segunda']) {
            await expect
              .soft(async () => expect(await revisar(page)).toEqual([]), pagina)
              .toPass({ timeout: 5_000 });
            await page.keyboard.press('ArrowRight');
          }
        });
      });
    }
  });
}

test('el menú entra completo en un celular echado', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 300 });
  await page.goto('/projects');
  await page.locator('[data-abrir-menu]').click();
  for (const enlace of await page.locator('#menu a').all()) {
    await expect(enlace).toBeInViewport({ ratio: 1 });
  }
});

/** Nadie baja y gira en el mismo cuadro: el navegador avisa en el siguiente. */
const unCuadro = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((listo) =>
        requestAnimationFrame(() => requestAnimationFrame(() => listo())),
      ),
  );

test.describe('al girar', () => {
  test.use({ reducedMotion: 'reduce', locale: 'es-PE' });
  for (const [nombre, width, height] of [
    ['celular', 412, 840],
    ['tableta', 820, 1180],
  ] as const) {
    test(`se sigue en la misma parte de la landing, en ${nombre}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      for (const selector of [
        '[data-nivel] >> nth=1',
        '#eva',
        '[data-etapa] >> nth=2',
        '[data-etapa] >> nth=-1',
      ]) {
        const [parada] = (await paradas(page)).filter(([n]) =>
          selector.includes('nivel')
            ? n === 'nivel 2'
            : selector === '#eva'
              ? n === 'eva'
              : n === (selector.endsWith('-1') ? 'etapa 4' : 'etapa 2'),
        );
        await page.evaluate(
          (top) => scrollTo({ top, behavior: 'instant' }),
          parada![1],
        );
        const aqui = page.locator(selector);
        const opacidad = () =>
          aqui.evaluate((e) => {
            const { top, bottom } = e.getBoundingClientRect();
            const dentro = top < innerHeight / 2 && bottom > innerHeight / 2;
            return dentro ? Number(getComputedStyle(e).opacity) : 0;
          });
        await unCuadro(page);
        await expect.poll(opacidad, selector).toBeGreaterThan(0.9);
        await page.setViewportSize({ width: height, height: width });
        await unCuadro(page);
        await expect.poll(opacidad, `${selector}, echado`).toBeGreaterThan(0.9);
        // En dos pasos, como lo avisan algunos celulares.
        await page.setViewportSize({ width, height: width });
        await page.setViewportSize({ width, height });
        await unCuadro(page);
        await expect.poll(opacidad, `${selector}, de pie`).toBeGreaterThan(0.9);
      }
    });
  }

  for (const ruta of ['/', '/projects', '/projects/epla']) {
    test(`la escena de ${ruta} se ajusta`, async ({ page }) => {
      await page.setViewportSize({ width: 412, height: 840 });
      await page.goto(ruta);
      const lienzo = page.locator('canvas:visible').first();
      await expect(lienzo).toBeVisible();
      for (const [ancho, alto] of [
        [840, 412],
        [412, 840],
      ] as const) {
        await page.setViewportSize({ width: ancho, height: alto });
        await expect
          .poll(() =>
            lienzo.evaluate((c: HTMLCanvasElement) => {
              const { width, height } = c.getBoundingClientRect();
              return Math.abs(c.width / c.height / (width / height) - 1);
            }),
          )
          .toBeLessThan(0.02);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        ).toBeLessThanOrEqual(0);
      }
    });
  }
});
