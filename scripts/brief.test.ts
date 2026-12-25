import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { read, checkBrief } from './document.ts';
import { writeBrief, checkAnswer } from './brief.ts';

const docs = (route: string) =>
  readFileSync(new URL(`../docs/${route}`, import.meta.url), 'utf8');
const docTemplate = docs('plantillas/proyecto.md');
const base = docs('plantillas/pautas.md');

const DOCUMENT = `# Faro

## 1. Resumen

- **nombre** (Definido): Faro

## 3. Textos de la ficha

- **frase** (máx. 90)
  - es (Por afinar): Avisos de marea.
  - en (Falta):
- **problema** (máx. 220)
  - es (Definido): Salían sin saber la marea.
  - en (Falta):
- **resultado** (máx. 180)
  - es (Falta):
  - en (Falta):

### Lo que decidí (de 2 a 3)

- **decision-1-titulo** (máx. 35)
  - es (Definido): Sin internet
  - en (Falta):
- **decision-2-titulo** (máx. 35)
  - es (Falta):
  - en (Falta):
`;
const brief = writeBrief(DOCUMENT, base);

test('las pautas piden lo pendiente y no lo definido', () => {
  const requested = brief.slice(brief.indexOf('## 3.'), brief.indexOf('## 4.'));
  assert.match(
    requested,
    /\*\*frase\*\* \(máx\. 90\).*Hoy dice: "Avisos de marea\."/,
  );
  assert.match(requested, /\*\*resultado\*\*/);
  assert.match(requested, /\*\*decision-2-titulo\*\*/);
  assert.doesNotMatch(requested, /\*\*problema\*\*|decision-1-titulo/);
  // Un grupo que aún no existe se pide completo.
  assert.match(requested, /\*\*isla-n-nombre\*\*/);
  assert.match(
    brief,
    /- \*\*problema\*\* \(máx\. 220\): Salían sin saber la marea\./,
  );
  assert.match(brief, /^# Pautas: Faro$/m);
  assert.doesNotMatch(brief, /<!--|\[proyecto\]/);
});

test('las pautas de todos los proyectos cumplen la plantilla', () => {
  for (const file of readdirSync(
    new URL('../docs/proyectos/', import.meta.url),
  )) {
    const text = writeBrief(docs(`proyectos/${file}`), base);
    assert.deepEqual(checkBrief(text, docTemplate), [], file);
  }
});

/** Una respuesta que cumple, para dañarla en cada caso. */
const answer = read(brief)
  .fields.filter(({ section }) => /^[35]\./.test(section))
  .map(
    ({ key }) =>
      `- **${key.replace('-n', '-1')}**: ${key === 'isla-n-pieza' ? 'web' : 'Corto'}\nfuente: src/a.ts`,
  )
  .join('\n');

test('acepta una respuesta completa', () => {
  assert.deepEqual(checkAnswer(answer, brief), {
    errors: [],
    notices: [],
  });
});

for (const [what, change, error] of [
  [
    'un texto largo',
    (t: string) =>
      t.replace('**frase**: Corto', `**frase**: ${'a'.repeat(91)}`),
    /91 caracteres/,
  ],
  [
    'una fuente ausente',
    (t: string) => t.replace('Corto\nfuente: src/a.ts', 'Corto'),
    /falta su línea/,
  ],
  [
    'un campo ausente',
    (t: string) => t.replace(/- \*\*resultado.*\n.*\n/, ''),
    /resultado: no vino/,
  ],
  [
    'un campo inventado',
    (t: string) => `${t}\n- **precio**: 10`,
    /no se pidió/,
  ],
  ['un correo', (t: string) => `${t}\nEscribe a ana@empresa.com`, /un correo/],
  ['una IP', (t: string) => `${t}\nEstá en 10.0.0.12`, /dirección IP/],
  ['una clave', (t: string) => `${t}\nDB_PASSWORD=hola1234`, /una clave/],
] as const) {
  test(`rechaza ${what}`, () => {
    assert.match(checkAnswer(change(answer), brief).errors.join('\n'), error);
  });
}

test('lo que el agente no encontró queda como aviso', () => {
  const { errors, notices } = checkAnswer(
    answer.replace('**frase**: Corto', '**frase**: No encontrado'),
    brief,
  );
  assert.deepEqual(errors, []);
  assert.match(notices.join(), /frase/);
});

test('una parte sin pieza avisa que hay que ampliar el catálogo', () => {
  const { errors, notices } = checkAnswer(
    answer.replace(
      '**isla-1-pieza**: web',
      '**isla-1-pieza**: ninguna: cola de mensajes',
    ),
    brief,
  );
  assert.deepEqual(errors, []);
  assert.match(notices.join(), /cola de mensajes.*catálogo/);
});

const MAP = `# Pautas: Faro

## 3. Lo que debes averiguar

- **isla-1-id**: nombre corto
- **isla-1-nombre** (máx. 20): cómo se llama
- **isla-2-id**: nombre corto
- **isla-2-nombre** (máx. 20): cómo se llama
`;
const islands = (...keys: string[]) =>
  keys.map((key) => `- **isla-${key}**: Faro\n  fuente: src/a.ts`).join('\n');

test('la respuesta puede sumar o quitar islas enteras', () => {
  assert.deepEqual(
    checkAnswer(
      islands('1-id', '1-nombre', '2-id', '2-nombre', '3-id', '3-nombre'),
      MAP,
    ),
    { errors: [], notices: [] },
  );
  const { errors, notices } = checkAnswer(islands('1-id', '1-nombre'), MAP);
  assert.deepEqual(errors, []);
  assert.deepEqual(notices, ['isla-2: el agente la quitó.']);
});

test('una isla a medias es un error', () => {
  const { errors } = checkAnswer(islands('1-id', '1-nombre', '2-id'), MAP);
  assert.deepEqual(errors, ['isla-2-nombre: no vino en la respuesta.']);
});

test('las pautas dicen qué no puede aparecer', () => {
  const limits = `${DOCUMENT}
## 2. Permisos y límites

- **no-debe-aparecer** (Definido): nombres de obras
`;
  assert.match(
    writeBrief(limits, base),
    /- \*\*no-debe-aparecer\*\*: nombres de obras/,
  );
});
