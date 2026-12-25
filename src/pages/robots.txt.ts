import type { APIRoute } from 'astro';
import { whole, DOMAIN } from '../seo/addresses';

// En pruebas no se bloquea la lectura: el buscador debe poder leer `noindex`.
export const GET: APIRoute = () =>
  new Response(
    ['User-agent: *', 'Allow: /']
      .concat(DOMAIN ? ['', `Sitemap: ${whole('/sitemap.xml')}`] : [])
      .join('\n') + '\n',
  );
