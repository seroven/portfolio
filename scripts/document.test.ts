import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { update, pendingList, check, checkBrief } from './document.ts';

const read = (name: string) =>
  readFileSync(
    new URL(`../docs/plantillas/${name}.md`, import.meta.url),
    'utf8',
  ).replace(/\r/g, '');
const docTemplate = read('proyecto');

/** Copia la plantilla con cada grupo repetido lo mínimo y todo en "Falta". */
function copyDoc() {
  const withoutNotes = docTemplate.replace(/ *<!--[\s\S]*?-->\n/g, '');
  const parts = withoutNotes.split(/(?=^#{2,3} )/m).map((part) => {
    const minimum =
      /^### .*\((?:de )?(\d+) (?:a \d+|o más)(, opcional)?(?:;.*)?\)/.exec(
        part,
      );
    if (!minimum) return part;
    const [title, ...rest] = part.split('\n\n');
    const times = minimum[2] ? 0 : Number(minimum[1]);
    const block = rest.join('\n\n').trimEnd();
    const copies = Array.from({ length: times }, (_, i) =>
      block.replace(/-n(?=[-*])/g, `-${i + 1}`),
    );
    return [title, ...copies].join('\n\n') + '\n\n';
  });
  return update(
    parts.join('').trimEnd() + '\n\n- 2026-12-24: se crea el documento\n',
  );
}

const put = (text: string, of: string, a: string) => {
  assert.ok(text.includes(of), `No está en el documento: ${of}`);
  return update(text.replace(of, a));
};
const errors = (text: string, id?: string) =>
  check(text, docTemplate, id).errors;
const fails = (text: string, message: RegExp, id?: string) => {
  const list = errors(text, id);
  assert.equal(list.length, 1, list.join('\n'));
  assert.match(list[0]!, message);
};

const PHRASE = '- **frase** (máx. 90)\n  - es (Falta):';

test('una copia sin llenar pasa y enumera todo lo pendiente', () => {
  assert.deepEqual(errors(copyDoc()), []);
  assert.match(
    pendingList(copyDoc()),
    /\*\*Falta, Resumen:\*\* `id`, `nombre`/,
  );
});

test('los pendientes separan lo que falta de lo que solo espera traducción', () => {
  const lit = (es: string) =>
    pendingList(
      put(copyDoc(), PHRASE, PHRASE.replace('Falta):', `${es}): hola`)),
    );
  assert.match(
    lit('Por afinar'),
    /Por afinar, Textos de la ficha:\*\* `frase`$/m,
  );
  assert.match(lit('Definido'), /Falta traducir:\*\* 1 texto$/m);
  assert.doesNotMatch(lit('Definido'), /`frase`/);
});

test('la plantilla explica cada campo con un ejemplo', () => {
  const blocks = docTemplate.split(/^(?=- \*\*)/m).slice(1);
  for (const block of blocks) assert.match(block, /<!--.*Ejemplo: /);
});

test('un texto definido no puede pasar su máximo', () => {
  const lit = (state: string, n: number) =>
    put(
      copyDoc(),
      PHRASE,
      PHRASE.replace('Falta):', `${state}): ${'á'.repeat(n)}`),
    );
  assert.deepEqual(errors(lit('Definido', 90)), []);
  fails(lit('Definido', 91), /91 caracteres, máximo 90/);
  // Uno por afinar solo avisa.
  assert.deepEqual(errors(lit('Por afinar', 91)), []);
  assert.equal(check(lit('Por afinar', 91), docTemplate).notices.length, 1);
});

test('el estado debe corresponder con el valor', () => {
  fails(put(copyDoc(), PHRASE, `${PHRASE} hola`), /dice "Falta", pero tiene/);
  fails(
    put(copyDoc(), PHRASE, PHRASE.replace('Falta', 'Definido')),
    /pero está vacío/,
  );
  fails(
    put(copyDoc(), PHRASE, `${PHRASE.replace('Falta', 'Listo')} hola`),
    /el estado debe ser/,
  );
});

test('detecta campos borrados, inventados y máximos cambiados', () => {
  fails(put(copyDoc(), '- **nombre** (Falta):\n', ''), /Falta el campo nombre/);
  fails(
    put(
      copyDoc(),
      '- **nombre** (Falta):\n',
      '- **nombre** (Falta):\n- **color** (Falta):\n',
    ),
    /"color" no existe/,
  );
  fails(
    put(copyDoc(), '**frase** (máx. 90)', '**frase** (máx. 200)'),
    /como en la plantilla/,
  );
});

