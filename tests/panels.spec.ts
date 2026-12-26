import { expect, test, type Page } from '@playwright/test';
import { data as epla } from '../src/content/projects/epla/data';
import { data as fbs } from '../src/content/projects/fbs/data';
import { data as eva } from '../src/content/projects/eva/data';
import { data as seima } from '../src/content/projects/seima/data';
import { data as taskia } from '../src/content/projects/taskia/data';
import { resize } from './support/window';

test.use({ locale: 'es-PE' });

const MAIN_PROJECTS = Object.entries({ epla, fbs, eva, seima, taskia });
const panel = (page: Page, id: string) => page.locator(`[data-panel="${id}"]`);

/** Pone la lámina en su sitio, o la pasa tantos altos de pantalla. */
const goToPage = (page: Page, id: string, pass = 0) =>
  page.evaluate(
    ([id, pass]) => {
      const { top } = document.getElementById(id)!.getBoundingClientRect();
      scrollTo({
        top: scrollY + top + pass * innerHeight,
        behavior: 'instant',
      });
    },
    [id, pass] as const,
  );
const opacityValue = (page: Page, id: string, part: string) =>
  panel(page, id)
    .locator(part)
    .evaluate((e) => Number(getComputedStyle(e).opacity));

test('las láminas salen del contenido, en orden', async ({ page }) => {
  await page.goto('/');
  const ids = await page
    .locator('[data-panel]')
    .evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.panel));
  expect(ids).toEqual(MAIN_PROJECTS.map(([id]) => id));

  for (const [id, { name, technologies, links }] of MAIN_PROJECTS) {
    const isPresent = panel(page, id);
    await expect(isPresent.getByRole('heading', { level: 3 })).toHaveText(name);
    await expect(isPresent.getByRole('listitem')).toHaveText(technologies);
    // Los enlaces externos van en la ficha.
    const targets = await isPresent
      .locator('a')
      .evaluateAll((l) => l.map((a) => a.getAttribute('href')));
    expect(new Set(targets.filter((d) => d !== '/projects'))).toEqual(
      new Set([`/projects/${id}`]),
    );
    for (const { url } of links) expect(targets).not.toContain(url);
  }
  await expect(page.locator('[data-panel] a[href="/projects"]')).toHaveCount(1);
});

test('al bajar cambia el texto y el botón no se mueve', async ({ page }) => {
  await page.goto('/');
  await goToPage(page, 'epla');
  const button = panel(page, 'epla').getByRole('link', {
    name: 'Ver proyecto EPLA',
  });
  await expect(button).toBeInViewport({ ratio: 1 });
  await expect.poll(() => opacityValue(page, 'epla', '.first')).toBe(1);
  const before = await button.boundingBox();

  await goToPage(page, 'epla', 0.8);
  await expect.poll(() => opacityValue(page, 'epla', '.second')).toBe(1);
  await expect.poll(() => opacityValue(page, 'epla', '.first')).toBe(0);
  expect(await button.boundingBox()).toEqual(before);
});

for (const amount of [4, 5]) {
  test(`con ${amount} láminas cada una tapa a la anterior`, async ({
    page,
  }) => {
    await page.goto(`/lab/panels/${amount}`);
    const ids = MAIN_PROJECTS.slice(0, amount).map(([id]) => id);
    await expect(page.locator('[data-panel]')).toHaveCount(amount);
    for (const id of ids) {
      await goToPage(page, id);
      const above = await page.evaluate(
        () =>
          document
            .elementFromPoint(innerWidth / 2, innerHeight / 2)
            ?.closest<HTMLElement>('[data-panel]')?.dataset.panel,
      );
      expect(above).toBe(id);
    }
    // El botón del final sale en la última, sean cuantas sean.
    await expect(
      panel(page, ids.at(-1)!).getByRole('link', { name: 'Ver todos' }),
    ).toBeInViewport();
    await expect(page.getByRole('link', { name: 'Ver todos' })).toHaveCount(1);
  });
}

test('la nota de datos ficticios sale donde corresponde', async ({ page }) => {
  const note = '[data-sample]';
  await page.goto('/lab/panels/5');
  for (const [id, amount] of [
    ['epla', 1],
    ['fbs', 1],
    ['eva', 1],
    ['seima', 0],
    ['taskia', 1],
  ] as const) {
    await expect(panel(page, id).locator(note), id).toHaveCount(amount);
  }
  await page.goto('/lab/cinema/7');
  await expect(page.locator(`${note}:visible`)).toHaveCount(1);
  await page.locator('[data-row="seima"]').focus();
  await expect(page.locator(`${note}:visible`)).toHaveCount(0);
});

for (const [width, height] of [
  [1366, 768],
  [1920, 960],
  [412, 839],
  [360, 640],
  [320, 568],
  [844, 390],
] as const) {
  test(`la nota va debajo de la ventana a ${width} × ${height}`, async ({
    page,
  }) => {
    await resize(page, width, height);
    await page.goto('/lab/panels/5');
    for (const id of ['epla', 'fbs', 'eva']) {
      await goToPage(page, id, 0.3);
      // La ventana entra girada: se mide cuando llega a su sitio.
      const places = () =>
        panel(page, id)
          .locator('.middle')
          .evaluate((e) => {
            const [note, frame] = ['[data-sample]', '.device-browser'].map(
              (selector) => e.querySelector(selector)!.getBoundingClientRect(),
            );
            return {
              gap: Math.round(note!.top - frame!.bottom),
              // Si la ventana es más angosta que ella, se corre para no salirse.
              aligned:
                Math.abs(note!.left - frame!.left) < 1.5 ||
                frame!.width < note!.width,
              fits:
                note!.bottom <= innerHeight &&
                note!.left >= 0 &&
                note!.right <= innerWidth,
            };
          });
      await expect
        .poll(places, { message: id })
        .toEqual({ gap: 10, aligned: true, fits: true });
    }
  });
}

