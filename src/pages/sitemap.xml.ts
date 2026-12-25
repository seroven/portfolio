import type { APIRoute } from 'astro';
import { whole } from '../seo/addresses';
import { getProjects } from '../projects/projects';

export const GET: APIRoute = async () => {
  const projects = await getProjects();
  const routes = [
    '/',
    '/projects',
    ...projects.map((p) => `/projects/${p.id}`),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((route) => `  <url><loc>${whole(route)}</loc></url>`).join('\n')}
</urlset>
`,
    { headers: { 'content-type': 'application/xml' } },
  );
};
