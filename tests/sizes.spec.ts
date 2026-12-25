import { expect, test, type Page } from '@playwright/test';

/*
 * Ningún texto se corta, se encima ni queda tapado. Cada prueba fija su propio
 * tamaño, así que basta con pasarlas una vez.
 */
test.skip(({ isMobile }) => isMobile, 'El tamaño lo pone cada prueba');

const SIZES = [
  ['celular chico', 320, 640],
  ['phone', 360, 640],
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
const stops = (page: Page) =>
  page.evaluate(() => {
    const above = (s: string) =>
      document.querySelector(s)!.getBoundingClientRect().top + scrollY;
    const level = above('#skills');
    const experience = above('#experience');
    const stages = document.querySelectorAll('[data-stage]').length - 1;
    const stretch = (above('#contact') - experience) / stages;
    return [
      ['cover', 0],
      ...Array.from({ length: 5 }, (_, i) => [
        `nivel ${i + 1}`,
        level * (i + 1),
      ]),
      ['bridge', above('#projects')],
      ...[...document.querySelectorAll('[data-panel]')].flatMap((l) => [
        [l.id, above(`#${l.id}`) + innerHeight * 0.1],
        [`${l.id}, segundo texto`, above(`#${l.id}`) + innerHeight * 0.8],
      ]),
      ...Array.from({ length: stages + 1 }, (_, i) => [
        `etapa ${i}`,
        experience + stretch * i,
      ]),
    ] as [string, number][];
  });

/** Lo que está mal en lo que se ve ahora, en palabras. */
const check = (page: Page) =>
  page.evaluate(() => {
    type Box = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;
    const isSeen = (e: Element | null): boolean => {
      for (let x = e; x; x = x.parentElement) {
        const s = getComputedStyle(x);
        if (s.display === 'none' || s.visibility === 'hidden') return false;
        if (Number(s.opacity) < 0.6 || s.clipPath === 'inset(50%)')
          return false;
      }
      return true;
    };
    /** Cuánto se meten una en otra, a lo ancho y a lo alto. */
    const crossing = (a: Box, b: Box) =>
      Math.min(
        Math.min(a.right, b.right) - Math.max(a.left, b.left),
        Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top),
      );
    const wrong = new Set<string>();
    const fixed = [
      ...document.querySelectorAll<HTMLElement>('[data-fixed], [data-cinema]'),
    ].findLast((f) => {
      const { top, bottom } = f.getBoundingClientRect();
      return top <= innerHeight * 0.3 && bottom > innerHeight * 0.3;
    })!;

    const texts: { e: Element; text: string; box: Box }[] = [];
    const treeNodes = document.createTreeWalker(fixed, NodeFilter.SHOW_TEXT);
    while (treeNodes.nextNode()) {
      const treeNode = treeNodes.currentNode;
      const e = treeNode.parentElement!;
      const text = treeNode.textContent!.trim();
      if (!text || e.closest('[data-outside], .hidden') || !isSeen(e)) continue;
      const rangeOf = document.createRange();
      rangeOf.selectNodeContents(treeNode);
      // El renglón es más alto que la letra: se cuenta solo la letra.
      const air = getComputedStyle(e).fontFamily.startsWith('Jersey')
        ? 0.22
        : 0.14;
      for (const r of rangeOf.getClientRects()) {
        if (r.width < 2) continue;
        const { left, right } = r;
        const box = {
          left,
          right,
          top: r.top + r.height * air,
          bottom: r.bottom - r.height * air,
        };
        texts.push({ e, text, box });
      }
    }
    if (!texts.length) wrong.add('no se ve ningún texto');

    const layers = Object.entries({
      'Volver arriba': '[data-back][data-visible]',
      'la barra': '[data-bar]:not([data-concealed])',
      'la captura': '[data-fixed] .scene, [data-screen]',
    }).flatMap(([name, selector]) =>
      [...document.querySelectorAll(selector)]
        .filter(isSeen)
        .map((e) => ({ name, e, box: e.getBoundingClientRect() })),
    );
    const ground = Math.min(innerHeight, fixed.getBoundingClientRect().bottom);
    for (const [i, { e, text, box }] of texts.entries()) {
      if (box.left < -1 || box.right > innerWidth + 1) {
        wrong.add(`"${text}" se sale por un lado`);
      }
      if (box.top < -1 || box.bottom > ground + 1) {
        wrong.add(`"${text}" se corta arriba o abajo`);
      }
      for (const layer of layers) {
        const itsOwn = layer.name === 'la captura' && !fixed.contains(layer.e);
        if (!itsOwn && !layer.e.contains(e) && crossing(box, layer.box) > 2) {
          wrong.add(`${layer.name} tapa "${text}"`);
        }
      }
      for (const other of texts.slice(i + 1)) {
        if (e.contains(other.e) || other.e.contains(e)) continue;
        if (crossing(box, other.box) > 2) {
          wrong.add(`"${text}" y "${other.text}" se enciman`);
        }
      }
    }
    if (document.documentElement.scrollWidth > innerWidth) {
      wrong.add('la página se desborda a lo ancho');
    }
    return [...wrong];
  });

