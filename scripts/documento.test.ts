import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { actualizar, pendientes, revisar, revisarPautas } from './documento.ts';

const leer = (nombre: string) =>
  readFileSync(
    new URL(`../docs/plantillas/${nombre}.md`, import.meta.url),
    'utf8',
  ).replace(/\r/g, '');
const plantilla = leer('proyecto');

/** Copia la plantilla con cada grupo repetido lo mínimo y todo en "Falta". */
function copia() {
  const sinNotas = plantilla.replace(/ *<!--[\s\S]*?-->\n/g, '');
  const partes = sinNotas.split(/(?=^#{2,3} )/m).map((parte) => {
    const minimo = /^### .*\(de (\d+) a \d+(, opcional)?\)/.exec(parte);
    if (!minimo) return parte;
    const [titulo, ...resto] = parte.split('\n\n');
    const veces = minimo[2] ? 0 : Number(minimo[1]);
    const bloque = resto.join('\n\n').trimEnd();
    const copias = Array.from({ length: veces }, (_, i) =>
      bloque.replace(/-n(?=[-*])/g, `-${i + 1}`),
    );
    return [titulo, ...copias].join('\n\n') + '\n\n';
  });
  return actualizar(
    partes.join('').trimEnd() + '\n\n- 2026-12-24: se crea el documento\n',
  );
}

const poner = (texto: string, de: string, a: string) => {
  assert.ok(texto.includes(de), `No está en el documento: ${de}`);
  return actualizar(texto.replace(de, a));
};
const errores = (texto: string, id?: string) =>
  revisar(texto, plantilla, id).errores;
const falla = (texto: string, mensaje: RegExp, id?: string) => {
  const lista = errores(texto, id);
  assert.equal(lista.length, 1, lista.join('\n'));
  assert.match(lista[0]!, mensaje);
};

const FRASE = '- **frase** (máx. 90)\n  - es (Falta):';

test('una copia sin llenar pasa y enumera todo lo pendiente', () => {
  assert.deepEqual(errores(copia()), []);
  assert.match(pendientes(copia()), /\*\*Falta, Resumen:\*\* `id`, `nombre`/);
});

test('los pendientes separan lo que falta de lo que solo espera traducción', () => {
  const con = (es: string) =>
    pendientes(poner(copia(), FRASE, FRASE.replace('Falta):', `${es}): hola`)));
  assert.match(
    con('Por afinar'),
    /Por afinar, Textos de la ficha:\*\* `frase`$/m,
  );
  assert.match(con('Definido'), /Falta traducir:\*\* 1 texto$/m);
  assert.doesNotMatch(con('Definido'), /`frase`/);
});

test('la plantilla explica cada campo con un ejemplo', () => {
  const bloques = plantilla.split(/^(?=- \*\*)/m).slice(1);
  for (const bloque of bloques) assert.match(bloque, /<!--.*Ejemplo: /);
});

test('un texto definido no puede pasar su máximo', () => {
  const con = (estado: string, n: number) =>
    poner(
      copia(),
      FRASE,
      FRASE.replace('Falta):', `${estado}): ${'á'.repeat(n)}`),
    );
  assert.deepEqual(errores(con('Definido', 90)), []);
  falla(con('Definido', 91), /91 caracteres, máximo 90/);
  // Uno por afinar solo avisa.
  assert.deepEqual(errores(con('Por afinar', 91)), []);
  assert.equal(revisar(con('Por afinar', 91), plantilla).avisos.length, 1);
});

test('el estado debe corresponder con el valor', () => {
  falla(poner(copia(), FRASE, `${FRASE} hola`), /dice "Falta", pero tiene/);
  falla(
    poner(copia(), FRASE, FRASE.replace('Falta', 'Definido')),
    /pero está vacío/,
  );
  falla(
    poner(copia(), FRASE, `${FRASE.replace('Falta', 'Listo')} hola`),
    /el estado debe ser/,
  );
});

