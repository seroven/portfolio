import { expect, test } from '@playwright/test';
import { IDS, PROJECTS, ROUTES } from './support/projects';

const VISIBLE = ROUTES.filter((route) => route !== '/no-existe');

test('cada página tiene su título, su descripción y su imagen', async ({
  request,
  page,
}) => {
  const distinct = {
    title: new Set(),
    description: new Set(),
    image: new Set(),
  };
  for (const route of VISIBLE) {
    await page.setContent(await (await request.get(route)).text());
    const goal = (name: string) =>
      page
        .locator(`meta[property="${name}"], meta[name="${name}"]`)
        .getAttribute('content');
    const title = await goal('og:title');
    const description = (await goal('description'))!;
    const image = (await goal('og:image'))!;
    expect(title).toContain('Sebastián Rodríguez');
    expect(description).not.toMatch(/pendiente/i);
    // Más larga, los buscadores la cortan.
    expect(description.length, description).toBeLessThanOrEqual(200);

    const file = await request.get(new URL(image, 'http://x').pathname);
    const data = await file.body();
    // El tamaño va en la cabecera del PNG.
    expect([data.readUInt32BE(16), data.readUInt32BE(20)]).toEqual([1200, 630]);
    // WhatsApp no muestra imágenes pesadas.
    expect(data.length).toBeLessThan(300_000);
    distinct.title.add(title);
    distinct.description.add(description);
    distinct.image.add(image);
  }
  expect(Object.values(distinct).map(({ size }) => size)).toEqual([
    VISIBLE.length,
    VISIBLE.length,
    VISIBLE.length,
  ]);
});

test('fuera de producción ninguna página sale en buscadores', async ({
  request,
}) => {
  for (const route of [...ROUTES, '/lab']) {
    const html = await (await request.get(route)).text();
    expect(html, route).toContain('<meta name="robots" content="noindex">');
  }
});

test('los datos estructurados dicen quién y qué', async ({ page }) => {
  const sheet = async (route: string) => {
    await page.goto(route);
    const text = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    return JSON.parse(text!) as Record<string, unknown>;
  };
  expect(await sheet('/')).toMatchObject({
    '@type': 'ProfilePage',
    mainEntity: { '@type': 'Person', name: 'Sebastián Rodríguez' },
  });
  const [{ id, data }] = PROJECTS as [(typeof PROJECTS)[0]];
  expect(await sheet(`/projects/${id}`)).toMatchObject({
    '@type': 'CreativeWork',
    name: data.name,
  });
});

test('el mapa del sitio lista lo publicado, y el ícono existe', async ({
  request,
}) => {
  const map = await (await request.get('/sitemap.xml')).text();
  const routes = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    ([, url]) => new URL(url!, 'http://x').pathname,
  );
  expect(routes).toEqual([
    '/',
    '/projects',
    ...IDS.map((id) => `/projects/${id}`),
  ]);
  for (const file of ['/robots.txt', '/favicon.svg', '/apple-touch-icon.png']) {
    expect((await request.get(file)).ok(), file).toBe(true);
  }
});
