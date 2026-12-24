import { MAXIMO_PRINCIPALES, type Datos, type Textos } from './esquema.ts';

/** Lo que hay en la carpeta de un proyecto. */
export interface Carpeta {
  id: string;
  datos?: Datos;
  es?: Textos;
  en?: Textos;
  /** Nombres de los archivos de `medios/`. */
  medios: string[];
}

/** Lo que el sitio sabe dibujar. */
export interface Disponible {
  ambientes: string[];
  piezas: string[];
}

/** Nombre de la imagen que se ve antes de que un video cargue. */
export const portadaDe = (video: string) => video.replace(/\.\w+$/, '.webp');

function revisarMedios({ datos, medios }: Carpeta & { datos: Datos }) {
  const videos = datos.videos.flatMap(({ archivo }) => archivo ?? []);
  const capturas = datos.capturas.flatMap(({ archivo }) => archivo ?? []);
  return [...videos, ...videos.map(portadaDe), ...capturas]
    .filter((archivo) => !medios.includes(archivo))
    .map((archivo) => `falta el archivo medios/${archivo}`);
}

function revisarMapa({ mapa }: Datos, { piezas }: Disponible) {
  const ids = mapa.islas.map(({ id }) => id);
  const rutas = [...mapa.pasos.flat(), ...(mapa.uniones ?? [])];
  return [
    ...ids
      .filter((id, i) => ids.indexOf(id) !== i)
      .map((id) => `la isla "${id}" está repetida`),
    ...new Set(
      rutas
        .flat()
        .filter((id) => !ids.includes(id))
        .map((id) => `una ruta usa la isla "${id}", que no existe`),
    ),
    ...mapa.islas
      .filter(({ pieza }) => !piezas.includes(pieza))
      .map(({ pieza }) => `la pieza "${pieza}" no existe`),
  ];
}

function revisarTextos(idioma: string, textos: Textos, datos: Datos) {
  const errores: string[] = [];
  const ids = datos.mapa.islas.map(({ id }) => id);
  const escritas = Object.keys(textos.islas);
  for (const id of ids) {
    if (!escritas.includes(id)) errores.push(`falta la isla "${id}"`);
  }
  for (const id of escritas) {
    if (!ids.includes(id)) errores.push(`sobra la isla "${id}"`);
  }
  for (const [lista, cuantos] of [
    ['pasos', datos.mapa.pasos.length],
    ['videos', datos.videos.length],
  ] as const) {
    const hay = textos[lista].length;
    if (hay !== cuantos) {
      errores.push(`${lista}: hay ${hay} y en datos.ts hay ${cuantos}`);
    }
  }
  return errores.map((error) => `${idioma}.md: ${error}`);
}

/** Lo que un solo archivo no puede comprobar. Devuelve todos los errores. */
export function revisarProyectos(carpetas: Carpeta[], hay: Disponible) {
  const errores: string[] = [];
  const principales: string[] = [];
  const ambientes = new Map<string, string>();
  const ordenes = new Map<number, string>();

  for (const carpeta of carpetas) {
    const { id, datos, es, en } = carpeta;
    const propios: string[] = [];
    if (!/^[a-z][a-z0-9-]*$/.test(id)) {
      propios.push('la carpeta debe ir en minúsculas y sin espacios');
    }
    for (const [archivo, contenido] of [
      ['datos.ts', datos],
      ['es.md', es],
      ['en.md', en],
    ] as const) {
      if (!contenido) propios.push(`falta el archivo ${archivo}`);
    }

    if (datos) {
      const { ambiente, orden, tipo } = datos;
      if (!hay.ambientes.includes(ambiente)) {
        propios.push(`el ambiente "${ambiente}" no existe`);
      }
      if (ordenes.has(orden)) {
        propios.push(`repite el orden ${orden} de ${ordenes.get(orden)}`);
      }
      ordenes.set(orden, id);
      if (tipo === 'principal') {
        principales.push(id);
        if (ambientes.has(ambiente)) {
          propios.push(
            `repite el ambiente "${ambiente}" de ${ambientes.get(ambiente)}, y los dos son principales`,
          );
        }
        ambientes.set(ambiente, id);
      }
      propios.push(
        ...revisarMapa(datos, hay),
        ...revisarMedios({ ...carpeta, datos }),
        ...(es ? revisarTextos('es', es, datos) : []),
        ...(en ? revisarTextos('en', en, datos) : []),
      );
    }
    if (es && en) {
      for (const lista of ['decisiones', 'numeros'] as const) {
        if (es[lista].length !== en[lista].length) {
          propios.push(`${lista}: no hay la misma cantidad en es.md y en.md`);
        }
      }
    }
    errores.push(...propios.map((error) => `${id}: ${error}`));
  }

  if (principales.length > MAXIMO_PRINCIPALES) {
    errores.push(
      `hay ${principales.length} proyectos principales, máximo ${MAXIMO_PRINCIPALES}: ${principales.join(', ')}`,
    );
  }
  return errores;
}

/** Las piezas que todavía dicen "Por confirmar". Con alguna no se publica. */
export const sinConfirmar = (carpetas: Carpeta[]) =>
  carpetas.flatMap(({ id, es }) =>
    Object.entries(es?.islas ?? {})
      .filter(([, { tecnologia }]) => !tecnologia)
      .map(([isla]) => `${id}: la isla "${isla}" no tiene tecnología`),
  );

const vacio = (valor: unknown) => valor === null || valor === undefined;

/** Cuántos textos están en español y todavía no en inglés. */
export function sinTraducir(es: unknown, en: unknown): number {
  if (typeof es !== 'object' || es === null) {
    return !vacio(es) && vacio(en) ? 1 : 0;
  }
  const otro = (en ?? {}) as Record<string, unknown>;
  return Object.entries(es).reduce(
    (total, [clave, valor]) => total + sinTraducir(valor, otro[clave]),
    0,
  );
}
