import { readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import type { ProjectData } from '../../src/projects/schema';

const FOLDER = 'src/content/projects';

/**
 * Los proyectos que existen, en orden. Uno nuevo entra solo a las pruebas.
 */
export const PROJECTS = (
  await Promise.all(
    readdirSync(FOLDER).map(async (id) => {
      const file = pathToFileURL(`${FOLDER}/${id}/data.ts`).href;
      const { data } = (await import(file)) as { data: ProjectData };
      return { id, data };
    }),
  )
).sort((a, b) => a.data.order - b.data.order);

export const IDS = PROJECTS.map(({ id }) => id);
/** Todas las páginas que se publican. */
export const ROUTES = [
  '/',
  '/projects',
  ...IDS.map((id) => `/projects/${id}`),
  '/no-existe',
];