test('solo se reproduce el video de la lámina que se ve', async ({ page }) => {
  await page.goto('/lab/panels/5');
  const running = () =>
    page
      .locator('video')
      .evaluateAll((l) => [
        ...new Set(
          l
            .filter((v) => !(v as HTMLVideoElement).paused)
            .map((v) => v.closest<HTMLElement>('[data-panel]')!.dataset.panel),
        ),
      ]);
  for (const id of ['epla', 'eva', 'taskia', 'fbs']) {
    await goToPage(page, id, 0.4);
    await expect.poll(running).toEqual([id]);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await goToPage(page, 'epla', 0.4);
  await expect.poll(running).toEqual([]);
});

for (const [from, choose] of [
  ['el nombre', 'h3 a'],
  ['la imagen', '.middle'],
  ['el botón', '.actions a'],
] as const) {
  test(`se entra desde ${from} y se vuelve al mismo lugar`, async ({
    page,
  }) => {
    await page.goto('/');
    await goToPage(page, 'eva', 0.3);
    // Mientras la imagen entra, Playwright movería la página para alcanzarla.
    await expect
      .poll(() =>
        panel(page, 'eva')
          .locator('.middle')
          .evaluate((e) => e.getAnimations().length),
      )
      .toBe(0);
    expect(await opacityValue(page, 'eva', '.middle')).toBe(1);
    const before = await page.evaluate(() => scrollY);
    await panel(page, 'eva').locator(choose).first().click();
    await expect(page).toHaveURL('/projects/eva');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('EVA');
    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect
      .poll(() => page.evaluate(() => Math.round(scrollY)))
      .toBe(Math.round(before));
    await page.waitForFunction(
      () => !document.querySelector('[data-outgoing]'),
    );
    // Ya estaba en su sitio: no vuelve a entrar.
    expect(await opacityValue(page, 'eva', '.middle')).toBe(1);
  });
}

test('con el teclado se llega a cada proyecto y se ve cuál es', async ({
  page,
}) => {
  await page.goto('/');
  await goToPage(page, 'taskia');
  await panel(page, 'taskia').locator('.actions a').first().focus();
  await page.keyboard.press('Shift+Tab');
  await expect(
    panel(page, 'seima').getByRole('link', { name: 'Ver proyecto SEIMA' }),
  ).toBeFocused();
  // La anterior estaba tapada: la página va hasta ella.
  await expect
    .poll(() =>
      panel(page, 'seima').evaluate((e) =>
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
    await resize(page, width, height);
    for (const [id] of MAIN_PROJECTS) {
      await goToPage(page, id);
      await expect(panel(page, id)).toHaveAttribute('data-here');
      const m = await panel(page, id).evaluate((e) => {
        const box = (s: string) => e.querySelector(s)!.getBoundingClientRect();
        const parts = [
          ...e.querySelectorAll('h3 a, h4, p, strong, .tag, .button, .scene'),
        ].map((x) => x.getBoundingClientRect());
        const figures = [...e.querySelectorAll('.stats strong')].map((x) => {
          const rangeOf = document.createRange();
          rangeOf.selectNodeContents(x);
          return rangeOf.getBoundingClientRect();
        });
        const [buttons, middle] = [box('.actions'), box('.scene')];
        return {
          rightSide: Math.max(...parts.map((c) => c.right)) - innerWidth,
          below:
            Math.max(...parts.map((c) => c.bottom)) -
            e.querySelector('[data-fixed]')!.getBoundingClientRect().bottom,
          onTop:
            innerWidth > 800
              ? Math.max(
                  ...[...e.querySelectorAll('.column p, h3 a')].map(
                    (p) => p.getBoundingClientRect().right,
                  ),
                ) - middle.left
              : buttons.bottom - middle.top,
          figures: Math.max(
            -1,
            ...figures.slice(1).map((c, i) => figures[i]!.right - c.left),
          ),
          text: Math.max(
            ...[...e.querySelectorAll('.button')].map(
              (x) => x.scrollWidth - x.clientWidth,
            ),
          ),
          width: middle.width / innerWidth,
        };
      });
      const where = `${id}, ${width}x${height}`;
      expect.soft(m.rightSide, where).toBeLessThanOrEqual(0);
      expect.soft(m.below, where).toBeLessThanOrEqual(0);
      expect.soft(m.onTop, where).toBeLessThanOrEqual(0);
      expect.soft(m.figures, where).toBeLessThanOrEqual(0);
      expect.soft(m.text, where).toBeLessThanOrEqual(0);
      expect.soft(m.width, where).toBeGreaterThan(0.3);
    }
  }
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('se leen todos los textos y se puede entrar', async ({ page }) => {
    await page.goto('/');
    for (const [id, { name }] of MAIN_PROJECTS) {
      const isPresent = panel(page, id);
      expect(await opacityValue(page, id, '.second')).toBe(1);
      await isPresent
        .getByRole('link', { name: `Ver proyecto ${name}` })
        .hover();
    }
  });
});
