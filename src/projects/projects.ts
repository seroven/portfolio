import { PRODUCTION } from '../deployment';
import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';
import { ENVIRONMENTS } from '../environments/base';
import { PIECE_NAMES } from './architecture';
import type { Language } from '../i18n/languages';
import { DATA } from './data';
import { dataSchema, type ProjectData, type ProjectTexts } from './schema';
import {
  posterOf,
  checkProjects,
  unconfirmed,
  untranslated,
  type Folder,
} from './review';

const images = import.meta.glob<{ default: ImageMetadata }>(
  '../content/projects/*/media/*.{avif,jpg,png,webp}',
  { eager: true },
);
const videos = import.meta.glob<string>(
  '../content/projects/*/media/*.{mp4,webm}',
  { eager: true, query: '?url', import: 'default' },
);

export interface Project extends Omit<ProjectData, 'videos' | 'screenshots'> {
  id: string;
  texts: Record<Language, ProjectTexts>;
  /** `null` mientras no exista el archivo. */
  videos: {
    device: 'browser' | 'phone';
    video: string | null;
    cover: ImageMetadata | null;
  }[];
  screenshots: {
    feature: number;
    device: 'browser' | 'phone';
    image: ImageMetadata | null;
  }[];
}

const route = (id: string, file: string) =>
  `../content/projects/${id}/media/${file}`;
const image = (id: string, file: string | null) =>
  file === null ? null : images[route(id, file)]!.default;

async function read(): Promise<Project[]> {
  const texts = new Map(
    (await getCollection('texts')).map(({ id, data }) => [id, data]),
  );
  const errors: string[] = [];
  for (const [id, data] of Object.entries(DATA)) {
    for (const { path, message } of dataSchema.safeParse(data).error?.issues ??
      []) {
      errors.push(`${id}: data.ts, ${path.join('.')}: ${message}`);
    }
  }

  const ids = new Set([
    ...Object.keys(DATA),
    ...[...texts.keys()].map((id) => id.split('/')[0]!),
  ]);
  const media = Object.keys({ ...images, ...videos });
  const folders = [...ids].map((id): Folder => ({
    id,
    data: DATA[id],
    es: texts.get(`${id}/es`),
    en: texts.get(`${id}/en`),
    media: media
      .filter((m) => m.startsWith(route(id, '')))
      .map((m) => m.slice(route(id, '').length)),
  }));
  // Con datos mal formados, revisar lo demás solo confundiría.
  if (!errors.length) {
    errors.push(
      ...checkProjects(folders, {
        environments: Object.keys(ENVIRONMENTS),
        pieces: PIECE_NAMES,
      }),
    );
  }
  // Al preparar producción se pone esta variable: ver docs/contenido.md.
  if (PRODUCTION) {
    errors.push(...unconfirmed(folders));
  }
  if (errors.length) {
    throw new Error(
      `Hay errores en src/content/projects:\n${errors.map((e) => `  - ${e}`).join('\n')}`,
    );
  }

  const missing = folders.flatMap(({ id, es, en }) => {
    const count = untranslated(es, en);
    return count ? [`${id} ${count}`] : [];
  });
  if (missing.length) {
    console.warn(`Textos sin traducir al inglés: ${missing.join(', ')}.`);
  }

  return Object.entries(DATA).map(([id, data]) => ({
    ...data,
    id,
    texts: { es: texts.get(`${id}/es`)!, en: texts.get(`${id}/en`)! },
    videos: data.videos.map(({ device, file }) => ({
      device,
      video: file && videos[route(id, file)]!,
      cover: image(id, file && posterOf(file)),
    })),
    screenshots: data.screenshots.map(({ feature, device, file }) => ({
      feature,
      device,
      image: image(id, file),
    })),
  }));
}

let projects: Promise<Project[]> | undefined;

/** Todos los proyectos, en orden y ya revisados. Si algo falla, no compila. */
export const getProjects = () => (projects ??= read());
