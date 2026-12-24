import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { datos as epla } from '../src/content/proyectos/epla/datos.ts';
import {
  esquemaDatos,
  esquemaTextos,
  MAXIMOS,
  type Datos,
  type Textos,
} from '../src/proyectos/esquema.ts';
import {
  revisarProyectos,
  sinConfirmar,
  sinTraducir,
  type Carpeta,
} from '../src/proyectos/revision.ts';
import { compararDatos, escribirTextos } from './contenido.ts';
import { leer, maximo } from './documento.ts';

const leerDoc = (ruta: string) =>
  readFileSync(new URL(`../docs/${ruta}`, import.meta.url), 'utf8').replace(
    /\r/g,
    '',
  );
const documento = leerDoc('proyectos/epla.md');

const par = { titulo: 'a', texto: 'b' };
const textos: Textos = {
  procedencia: 'Personal',
  rol: null,
  frase: 'Una frase',
  problema: null,
  resultado: null,
  decisiones: [par, par],
  funciones: [1, 2, 3].map(() => ({ ...par, alternativo: null })),
  numeros: [],
  islas: Object.fromEntries(
    epla.mapa.islas.map(({ id }) => [
      id,
      { nombre: id, tecnologia: null, funcion: null },
    ]),
  ),
  pasos: epla.mapa.pasos.map(() => 'paso'),
  videos: epla.videos.map(() => null),
};
const proyecto = (id: string, cambios: Partial<Datos> = {}): Carpeta => ({
  id,
  datos: { ...epla, ...cambios },
  es: textos,
  en: textos,
  medios: [],
});
const hay = {
  ambientes: ['dia', 'hielo'],
  piezas: epla.mapa.islas.map(({ pieza }) => pieza),
};
const errores = (...carpetas: Carpeta[]) => revisarProyectos(carpetas, hay);
const mensajes = (valor: unknown, esquema = esquemaTextos) =>
  esquema
    .safeParse(valor)
    .error?.issues.map((i) => `${i.path.join('.')}: ${i.message}`) ?? [];

test('los máximos del sitio son los de la plantilla', () => {
  const plantilla = leer(leerDoc('plantillas/proyecto.md')).campos.flatMap(
    (c) => {
      const tope = maximo(c);
      return tope === undefined ? [] : [[c.clave, tope]];
    },
  );
  assert.deepEqual(MAXIMOS, Object.fromEntries(plantilla));
});

test('un campo vacío es un pendiente; uno que no está o es muy largo, un error', () => {
  assert.deepEqual(mensajes(textos), []);
  const sinFrase: Partial<Textos> = { ...textos };
  delete sinFrase.frase;
  assert.match(mensajes(sinFrase).join(), /^frase: falta el campo/);
  assert.deepEqual(mensajes({ ...textos, frase: 'ñ'.repeat(91) }), [
    'frase: tiene 91 caracteres, máximo 90',
  ]);
  assert.deepEqual(mensajes({ ...textos, frase: 'ñ'.repeat(90) }), []);
  assert.match(
    mensajes({ ...textos, numeros: [{ cifra: '1', texto: 'uno' }] }).join(),
    /2 o 3, o ninguno/,
  );
});

test('los datos comunes también se revisan', () => {
  const enlaces = [{ tipo: 'web' as const, url: 'http://ejemplo.com' }];
  assert.match(
    mensajes({ ...epla, enlaces }, esquemaDatos as never).join(),
    /https/,
  );
});

test('una carpeta completa pasa y una incompleta dice qué falta', () => {
  assert.deepEqual(errores(proyecto('uno')), []);
  assert.deepEqual(errores({ id: 'uno', es: textos, medios: [] }), [
    'uno: falta el archivo datos.ts',
    'uno: falta el archivo en.md',
  ]);
  assert.deepEqual(
    errores(
      proyecto('uno', { videos: [{ marco: 'celular', archivo: 'v.mp4' }] }),
    ).filter((e) => e.includes('medios')),
    [
      'uno: falta el archivo medios/v.mp4',
      'uno: falta el archivo medios/v.webp',
    ],
  );
});

test('dos principales no repiten ambiente y son 5 como máximo', () => {
  assert.match(
    errores(proyecto('uno'), proyecto('dos', { orden: 2 })).join(),
    /^dos: repite el ambiente "dia" de uno/,
  );
  assert.deepEqual(
    errores(proyecto('uno'), proyecto('dos', { orden: 2, tipo: 'secundario' })),
    [],
  );
  const seis = [1, 2, 3, 4, 5, 6].map((orden) =>
    proyecto(`p${orden}`, { orden }),
  );
  assert.match(errores(...seis).at(-1)!, /hay 6 proyectos principales/);
});

test('el mapa y sus textos nombran las mismas islas', () => {
  const [primera, ...resto] = epla.mapa.islas;
  const mapa = { ...epla.mapa, islas: resto };
  const lista = errores(proyecto('uno', { mapa }));
  assert.ok(lista.some((e) => e.includes(`isla "${primera!.id}", que no`)));
  assert.ok(lista.some((e) => e.includes(`sobra la isla "${primera!.id}"`)));
});

test('los textos salen del documento, sin que cambie su significado', () => {
  const es = escribirTextos(documento, 'epla', 'es');
  assert.match(es, /^frase: "Gestión de riesgos/m);
  assert.match(es, /^ {2}- cifra: "3\.000"$/m);
  const en = escribirTextos(documento, 'epla', 'en');
  assert.match(en, /^frase:$/m);
});

test('avisa si los datos dejan de coincidir con el documento', () => {
  assert.deepEqual(compararDatos(documento, epla), []);
  const otros = { ...epla, plataforma: 'web' as const };
  assert.match(compararDatos(documento, otros).join(), /plataforma/);
});

test('cuenta lo que está en español y no en inglés', () => {
  assert.equal(sinTraducir(textos, textos), 0);
  assert.equal(sinTraducir(textos, { ...textos, frase: null }), 1);
  // Si tampoco está en español, no es una traducción pendiente.
  assert.equal(sinTraducir({ ...textos, frase: null }, textos), 0);
  assert.equal(sinTraducir(textos, { ...textos, decisiones: [par] }), 2);
});

test('dice qué islas no tienen tecnología', () => {
  const [primera, ...resto] = Object.entries(textos.islas);
  const es = {
    ...textos,
    islas: Object.fromEntries([
      primera!,
      ...resto.map(([id, isla]) => [id, { ...isla, tecnologia: 'x' }]),
    ]),
  };
  assert.deepEqual(sinConfirmar([{ id: 'epla', es, medios: [] }]), [
    `epla: la isla "${primera![0]}" no tiene tecnología`,
  ]);
});