test('detecta secciones cambiadas y texto suelto', () => {
  fails(
    put(copyDoc(), '## 4. Números', '## 4. Cifras'),
    /faltan "4. Números"; sobran "4. Cifras"/,
  );
  fails(
    put(copyDoc(), '## 4. Números\n', '## 4. Números\n\nUn párrafo.\n'),
    /no se entiende "Un párrafo\."/,
  );
});

test('las opciones y los números se respetan', () => {
  fails(
    put(
      copyDoc(),
      '**orden** (Falta; número):',
      '**orden** (Definido; número): uno',
    ),
    /debe ser un número/,
  );
  fails(
    put(
      copyDoc(),
      '**permiso** (Falta; opciones: no hace falta, concedido, pendiente):',
      '**permiso** (Definido; opciones: no hace falta, concedido, pendiente): tal vez',
    ),
    /no es una opción/,
  );
});

test('los grupos respetan su cantidad y su numeración', () => {
  const feature3 = /- \*\*funcion-3-titulo[\s\S]*?(?=## 4)/;
  fails(update(copyDoc().replace(feature3, '')), /"Cómo se usa.*": hay 2/);
  fails(update(copyDoc().replaceAll('funcion-3-', 'funcion-4-')), /sin saltos/);
});

test('las rutas solo usan islas que existen', () => {
  const lit = (route: string) =>
    put(
      put(copyDoc(), '**isla-1-id** (Falta):', '**isla-1-id** (Definido): app'),
      '**paso-1-ruta** (Falta; ruta):',
      `**paso-1-ruta** (Definido; ruta): ${route}`,
    );
  assert.deepEqual(errors(lit('app')), []);
  fails(lit('app > api'), /no existe la isla "api"/);
});

const KIND = '**tipo** (Falta; opciones: principal, secundario):';
const ofKind = (text: string, kind: string) =>
  put(text, KIND, `${KIND.replace('Falta', 'Definido')} ${kind}`);

test('la ficha no pasa de 250 palabras, o de 350 si es principal', () => {
  const lit = (kind: string, words: number) =>
    check(
      put(
        ofKind(copyDoc(), kind),
        PHRASE,
        PHRASE.replace('Falta):', `Por afinar): ${'a '.repeat(words).trim()}`),
      ),
      docTemplate,
    ).notices.some((a) => a.includes(`${words} palabras`));
  assert.ok(lit('secundario', 251));
  assert.ok(!lit('secundario', 250));
  assert.ok(lit('principal', 351));
  assert.ok(!lit('principal', 350));
});

test('un principal puede llevar 5 funciones; un secundario, 3', () => {
  const block = /- \*\*funcion-3-titulo[\s\S]*?(?=## 4)/.exec(copyDoc())![0];
  const withFour = put(
    copyDoc(),
    block,
    block + block.replaceAll('funcion-3-', 'funcion-4-'),
  );
  assert.deepEqual(errors(ofKind(withFour, 'principal')), []);
  assert.match(
    errors(ofKind(withFour, 'secundario')).join(),
    /"Cómo se usa.*": hay 4/,
  );
});

test('un proyecto principal necesita la animación de su lámina', () => {
  const kind = '**tipo** (Falta; opciones: principal, secundario):';
  const panel = '- **animacion-lamina** (Falta; solo principal):\n';
  const lit = (value: string) =>
    put(
      put(copyDoc(), kind, `${kind.replace('Falta', 'Definido')} ${value}`),
      panel,
      '',
    );
  assert.deepEqual(errors(lit('secundario')), []);
  fails(lit('principal'), /Falta el campo animacion-lamina/);
});

test('el id coincide con el archivo y los pendientes están al día', () => {
  const text = put(copyDoc(), '**id** (Falta):', '**id** (Definido): faro');
  assert.deepEqual(errors(text, 'faro'), []);
  fails(text, /el archivo se llama "otro"/, 'otro');
  fails(text.replace('`nombre`, ', ''), /no están al día/);
});

test('las pautas usan los mismos campos y máximos', () => {
  const brief = read('pautas');
  assert.deepEqual(checkBrief(brief, docTemplate), []);
  assert.equal(
    checkBrief(brief.replace('(máx. 90)', '(máx. 95)'), docTemplate).length,
    1,
  );
  assert.equal(
    checkBrief(brief.replace('**frase**', '**lema**'), docTemplate).length,
    1,
  );
});
