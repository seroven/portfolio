import type { Datos } from './esquema';

const modulos = import.meta.glob<{ datos: Datos }>(
  '../content/proyectos/*/datos.ts',
  { eager: true },
);

/**
 * Los datos de cada proyecto por su id, que es el nombre de su carpeta, en
 * orden. Sirve también en el navegador: no lleva textos ni medios.
 */
export const DATOS: Record<string, Datos> = Object.fromEntries(
  Object.entries(modulos)
    .map(([ruta, { datos }]) => [ruta.split('/').at(-2)!, datos] as const)
    .sort(([, a], [, b]) => a.orden - b.orden),
);
