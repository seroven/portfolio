import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  categoryOf,
  CATEGORY_NAMES,
  PIECE_NAMES,
} from '../src/projects/architecture.ts';
import { check, LAYERS, read, update } from './document.ts';

const docs = (route: string) =>
  readFileSync(new URL(`../docs/${route}`, import.meta.url), 'utf8').replace(
    /\r/g,
    '',
  );
const docTemplate = docs('plantillas/proyecto.md');
const brief = docs('plantillas/pautas.md');

const separate = (list = '') => list.split(', ').toSorted();
const pieces = PIECE_NAMES.toSorted();

test('la guía explica cada pieza, en su categoría', () => {
  const rows = [
    ...docs('arquitectura.md').matchAll(/^\| `(\w+)`\s*\| (\w+)\s*\|/gm),
  ].map(([, piece, category]) => [piece, category]);
  assert.deepEqual(
    rows.toSorted(),
    pieces.map((piece) => [piece, LAYERS[categoryOf(piece)!]]),
  );
});

test('la plantilla y las pautas ofrecen las mismas piezas', () => {
  const options = /isla-n-pieza\*\* \(Falta; opciones: ([^)]*)\)/;
  assert.deepEqual(separate(options.exec(docTemplate)?.[1]), pieces);
  const requested = /isla-n-pieza\*\*: qué es: ([^.]*)\./;
  assert.deepEqual(separate(requested.exec(brief)?.[1]), pieces);
});

test('la plantilla y las pautas preguntan por cada categoría', () => {
  const layers = CATEGORY_NAMES.map((c) => `capa-${LAYERS[c]}`);
  for (const text of [docTemplate, brief]) {
    assert.deepEqual(
      read(text)
        .fields.map(({ key }) => key)
        .filter((key) => key.startsWith('capa-')),
      layers,
    );
  }
});

test('cada pieza tiene su archivo de dibujo', () => {
  const folder = new URL('../src/environments/map/pieces/', import.meta.url);
  assert.deepEqual(
    readdirSync(folder)
      .map((file) => file.replace('.ts', ''))
      .filter((name) => name !== 'index')
      .toSorted(),
    pieces,
  );
});

test('una capa que existe pide su isla, y una que no, su motivo', () => {
  const lit = (layer: string, value: string) => {
    const text = docs('proyectos/epla.md').replace(
      new RegExp(`(\\*\\*capa-${layer}\\*\\*) .*`),
      `$1 (Definido): ${value}`,
    );
    const { errors, notices } = check(update(text), docTemplate);
    return { errors, notices: notices.filter((a) => a.startsWith('capa-')) };
  };
  assert.match(lit('despliegue', 'Render').notices.join(), /no tiene isla/);
  assert.deepEqual(lit('despliegue', 'No tiene: solo corre en local'), {
    errors: [],
    notices: [],
  });
  assert.match(lit('despliegue', 'No tiene').errors.join(), /motivo/);
  assert.match(lit('datos', 'No tiene: x').errors.join(), /hay una isla/);
});
