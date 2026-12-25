import { defineConfig } from 'astro/config';

export default defineConfig({
  // El dominio, para las direcciones que se comparten. Ver `.env.example`.
  site: process.env.SITIO_URL || undefined,
  output: 'static',
});
