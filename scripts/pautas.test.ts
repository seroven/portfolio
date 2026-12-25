import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { leer, revisarPautas } from './documento.ts';
import { escribirPautas, revisarRespuesta } from './pautas.ts';

const docs = (ruta: string) =>
  readFileSync(new URL(`../docs/${ruta}`, import.meta.url), 'utf8');
const plantilla = docs('plantillas/proyecto.md');
const base = docs('plantillas/pautas.md');

const DOCUMENTO = `# Faro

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
const pautas = escribirPautas(DOCUMENTO, base);

test('las pautas piden lo pendiente y no lo definido', () => {
  const pedido = pautas.slice(pautas.indexOf('## 3.'), pautas.indexOf('## 4.'));
  assert.match(
    pedido,
    /\*\*frase\*\* \(máx\. 90\).*Hoy dice: "Avisos de marea\."/,
  );
  assert.match(pedido, /\*\*resultado\*\*/);
  assert.match(pedido, /\*\*decision-2-titulo\*\*/);
  assert.doesNotMatch(pedido, /\*\*problema\*\*|decision-1-titulo/);
  // Un grupo que aún no existe se pide completo.
  assert.match(pedido, /\*\*isla-n-nombre\*\*/);
  assert.match(pautas, /- \*\*problema\*\*: Salían sin saber la marea\./);
  assert.match(pautas, /^# Pautas: Faro$/m);
  assert.doesNotMatch(pautas, /<!--|\[proyecto\]/);
});

test('las pautas de todos los proyectos cumplen la plantilla', () => {
  for (const archivo of readdirSync(
    new URL('../docs/proyectos/', import.meta.url),
  )) {
    const texto = escribirPautas(docs(`proyectos/${archivo}`), base);
    assert.deepEqual(revisarPautas(texto, plantilla), [], archivo);
  }
});

/** Una respuesta que cumple, para dañarla en cada caso. */
const respuesta = leer(pautas)
  .campos.filter(({ seccion }) => /^[35]\./.test(seccion))
  .map(
    ({ clave }) =>
      `- **${clave.replace('-n', '-1')}**: ${clave === 'isla-n-pieza' ? 'web' : 'Corto'}\nfuente: src/a.ts`,
  )
  .join('\n');

test('acepta una respuesta completa', () => {
  assert.deepEqual(revisarRespuesta(respuesta, pautas), {
    errores: [],
    avisos: [],
  });
});

for (const [que, cambiar, error] of [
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
  test(`rechaza ${que}`, () => {
    assert.match(
      revisarRespuesta(cambiar(respuesta), pautas).errores.join('\n'),
      error,
    );
  });
}

test('lo que el agente no encontró queda como aviso', () => {
  const { errores, avisos } = revisarRespuesta(
    respuesta.replace('**frase**: Corto', '**frase**: No encontrado'),
    pautas,
  );
  assert.deepEqual(errores, []);
  assert.match(avisos.join(), /frase/);
});

test('una parte sin pieza avisa que hay que ampliar el catálogo', () => {
  const { errores, avisos } = revisarRespuesta(
    respuesta.replace(
      '**isla-1-pieza**: web',
      '**isla-1-pieza**: ninguna: cola de mensajes',
    ),
    pautas,
  );
  assert.deepEqual(errores, []);
  assert.match(avisos.join(), /cola de mensajes.*catálogo/);
});
