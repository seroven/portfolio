import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  categoriaDe,
  NOMBRES_CATEGORIAS,
  NOMBRES_PIEZAS,
} from '../src/proyectos/arquitectura.ts';
import { actualizar, leer, revisar } from './documento.ts';

const docs = (ruta: string) =>
  readFileSync(new URL(`../docs/${ruta}`, import.meta.url), 'utf8').replace(
    /\r/g,
    '',
  );
const plantilla = docs('plantillas/proyecto.md');
const pautas = docs('plantillas/pautas.md');

const separar = (lista = '') => lista.split(', ').toSorted();
const piezas = NOMBRES_PIEZAS.toSorted();

test('la guía explica cada pieza, en su categoría', () => {
  const filas = [
    ...docs('arquitectura.md').matchAll(/^\| `(\w+)`\s*\| (\w+)\s*\|/gm),
  ].map(([, pieza, categoria]) => [pieza, categoria]);
  assert.deepEqual(
    filas.toSorted(),
    piezas.map((pieza) => [pieza, categoriaDe(pieza)]),
  );
});

test('la plantilla y las pautas ofrecen las mismas piezas', () => {
  const opciones = /isla-n-pieza\*\* \(Falta; opciones: ([^)]*)\)/;
  assert.deepEqual(separar(opciones.exec(plantilla)?.[1]), piezas);
  const pedidas = /isla-n-pieza\*\*: qué es: ([^.]*)\./;
  assert.deepEqual(separar(pedidas.exec(pautas)?.[1]), piezas);
});

test('la plantilla y las pautas preguntan por cada categoría', () => {
  const capas = NOMBRES_CATEGORIAS.map((c) => `capa-${c}`);
  for (const texto of [plantilla, pautas]) {
    assert.deepEqual(
      leer(texto)
        .campos.map(({ clave }) => clave)
        .filter((clave) => clave.startsWith('capa-')),
      capas,
    );
  }
});

test('cada pieza tiene su archivo de dibujo', () => {
  const carpeta = new URL('../src/ambientes/mapa/piezas/', import.meta.url);
  assert.deepEqual(
    readdirSync(carpeta)
      .map((archivo) => archivo.replace('.ts', ''))
      .filter((nombre) => nombre !== 'index')
      .toSorted(),
    piezas,
  );
});

test('una capa que existe pide su isla, y una que no, su motivo', () => {
  const con = (capa: string, valor: string) => {
    const texto = docs('proyectos/epla.md').replace(
      new RegExp(`(\\*\\*capa-${capa}\\*\\*) .*`),
      `$1 (Definido): ${valor}`,
    );
    const { errores, avisos } = revisar(actualizar(texto), plantilla);
    return { errores, avisos: avisos.filter((a) => a.startsWith('capa-')) };
  };
  assert.match(con('despliegue', 'Render').avisos.join(), /no tiene isla/);
  assert.deepEqual(con('despliegue', 'No tiene: solo corre en local'), {
    errores: [],
    avisos: [],
  });
  assert.match(con('despliegue', 'No tiene').errores.join(), /motivo/);
  assert.match(con('datos', 'No tiene: x').errores.join(), /hay una isla/);
});
