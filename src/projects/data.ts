import type { ProjectData } from './schema';

const modules = import.meta.glob<{ data: ProjectData }>(
  '../content/projects/*/data.ts',
  { eager: true },
);

/**
 * Los datos de cada proyecto por su id, que es el nombre de su carpeta, en
 * orden. Sirve también en el navegador: no lleva textos ni medios.
 */
export const DATA: Record<string, ProjectData> = Object.fromEntries(
  Object.entries(modules)
    .map(([route, { data }]) => [route.split('/').at(-2)!, data] as const)
    .sort(([, a], [, b]) => a.order - b.order),
);