test('detecta campos borrados, inventados y máximos cambiados', () => {
  falla(poner(copia(), '- **nombre** (Falta):\n', ''), /Falta el campo nombre/);
  falla(
    poner(
      copia(),
      '- **nombre** (Falta):\n',
      '- **nombre** (Falta):\n- **color** (Falta):\n',
    ),
    /"color" no existe/,
  );
  falla(
    poner(copia(), '**frase** (máx. 90)', '**frase** (máx. 200)'),
    /como en la plantilla/,
  );
});

test('detecta secciones cambiadas y texto suelto', () => {
  falla(
    poner(copia(), '## 4. Números', '## 4. Cifras'),
    /faltan "4. Números"; sobran "4. Cifras"/,
  );
  falla(
    poner(copia(), '## 4. Números\n', '## 4. Números\n\nUn párrafo.\n'),
    /no se entiende "Un párrafo\."/,
  );
});

test('las opciones y los números se respetan', () => {
  falla(
    poner(
      copia(),
      '**orden** (Falta; número):',
      '**orden** (Definido; número): uno',
    ),
    /debe ser un número/,
  );
  falla(
    poner(
      copia(),
      '**permiso** (Falta; opciones: no hace falta, concedido, pendiente):',
      '**permiso** (Definido; opciones: no hace falta, concedido, pendiente): tal vez',
    ),
    /no es una opción/,
  );
});

test('los grupos respetan su cantidad y su numeración', () => {
  const funcion3 = /- \*\*funcion-3-titulo[\s\S]*?(?=## 4)/;
  falla(actualizar(copia().replace(funcion3, '')), /"Cómo se usa.*": hay 2/);
  falla(
    actualizar(copia().replaceAll('funcion-3-', 'funcion-4-')),
    /sin saltos/,
  );
});

test('las rutas solo usan islas que existen', () => {
  const con = (ruta: string) =>
    poner(
      poner(copia(), '**isla-1-id** (Falta):', '**isla-1-id** (Definido): app'),
      '**paso-1-ruta** (Falta; ruta):',
      `**paso-1-ruta** (Definido; ruta): ${ruta}`,
    );
  assert.deepEqual(errores(con('app')), []);
  falla(con('app > api'), /no existe la isla "api"/);
});

test('la ficha completa no pasa de 250 palabras', () => {
  const texto = poner(
    copia(),
    FRASE,
    FRASE.replace('Falta):', `Por afinar): ${'a '.repeat(251).trim()}`),
  );
  assert.ok(
    revisar(texto, plantilla).avisos.some((a) => /251 palabras/.test(a)),
  );
});

test('un proyecto principal necesita la animación de su lámina', () => {
  const tipo = '**tipo** (Falta; opciones: principal, secundario):';
  const lamina = '- **animacion-lamina** (Falta; solo principal):\n';
  const con = (valor: string) =>
    poner(
      poner(copia(), tipo, `${tipo.replace('Falta', 'Definido')} ${valor}`),
      lamina,
      '',
    );
  assert.deepEqual(errores(con('secundario')), []);
  falla(con('principal'), /Falta el campo animacion-lamina/);
});

test('el id coincide con el archivo y los pendientes están al día', () => {
  const texto = poner(copia(), '**id** (Falta):', '**id** (Definido): faro');
  assert.deepEqual(errores(texto, 'faro'), []);
  falla(texto, /el archivo se llama "otro"/, 'otro');
  falla(texto.replace('`nombre`, ', ''), /no están al día/);
});

test('las pautas usan los mismos campos y máximos', () => {
  const pautas = leer('pautas');
  assert.deepEqual(revisarPautas(pautas, plantilla), []);
  assert.equal(
    revisarPautas(pautas.replace('(máx. 90)', '(máx. 95)'), plantilla).length,
    1,
  );
  assert.equal(
    revisarPautas(pautas.replace('**frase**', '**lema**'), plantilla).length,
    1,
  );
});
