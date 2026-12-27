import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { data as epla } from '../src/content/projects/epla/data.ts';
import {
  dataSchema,
  textsSchema,
  MAX_LENGTHS,
  type ProjectData,
  type ProjectTexts,
} from '../src/projects/schema.ts';
import {
  checkProjects,
  unfinished,
  untranslated,
  type Folder,
} from '../src/projects/review.ts';
import { compareData, writeTexts } from './content.ts';
import { read, maximum } from './document.ts';

const readDoc = (route: string) =>
  readFileSync(new URL(`../docs/${route}`, import.meta.url), 'utf8').replace(
    /\r/g,
    '',
  );
const doc = readDoc('proyectos/epla.md');

/** Un proyecto válido y sin archivos, que no cambia si cambia EPLA. */
const sample: ProjectData = {
  ...epla,
  videos: [{ device: 'browser', file: null }],
  screenshots: [1, 2, 3].map((feature) => ({
    feature,
    device: 'browser',
    file: null,
  })),
};

const pair = { title: 'a', text: 'b' };
const texts: ProjectTexts = {
  provenance: 'Personal',
  phrase: 'Una frase',
  problem: null,
  outcome: null,
  decisions: [pair, pair],
  features: [pair, pair, pair],
  stats: [],
  islands: Object.fromEntries(
    epla.map.islands.map(({ id }) => [
      id,
      { name: id, technology: null, feature: null },
    ]),
  ),
  steps: epla.map.steps.map(() => 'paso'),
  videos: sample.videos.map(() => ({ title: null, altText: null })),
  screenshots: sample.screenshots.map(() => ({ title: null, altText: null })),
};
const project = (id: string, shifts: Partial<ProjectData> = {}): Folder => ({
  id,
  data: { ...sample, ...shifts },
  es: texts,
  en: texts,
  media: [],
});
const available = {
  environments: ['day', 'ice'],
  pieces: epla.map.islands.map(({ piece }) => piece),
};
const errors = (...folders: Folder[]) => checkProjects(folders, available);
const messages = (value: unknown, schema = textsSchema) =>
  schema
    .safeParse(value)
    .error?.issues.map((i) => `${i.path.join('.')}: ${i.message}`) ?? [];

test('los máximos del sitio son los de la plantilla', () => {
  const docTemplate = read(readDoc('plantillas/proyecto.md')).fields.flatMap(
    (c) => {
      const cap = maximum(c);
      return cap === undefined ? [] : [[c.key, cap]];
    },
  );
  assert.deepEqual(MAX_LENGTHS, Object.fromEntries(docTemplate));
});

test('un campo vacío es un pendiente; uno que no está o es muy largo, un error', () => {
  assert.deepEqual(messages(texts), []);
  const withoutPhrase: Partial<ProjectTexts> = { ...texts };
  delete withoutPhrase.phrase;
  assert.match(messages(withoutPhrase).join(), /^phrase: falta el campo/);
  assert.deepEqual(messages({ ...texts, phrase: 'ñ'.repeat(91) }), [
    'phrase: tiene 91 caracteres, máximo 90',
  ]);
  assert.deepEqual(messages({ ...texts, phrase: 'ñ'.repeat(90) }), []);
  assert.match(
    messages({ ...texts, stats: [{ figure: '1', text: 'uno' }] }).join(),
    /2 o 3, o ninguno/,
  );
});

test('los datos comunes también se revisan', () => {
  const links = [{ kind: 'web' as const, url: 'http://ejemplo.com' }];
  assert.match(
    messages({ ...epla, links }, dataSchema as never).join(),
    /https/,
  );
  assert.match(
    messages({ ...epla, role: 'otro' }, dataSchema as never).join(),
    /^role: /,
  );
});

test('cada función lleva al menos una captura, sin tope', () => {
  const [first, ...rest] = sample.screenshots;
  const check = (screenshots: ProjectData['screenshots']) => {
    const altTexts = screenshots.map(() => ({ title: null, altText: null }));
    const own = { ...texts, screenshots: altTexts };
    return errors({
      ...project('uno', { screenshots }),
      es: own,
      en: own,
    }).join();
  };
  assert.equal(check([...sample.screenshots, first!, first!]), '');
  assert.match(check(rest), /función 1 no tiene ninguna captura/);
  assert.match(
    check([...sample.screenshots, { ...first!, feature: 4 }]),
    /función 4, que no existe/,
  );
});