for (const [name, width, height] of SIZES) {
  test.describe(`${name}, ${width}x${height}`, () => {
    test.use({ viewport: { width, height }, reducedMotion: 'reduce' });
    for (const locale of ['es-PE', 'en-US']) {
      test.describe(locale, () => {
        test.use({ locale });
        test('la landing se lee entera', async ({ page }) => {
          await page.goto('/');
          // El correo más largo que se espera poner.
          await page.evaluate(() => {
            const email = document.querySelector('[data-stage] .email')!;
            const len = 'nombreapellidoapellido@example.com';
            const paper = document.createTreeWalker(
              email,
              NodeFilter.SHOW_TEXT,
              (n) =>
                n.textContent!.includes('@')
                  ? NodeFilter.FILTER_ACCEPT
                  : NodeFilter.FILTER_SKIP,
            );
            paper.nextNode()!.textContent = len;
          });
          for (const [stop, y] of await stops(page)) {
            await page.evaluate(
              (top) => scrollTo({ top, behavior: 'instant' }),
              y,
            );
            await expect
              .soft(async () => expect(await check(page)).toEqual([]), stop)
              .toPass({ timeout: 5_000 });
          }
        });

        test('el cine se lee entero', async ({ page }) => {
          await page.goto('/projects');
          for (const currentPage of ['first', 'second']) {
            await expect
              .soft(
                async () => expect(await check(page)).toEqual([]),
                currentPage,
              )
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
  await page.locator('[data-open-menu]').click();
  for (const link of await page.locator('#menu a').all()) {
    await expect(link).toBeInViewport({ ratio: 1 });
  }
});

/** Nadie baja y gira en el mismo cuadro: el navegador avisa en el siguiente. */
const oneFrame = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((ready) =>
        requestAnimationFrame(() => requestAnimationFrame(() => ready())),
      ),
  );

test.describe('al girar', () => {
  test.use({ reducedMotion: 'reduce', locale: 'es-PE' });
  for (const [name, width, height] of [
    ['phone', 412, 840],
    ['tableta', 820, 1180],
  ] as const) {
    test(`se sigue en la misma parte de la landing, en ${name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      for (const selector of [
        '[data-level] >> nth=1',
        '#eva',
        '[data-stage] >> nth=2',
        '[data-stage] >> nth=-1',
      ]) {
        const [stop] = (await stops(page)).filter(([n]) =>
          selector.includes('level')
            ? n === 'nivel 2'
            : selector === '#eva'
              ? n === 'eva'
              : n === (selector.endsWith('-1') ? 'etapa 4' : 'etapa 2'),
        );
        await page.evaluate(
          (top) => scrollTo({ top, behavior: 'instant' }),
          stop![1],
        );
        const here = page.locator(selector);
        const opacityValue = () =>
          here.evaluate((e) => {
            const { top, bottom } = e.getBoundingClientRect();
            const inside = top < innerHeight / 2 && bottom > innerHeight / 2;
            return inside ? Number(getComputedStyle(e).opacity) : 0;
          });
        await oneFrame(page);
        await expect.poll(opacityValue, selector).toBeGreaterThan(0.9);
        await page.setViewportSize({ width: height, height: width });
        await oneFrame(page);
        await expect
          .poll(opacityValue, `${selector}, echado`)
          .toBeGreaterThan(0.9);
        // En dos pasos, como lo avisan algunos celulares.
        await page.setViewportSize({ width, height: width });
        await page.setViewportSize({ width, height });
        await oneFrame(page);
        await expect
          .poll(opacityValue, `${selector}, de pie`)
          .toBeGreaterThan(0.9);
      }
    });
  }

  for (const route of ['/', '/projects', '/projects/epla']) {
    test(`la escena de ${route} se ajusta`, async ({ page }) => {
      await page.setViewportSize({ width: 412, height: 840 });
      await page.goto(route);
      const canvas = page.locator('canvas:visible').first();
      await expect(canvas).toBeVisible();
      for (const [width, height] of [
        [840, 412],
        [412, 840],
      ] as const) {
        await page.setViewportSize({ width: width, height: height });
        await expect
          .poll(() =>
            canvas.evaluate((c: HTMLCanvasElement) => {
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
