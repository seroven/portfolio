/**
 * Lleva cada documento de proyecto al contenido del sitio. Los textos se
 * escriben desde el documento; `data.ts` se escribe a mano y aquí se
 * comprueba que diga lo mismo.
 */
import type { ProjectData } from '../src/projects/schema.ts';
import { read } from './document.ts';

type Language = 'es' | 'en';

const NOTICE = (id: string) =>
  `# No editar: sale de docs/proyectos/${id}.md.\n# Se escribe con: npm run projects -- --update`;

const expand = (text: string) => {
  const { fields } = read(text);
  const value = (key: string, language = '') =>
    fields.find((c) => c.key === key)?.values.get(language)?.text ?? '';
  /** Cuántos bloques hay de un grupo, contando por uno de sus campos. */
  const count = (key: string) => {
    const regex = new RegExp(`^${key.replace('-n-', '-\\d+-')}$`);
    return fields.filter((c) => regex.test(c.key)).length;
  };
  const list = <T>(key: string, create: (n: number) => T) =>
    Array.from({ length: count(key) }, (_, i) => create(i + 1));
  return { value, list };
};

/** Contenido de `es.md` o `en.md`. Lo que falta queda vacío. */
export function writeTexts(text: string, id: string, language: Language) {
  const { value, list } = expand(text);
  // JSON es YAML válido: así ningún texto se confunde con un número o una lista.
  const field = (name: string, key: string) => {
    const contents = value(key, language);
    return contents ? `${name}: ${JSON.stringify(contents)}` : `${name}:`;
  };
  const item = (fields: string[]) => `  - ${fields.join('\n    ')}`;
  const section = (name: string, items: string[]) =>
    items.length ? [`${name}:`, ...items] : [`${name}: []`];
  const strays = (name: string, key: string) =>
    section(
      name,
      list(key, (n) => {
        const contents = value(key.replace('-n-', `-${n}-`), language);
        return contents ? `  - ${JSON.stringify(contents)}` : '  - null';
      }),
    );

  const media = (name: string, group: string) =>
    section(
      name,
      list(`${group}-n-titulo`, (n) =>
        item([
          field('title', `${group}-${n}-titulo`),
          field('altText', `${group}-${n}-alternativo`),
        ]),
      ),
    );

  return [
    '---',
    NOTICE(id),
    field('provenance', 'procedencia'),
    field('phrase', 'frase'),
    field('problem', 'problema'),
    field('outcome', 'resultado'),
    ...section(
      'decisions',
      list('decision-n-titulo', (n) =>
        item([
          field('title', `decision-${n}-titulo`),
          field('text', `decision-${n}-texto`),
        ]),
      ),
    ),
    ...section(
      'features',
      list('funcion-n-titulo', (n) =>
        item([
          field('title', `funcion-${n}-titulo`),
          field('text', `funcion-${n}-texto`),
        ]),
      ),
    ),
    ...section(
      'stats',
      list('numero-n-cifra', (n) =>
        item([
          field('figure', `numero-${n}-cifra`),
          field('text', `numero-${n}-texto`),
        ]),
      ),
    ),
    'islands:',
    ...list('isla-n-id', (n) =>
      [
        `  ${JSON.stringify(value(`isla-${n}-id`))}:`,
        field('name', `isla-${n}-nombre`),
        field('technology', `isla-${n}-tecnologia`),
        field('feature', `isla-${n}-funcion`),
      ].join('\n    '),
    ),
    ...strays('steps', 'paso-n-texto'),
    ...media('videos', 'video'),
    ...media('screenshots', 'captura'),
    '---',
    '',
  ].join('\n');
}

/** Cómo se dice en `data.ts` cada opción del documento. */
const OPTIONS: Record<string, string> = {
  principal: 'main',
  secundario: 'secondary',
  día: 'day',
  noche: 'night',
  atardecer: 'sunset',
  ventisca: 'blizzard',
  'hielo blanco': 'ice',
  móvil: 'mobile',
  'web y móvil': 'both',
  'en producción': 'production',
  'en beta': 'beta',
  'en desarrollo': 'development',
  retirado: 'retired',
  'desarrollador fullstack': 'fullstack',
  'arquitecto y desarrollador fullstack': 'architect',
  'fundador y desarrollador fullstack': 'founder',
  repositorio: 'repository',
  navegador: 'browser',
  celular: 'phone',
};

/** Diferencias entre `data.ts` y el documento. */
export function compareData(text: string, data: ProjectData): string[] {
  const { value, list } = expand(text);
  const option = (key: string) => OPTIONS[value(key)] ?? value(key);
  const file = (key: string) => value(key) || null;

  const expected: Record<string, unknown> = {
    name: value('nombre'),
    kind: option('tipo'),
    order: Number(value('orden')),
    environment: option('ambiente'),
    platform: option('plataforma'),
    technologies: value('tecnologias')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    status: option('situacion') || null,
    role: option('rol') || null,
    sampleData: value('datos-ficticios') === 'sí',
    // Un enlace sin dirección todavía no se puede publicar.
    links: list('enlace-n-url', (n) => ({
      kind: option(`enlace-${n}-tipo`),
      url: value(`enlace-${n}-url`),
    })).filter(({ url }) => url),
    videos: list('video-n-plataforma', (n) => ({
      device: option(`video-${n}-plataforma`),
      file: file(`video-${n}-archivo`),
    })),
    screenshots: list('captura-n-medidas', (n) => ({
      feature: Number(value(`captura-${n}-funcion`)),
      device: value(`captura-${n}-medidas`).startsWith('1080')
        ? 'phone'
        : 'browser',
      file: file(`captura-${n}-archivo`),
    })),
    islands: list('isla-n-id', (n) => [
      value(`isla-${n}-id`),
      value(`isla-${n}-pieza`),
    ]),
    steps: list('paso-n-ruta', (n) =>
      value(`paso-${n}-ruta`)
        .split(',')
        .map((route) => route.split('>').map((island) => island.trim())),
    ),
  };
  const current: Record<string, unknown> = {
    ...data,
    islands: data.map.islands.map(({ id, piece }) => [id, piece]),
    steps: data.map.steps,
  };
  return Object.entries(expected)
    .filter(([c, v]) => JSON.stringify(v) !== JSON.stringify(current[c]))
    .map(
      ([c, v]) =>
        `data.ts, ${c}: dice ${JSON.stringify(current[c])} y el documento ${JSON.stringify(v)}.`,
    );
}
