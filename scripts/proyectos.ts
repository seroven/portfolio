/**
 * npm run proyectos                  revisa todos los documentos
 * npm run proyectos -- epla          revisa uno y muestra lo que le falta
 * npm run proyectos -- --actualizar  escribe antes la sección "Pendientes" y
 *                                    los textos del sitio
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import type { Datos } from '../src/proyectos/esquema.ts';
import { compararDatos, escribirTextos } from './contenido.ts';
import { actualizar, pendientes, revisar, revisarPautas } from './documento.ts';

const DOCS = new URL('../docs/', import.meta.url);
const CONTENIDO = new URL('../src/content/proyectos/', import.meta.url);
const leerArchivo = (ruta: string) =>
  readFileSync(new URL(ruta, DOCS), 'utf8').replace(/\r/g, '');
const listar = (carpeta: string) =>
  readdirSync(new URL(carpeta, DOCS))
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.slice(0, -3));

const argumentos = process.argv.slice(2);
const escribir = argumentos.includes('--actualizar');
const pedidos = argumentos.filter((a) => !a.startsWith('--'));
const plantilla = leerArchivo('plantillas/proyecto.md');
let fallas = 0;

const informar = (nombre: string, errores: string[], avisos: string[] = []) => {
  fallas += errores.length;
  console.log(`${errores.length ? '✗' : '✓'} ${nombre}`);
  errores.forEach((e) => console.log(`    error: ${e}`));
  avisos.forEach((a) => console.log(`    aviso: ${a}`));
};

/** Compara el contenido del sitio con su documento, o lo escribe. */
async function revisarContenido(id: string, texto: string) {
  const carpeta = new URL(`${id}/`, CONTENIDO);
  const errores: string[] = [];
  if (escribir) mkdirSync(carpeta, { recursive: true });
  for (const idioma of ['es', 'en'] as const) {
    const archivo = new URL(`${idioma}.md`, carpeta);
    const esperado = escribirTextos(texto, id, idioma);
    if (escribir) writeFileSync(archivo, esperado);
    else if (
      !existsSync(archivo) ||
      readFileSync(archivo, 'utf8').replace(/\r/g, '') !== esperado
    ) {
      errores.push(
        `${idioma}.md no está al día: ejecuta \`npm run proyectos -- --actualizar\`.`,
      );
    }
  }
  const datos = new URL('datos.ts', carpeta);
  if (!existsSync(datos)) return [...errores, 'falta datos.ts.'];
  const modulo = (await import(datos.href)) as { datos: Datos };
  return [...errores, ...compararDatos(texto, modulo.datos)];
}

for (const id of pedidos.length ? pedidos : listar('proyectos/')) {
  const ruta = `proyectos/${id}.md`;
  if (!existsSync(new URL(ruta, DOCS))) {
    informar(ruta, ['no existe.']);
    continue;
  }
  let texto = leerArchivo(ruta);
  if (escribir) {
    texto = actualizar(texto);
    writeFileSync(new URL(ruta, DOCS), texto);
  }
  const { errores, avisos } = revisar(texto, plantilla, id);
  informar(ruta, errores, avisos);
  // Con el documento mal escrito, comparar solo confundiría.
  if (!errores.length) {
    informar(`src/content/proyectos/${id}`, await revisarContenido(id, texto));
  }
  if (pedidos.length) console.log(`\n${pendientes(texto)}\n`);
}

informar(
  'plantillas/pautas.md',
  revisarPautas(leerArchivo('plantillas/pautas.md'), plantilla),
);
for (const id of listar('pautas/')) {
  informar(
    `pautas/${id}.md`,
    revisarPautas(leerArchivo(`pautas/${id}.md`), plantilla),
  );
}
process.exitCode = fallas ? 1 : 0;
