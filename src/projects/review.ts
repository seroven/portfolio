import {
  FEATURES,
  MAX_MAIN,
  type ProjectData,
  type ProjectTexts,
} from './schema.ts';

/** Lo que hay en la carpeta de un proyecto. */
export interface Folder {
  id: string;
  data?: ProjectData;
  es?: ProjectTexts;
  en?: ProjectTexts;
  /** Nombres de los archivos de `media/`. */
  media: string[];
}

/** Lo que el sitio sabe dibujar. */
export interface Available {
  environments: string[];
  pieces: string[];
}

/** Nombre de la imagen que se ve antes de que un video cargue. */
export const posterOf = (video: string) => video.replace(/\.\w+$/, '.webp');

function checkMedia({ data, media }: Folder & { data: ProjectData }) {
  const videos = data.videos.flatMap(({ file }) => file ?? []);
  const screenshots = data.screenshots.flatMap(({ file }) => file ?? []);
  return [...videos, ...videos.map(posterOf), ...screenshots]
    .filter((file) => !media.includes(file))
    .map((file) => `falta el archivo media/${file}`);
}

function checkMap({ map }: ProjectData, { pieces }: Available) {
  const ids = map.islands.map(({ id }) => id);
  const routes = [...map.steps.flat(), ...(map.connections ?? [])];
  return [
    ...ids
      .filter((id, i) => ids.indexOf(id) !== i)
      .map((id) => `la isla "${id}" está repetida`),
    ...new Set(
      routes
        .flat()
        .filter((id) => !ids.includes(id))
        .map((id) => `una ruta usa la isla "${id}", que no existe`),
    ),
    ...map.islands
      .filter(({ piece }) => !pieces.includes(piece))
      .map(({ piece }) => `la pieza "${piece}" no existe`),
  ];
}

function checkTexts(language: string, texts: ProjectTexts, data: ProjectData) {
  const errors: string[] = [];
  const ids = data.map.islands.map(({ id }) => id);
  const written = Object.keys(texts.islands);
  for (const id of ids) {
    if (!written.includes(id)) errors.push(`falta la isla "${id}"`);
  }
  for (const id of written) {
    if (!ids.includes(id)) errors.push(`sobra la isla "${id}"`);
  }
  for (const [list, count] of [
    ['steps', data.map.steps.length],
    ['videos', data.videos.length],
    ['screenshots', data.screenshots.length],
  ] as const) {
    const available = texts[list].length;
    if (available !== count) {
      errors.push(`${list}: hay ${available} y en data.ts hay ${count}`);
    }
  }
  const features = texts.features.map((_, i) => i + 1);
  if (data.kind === 'secondary' && features.length > FEATURES.min) {
    errors.push(`features: un proyecto secundario lleva ${FEATURES.min}`);
  }
  for (const n of features) {
    if (!data.screenshots.some(({ feature }) => feature === n)) {
      errors.push(`la función ${n} no tiene ninguna captura`);
    }
  }
  for (const { feature } of data.screenshots) {
    if (!features.includes(feature)) {
      errors.push(
        `una captura acompaña a la función ${feature}, que no existe`,
      );
    }
  }
  return errors.map((error) => `${language}.md: ${error}`);
}

/** Lo que un solo archivo no puede comprobar. Devuelve todos los errores. */
export function checkProjects(folders: Folder[], available: Available) {
  const errors: string[] = [];
  const mains: string[] = [];
  const environments = new Map<string, string>();
  const orders = new Map<number, string>();

  for (const folder of folders) {
    const { id, data, es, en } = folder;
    const ownErrors: string[] = [];
    if (!/^[a-z][a-z0-9-]*$/.test(id)) {
      ownErrors.push('la carpeta debe ir en minúsculas y sin espacios');
    }
    for (const [file, contents] of [
      ['data.ts', data],
      ['es.md', es],
      ['en.md', en],
    ] as const) {
      if (!contents) ownErrors.push(`falta el archivo ${file}`);
    }

    if (data) {
      const { environment, order, kind } = data;
      if (!available.environments.includes(environment)) {
        ownErrors.push(`el ambiente "${environment}" no existe`);
      }
      if (orders.has(order)) {
        ownErrors.push(`repite el orden ${order} de ${orders.get(order)}`);
      }
      orders.set(order, id);
      if (kind === 'main') {
        mains.push(id);
        if (environments.has(environment)) {
          ownErrors.push(
            `repite el ambiente "${environment}" de ${environments.get(environment)}, y los dos son principales`,
          );
        }
        environments.set(environment, id);
      }
      ownErrors.push(
        ...checkMap(data, available),
        ...checkMedia({ ...folder, data }),
        ...(es ? checkTexts('es', es, data) : []),
        ...(en ? checkTexts('en', en, data) : []),
      );
    }
    if (es && en) {
      for (const list of ['decisions', 'stats'] as const) {
        if (es[list].length !== en[list].length) {
          ownErrors.push(`${list}: no hay la misma cantidad en es.md y en.md`);
        }
      }
    }
    errors.push(...ownErrors.map((error) => `${id}: ${error}`));
  }

  if (mains.length > MAX_MAIN) {
    errors.push(
      `hay ${mains.length} proyectos principales, máximo ${MAX_MAIN}: ${mains.join(', ')}`,
    );
  }
  return errors;
}

const empty = (value: unknown) => value === null || value === undefined;

/** Cuántos textos están en español y todavía no en inglés. */
export function untranslated(es: unknown, en: unknown): number {
  if (typeof es !== 'object' || es === null) {
    return !empty(es) && empty(en) ? 1 : 0;
  }
  const other = (en ?? {}) as Record<string, unknown>;
  return Object.entries(es).reduce(
    (total, [key, value]) => total + untranslated(value, other[key]),
    0,
  );
}

/** Los campos vacíos, con su lugar: `steps.2`. */
function emptyFields(value: unknown, place: string[] = []): string[] {
  if (empty(value)) return [place.join('.')];
  if (typeof value !== 'object') return [];
  return Object.entries(value!).flatMap(([key, inner]) =>
    emptyFields(inner, [...place, key]),
  );
}

/** Lo que en el sitio sale marcado como pendiente. Con algo así no se publica. */
export const unfinished = (folders: Folder[]) =>
  folders.flatMap(({ id, data, es, en }) =>
    Object.entries({ es, en, data }).flatMap(([part, value]) =>
      emptyFields(value).map((field) => `${id}: falta ${part}.${field}`),
    ),
  );
