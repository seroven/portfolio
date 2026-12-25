import type { APIRoute } from 'astro';
import { completa, DOMINIO } from '../buscadores/direcciones';

// En pruebas no se bloquea la lectura: el buscador debe poder leer `noindex`.
export const GET: APIRoute = () =>
  new Response(
    ['User-agent: *', 'Allow: /']
      .concat(DOMINIO ? ['', `Sitemap: ${completa('/sitemap.xml')}`] : [])
      .join('\n') + '\n',
  );
