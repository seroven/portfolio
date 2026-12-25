/**
 * npm run projects                  revisa todos los documentos
 * npm run projects -- epla          revisa uno y muestra lo que le falta
 * npm run projects -- --update  escribe antes la sección "Pendientes" y
 *                                    los textos del sitio
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import type { ProjectData } from '../src/projects/schema.ts';
import { compareData, writeTexts } from './content.ts';
import { update, pendingList, check, checkBrief } from './document.ts';

const DOCS = new URL('../docs/', import.meta.url);
const CONTENT = new URL('../src/content/projects/', import.meta.url);
const readText = (route: string) =>
  readFileSync(new URL(route, DOCS), 'utf8').replace(/\r/g, '');
const listIds = (folder: string) =>
  readdirSync(new URL(folder, DOCS))
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.slice(0, -3));

const argList = process.argv.slice(2);
const write = argList.includes('--update');
const requests = argList.filter((a) => !a.startsWith('--'));
const docTemplate = readText('plantillas/proyecto.md');
let failures = 0;

const report = (name: string, errors: string[], notices: string[] = []) => {
  failures += errors.length;
  console.log(`${errors.length ? '✗' : '✓'} ${name}`);
  errors.forEach((e) => console.log(`    error: ${e}`));
  notices.forEach((a) => console.log(`    aviso: ${a}`));
};

/** Compara el contenido del sitio con su documento, o lo escribe. */
async function checkContent(id: string, text: string) {
  const folder = new URL(`${id}/`, CONTENT);
  const errors: string[] = [];
  if (write) mkdirSync(folder, { recursive: true });
  for (const language of ['es', 'en'] as const) {
    const file = new URL(`${language}.md`, folder);
    const expected = writeTexts(text, id, language);
    if (write) writeFileSync(file, expected);
    else if (
      !existsSync(file) ||
      readFileSync(file, 'utf8').replace(/\r/g, '') !== expected
    ) {
      errors.push(
        `${language}.md no está al día: ejecuta \`npm run projects -- --update\`.`,
      );
    }
  }
  const data = new URL('data.ts', folder);
  if (!existsSync(data)) return [...errors, 'falta data.ts.'];
  const mod = (await import(data.href)) as { data: ProjectData };
  return [...errors, ...compareData(text, mod.data)];
}

for (const id of requests.length ? requests : listIds('proyectos/')) {
  const route = `proyectos/${id}.md`;
  if (!existsSync(new URL(route, DOCS))) {
    report(route, ['no existe.']);
    continue;
  }
  let text = readText(route);
  if (write) {
    text = update(text);
    writeFileSync(new URL(route, DOCS), text);
  }
  const { errors, notices } = check(text, docTemplate, id);
  report(route, errors, notices);
  // Con el documento mal escrito, comparar solo confundiría.
  if (!errors.length) {
    report(`src/content/projects/${id}`, await checkContent(id, text));
  }
  if (requests.length) console.log(`\n${pendingList(text)}\n`);
}

report(
  'plantillas/pautas.md',
  checkBrief(readText('plantillas/pautas.md'), docTemplate),
);
for (const id of listIds('pautas/')) {
  report(
    `pautas/${id}.md`,
    checkBrief(readText(`pautas/${id}.md`), docTemplate),
  );
}
process.exitCode = failures ? 1 : 0;
