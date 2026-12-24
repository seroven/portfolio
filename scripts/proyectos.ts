/**
 * npm run proyectos                  revisa todos los documentos
 * npm run proyectos -- epla          revisa uno y muestra lo que le falta
 * npm run proyectos -- --actualizar  escribe antes la sección "Pendientes"
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { actualizar, pendientes, revisar, revisarPautas } from './documento.ts';

const DOCS = new URL('../docs/', import.meta.url);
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
