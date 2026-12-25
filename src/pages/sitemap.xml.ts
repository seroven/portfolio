import type { APIRoute } from 'astro';
import { completa } from '../buscadores/direcciones';
import { obtenerProyectos } from '../proyectos/proyectos';

export const GET: APIRoute = async () => {
  const proyectos = await obtenerProyectos();
  const rutas = [
    '/',
    '/projects',
    ...proyectos.map((p) => `/projects/${p.id}`),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rutas.map((ruta) => `  <url><loc>${completa(ruta)}</loc></url>`).join('\n')}
</urlset>
`,
    { headers: { 'content-type': 'application/xml' } },
  );
};
