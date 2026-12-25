import { expect, test } from '@playwright/test';
import { IDS, PROYECTOS, RUTAS } from './apoyo/proyectos';

const VISIBLES = RUTAS.filter((ruta) => ruta !== '/no-existe');

test('cada página tiene su título, su descripción y su imagen', async ({
  request,
  page,
}) => {
  const vistos = {
    titulo: new Set(),
    descripcion: new Set(),
    imagen: new Set(),
  };
  for (const ruta of VISIBLES) {
    await page.setContent(await (await request.get(ruta)).text());
    const meta = (nombre: string) =>
      page
        .locator(`meta[property="${nombre}"], meta[name="${nombre}"]`)
        .getAttribute('content');
    const titulo = await meta('og:title');
    const descripcion = (await meta('description'))!;
    const imagen = (await meta('og:image'))!;
    expect(titulo).toContain('Sebastián Rodríguez');
    expect(descripcion).not.toMatch(/pendiente/i);
    // Más larga, los buscadores la cortan.
    expect(descripcion.length, descripcion).toBeLessThanOrEqual(200);

    const archivo = await request.get(new URL(imagen, 'http://x').pathname);
    const datos = await archivo.body();
    // El tamaño va en la cabecera del PNG.
    expect([datos.readUInt32BE(16), datos.readUInt32BE(20)]).toEqual([
      1200, 630,
    ]);
    // WhatsApp no muestra imágenes pesadas.
    expect(datos.length).toBeLessThan(300_000);
    vistos.titulo.add(titulo);
    vistos.descripcion.add(descripcion);
    vistos.imagen.add(imagen);
  }
  expect(Object.values(vistos).map(({ size }) => size)).toEqual([
    VISIBLES.length,
    VISIBLES.length,
    VISIBLES.length,
  ]);
});

test('fuera de producción ninguna página sale en buscadores', async ({
  request,
}) => {
  for (const ruta of [...RUTAS, '/lab']) {
    const html = await (await request.get(ruta)).text();
    expect(html, ruta).toContain('<meta name="robots" content="noindex">');
  }
});

test('los datos estructurados dicen quién y qué', async ({ page }) => {
  const ficha = async (ruta: string) => {
    await page.goto(ruta);
    const texto = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    return JSON.parse(texto!) as Record<string, unknown>;
  };
  expect(await ficha('/')).toMatchObject({
    '@type': 'ProfilePage',
    mainEntity: { '@type': 'Person', name: 'Sebastián Rodríguez' },
  });
  const [{ id, datos }] = PROYECTOS as [(typeof PROYECTOS)[0]];
  expect(await ficha(`/projects/${id}`)).toMatchObject({
    '@type': 'CreativeWork',
    name: datos.nombre,
  });
});

test('el mapa del sitio lista lo publicado, y el ícono existe', async ({
  request,
}) => {
  const mapa = await (await request.get('/sitemap.xml')).text();
  const rutas = [...mapa.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    ([, url]) => new URL(url!, 'http://x').pathname,
  );
  expect(rutas).toEqual([
    '/',
    '/projects',
    ...IDS.map((id) => `/projects/${id}`),
  ]);
  for (const archivo of [
    '/robots.txt',
    '/favicon.svg',
    '/apple-touch-icon.png',
  ]) {
    expect((await request.get(archivo)).ok(), archivo).toBe(true);
  }
});
