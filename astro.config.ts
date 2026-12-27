import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { previewHeaders, writeHeaders } from './scripts/headers';

export default defineConfig({
  // El dominio, para las direcciones que se comparten. Ver `.env.example`.
  site: process.env.SITE_URL || undefined,
  output: 'static',
  // La vista previa, que usan las pruebas, lleva la misma seguridad.
  server: ({ command }) => ({
    headers: command === 'preview' ? previewHeaders('dist') : {},
  }),
  integrations: [
    {
      name: 'headers',
      hooks: {
        'astro:build:done': ({ dir }) => writeHeaders(fileURLToPath(dir)),
      },
    },
  ],
});