test('los principales llegan a 5 funciones y los secundarios llevan 3', () => {
  const features = [1, 2, 3, 4, 5].map(() => pair);
  assert.deepEqual(messages({ ...texts, features }), []);
  assert.match(
    messages({ ...texts, features: [...features, pair] }).join(),
    /de 3 a 5/,
  );
  const es = { ...texts, features };
  const folder = project('uno', { kind: 'secondary' });
  assert.match(errors({ ...folder, es }).join(), /secundario lleva 3/);
});

test('una carpeta completa pasa y una incompleta dice qué falta', () => {
  assert.deepEqual(errors(project('uno')), []);
  assert.deepEqual(errors({ id: 'uno', es: texts, media: [] }), [
    'uno: falta el archivo data.ts',
    'uno: falta el archivo en.md',
  ]);
  assert.deepEqual(
    errors(
      project('uno', { videos: [{ device: 'phone', file: 'v.mp4' }] }),
    ).filter((e) => e.includes('media')),
    ['uno: falta el archivo media/v.mp4', 'uno: falta el archivo media/v.webp'],
  );
});

test('dos principales no repiten ambiente y son 5 como máximo', () => {
  assert.match(
    errors(project('uno'), project('dos', { order: 2 })).join(),
    /^dos: repite el ambiente "day" de uno/,
  );
  assert.deepEqual(
    errors(project('uno'), project('dos', { order: 2, kind: 'secondary' })),
    [],
  );
  const six = [1, 2, 3, 4, 5, 6].map((order) =>
    project(`p${order}`, { order }),
  );
  assert.match(errors(...six).at(-1)!, /hay 6 proyectos principales/);
});

test('el mapa y sus textos nombran las mismas islas', () => {
  const [first, ...rest] = epla.map.islands;
  const map = { ...epla.map, islands: rest };
  const list = errors(project('uno', { map }));
  assert.ok(list.some((e) => e.includes(`isla "${first!.id}", que no`)));
  assert.ok(list.some((e) => e.includes(`sobra la isla "${first!.id}"`)));
});

test('los textos salen del documento, sin que cambie su significado', () => {
  const es = writeTexts(doc, 'epla', 'es');
  assert.match(es, /^phrase: "Avisa de riesgos/m);
  assert.match(es, /^ {2}- figure: "~3\.000"$/m);
  // Un texto sin traducir queda vacío, no se inventa.
  const missing = doc.replace(
    /(\*\*frase\*\*.*\n.*\n {2}- en) .*/,
    '$1 (Falta):',
  );
  const en = writeTexts(missing, 'epla', 'en');
  assert.match(en, /^phrase:$/m);
});

test('avisa si los datos dejan de coincidir con el documento', () => {
  assert.deepEqual(compareData(doc, epla), []);
  const others = { ...epla, platform: 'web' as const };
  assert.match(compareData(doc, others).join(), /platform/);
});

test('cuenta lo que está en español y no en inglés', () => {
  assert.equal(untranslated(texts, texts), 0);
  assert.equal(untranslated(texts, { ...texts, phrase: null }), 1);
  // Si tampoco está en español, no es una traducción pendiente.
  assert.equal(untranslated({ ...texts, phrase: null }, texts), 0);
  assert.equal(untranslated(texts, { ...texts, decisions: [pair] }), 2);
});

test('dice qué falta para publicar', () => {
  const full = { phrase: 'a', steps: ['b'] } as unknown as ProjectTexts;
  const half = { phrase: null, steps: ['b', null] } as unknown as ProjectTexts;
  assert.deepEqual(
    unfinished([{ id: 'epla', es: full, en: full, media: [], data: epla }]),
    [],
  );
  assert.deepEqual(
    unfinished([
      { id: 'epla', es: full, en: half, media: [], data: sample },
    ]).slice(0, 3),
    [
      'epla: falta en.phrase',
      'epla: falta en.steps.1',
      'epla: falta data.videos.0.file',
    ],
  );
});
