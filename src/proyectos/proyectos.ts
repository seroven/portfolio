import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';
import { AMBIENTES } from '../ambientes/base';
import { PIEZAS } from '../ambientes/mapa/piezas';
import type { Idioma } from '../i18n/idiomas';
import { DATOS } from './datos';
import { esquemaDatos, type Datos, type Textos } from './esquema';
import {
  portadaDe,
  revisarProyectos,
  sinConfirmar,
  sinTraducir,
  type Carpeta,
} from './revision';

const imagenes = import.meta.glob<{ default: ImageMetadata }>(
  '../content/proyectos/*/medios/*.{avif,jpg,png,webp}',
  { eager: true },
);
const videos = import.meta.glob<string>(
  '../content/proyectos/*/medios/*.{mp4,webm}',
  { eager: true, query: '?url', import: 'default' },
);

export interface Proyecto extends Omit<Datos, 'videos' | 'capturas'> {
  id: string;
  textos: Record<Idioma, Textos>;
  /** `null` mientras no exista el archivo. */
  videos: {
    marco: 'navegador' | 'celular';
    video: string | null;
    portada: ImageMetadata | null;
  }[];
  capturas: {
    marco: 'navegador' | 'celular';
    imagen: ImageMetadata | null;
  }[];
}

const ruta = (id: string, archivo: string) =>
  `../content/proyectos/${id}/medios/${archivo}`;
const imagen = (id: string, archivo: string | null) =>
  archivo === null ? null : imagenes[ruta(id, archivo)]!.default;

async function leer(): Promise<Proyecto[]> {
  const textos = new Map(
    (await getCollection('textos')).map(({ id, data }) => [id, data]),
  );
  const errores: string[] = [];
  for (const [id, datos] of Object.entries(DATOS)) {
    for (const { path, message } of esquemaDatos.safeParse(datos).error
      ?.issues ?? []) {
      errores.push(`${id}: datos.ts, ${path.join('.')}: ${message}`);
    }
  }

  const ids = new Set([
    ...Object.keys(DATOS),
    ...[...textos.keys()].map((id) => id.split('/')[0]!),
  ]);
  const medios = Object.keys({ ...imagenes, ...videos });
  const carpetas = [...ids].map((id): Carpeta => ({
    id,
    datos: DATOS[id],
    es: textos.get(`${id}/es`),
    en: textos.get(`${id}/en`),
    medios: medios
      .filter((m) => m.startsWith(ruta(id, '')))
      .map((m) => m.slice(ruta(id, '').length)),
  }));
  // Con datos mal formados, revisar lo demás solo confundiría.
  if (!errores.length) {
    errores.push(
      ...revisarProyectos(carpetas, {
        ambientes: Object.keys(AMBIENTES),
        piezas: Object.keys(PIEZAS),
      }),
    );
  }
  // Al preparar producción se pone esta variable: ver docs/contenido.md.
  if (process.env.DESPLIEGUE === 'produccion') {
    errores.push(...sinConfirmar(carpetas));
  }
  if (errores.length) {
    throw new Error(
      `Hay errores en src/content/proyectos:\n${errores.map((e) => `  - ${e}`).join('\n')}`,
    );
  }

  const faltan = carpetas.flatMap(({ id, es, en }) => {
    const cuantos = sinTraducir(es, en);
    return cuantos ? [`${id} ${cuantos}`] : [];
  });
  if (faltan.length) {
    console.warn(`Textos sin traducir al inglés: ${faltan.join(', ')}.`);
  }

  return Object.entries(DATOS).map(([id, datos]) => ({
    ...datos,
    id,
    textos: { es: textos.get(`${id}/es`)!, en: textos.get(`${id}/en`)! },
    videos: datos.videos.map(({ marco, archivo }) => ({
      marco,
      video: archivo && videos[ruta(id, archivo)]!,
      portada: imagen(id, archivo && portadaDe(archivo)),
    })),
    capturas: datos.capturas.map(({ marco, archivo }) => ({
      marco,
      imagen: imagen(id, archivo),
    })),
  }));
}

let proyectos: Promise<Proyecto[]> | undefined;

/** Todos los proyectos, en orden y ya revisados. Si algo falla, no compila. */
export const obtenerProyectos = () => (proyectos ??= leer());
