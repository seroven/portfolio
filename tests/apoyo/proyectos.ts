import { readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import type { Datos } from '../../src/proyectos/esquema';

const CARPETA = 'src/content/proyectos';

/**
 * Los proyectos que existen, en orden. Uno nuevo entra solo a las pruebas.
 */
export const PROYECTOS = (
  await Promise.all(
    readdirSync(CARPETA).map(async (id) => {
      const archivo = pathToFileURL(`${CARPETA}/${id}/datos.ts`).href;
      const { datos } = (await import(archivo)) as { datos: Datos };
      return { id, datos };
    }),
  )
).sort((a, b) => a.datos.orden - b.datos.orden);

export const IDS = PROYECTOS.map(({ id }) => id);
/** Todas las páginas que se publican. */
export const RUTAS = [
  '/',
  '/projects',
  ...IDS.map((id) => `/projects/${id}`),
  '/no-existe',
];
