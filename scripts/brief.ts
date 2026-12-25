/**
 * npm run brief -- epla                       escribe docs/pautas/epla.md con lo
 *                                              que le falta a su documento
 * npm run brief -- epla --answer arch.md   revisa lo que devolvió el agente
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { PIECE_NAMES } from '../src/projects/architecture.ts';
import { read, maximum } from './document.ts';

type ProjectDoc = ReturnType<typeof read>;
type Field = ProjectDoc['fields'][number];

const value = (field: Field) => field.values.get('es') ?? field.values.get('');
const isOpen = (field: Field) =>
  ['Falta', 'Por afinar'].includes(value(field)?.state ?? '');
const regex = (key: string) =>
  new RegExp(`^${key.replace('-n-', '-(\\d+)-')}$`);

/** Lo que el otro agente debe respetar al responder y al armar la demostración. */
const LIMITS = ['se-puede-mostrar', 'no-debe-aparecer'];

/** Junta lo de cada pieza: todo lo de la isla 1, después lo de la 2… */
function group(linesOfText: string[]): string[] {
  const piece = (lineOfText: string) =>
    /^- \*\*([a-z]+)-(\d+)-/.exec(lineOfText)?.slice(1) ?? [];
  const order = linesOfText.map((lineOfText, i) => {
    const [group, n] = piece(lineOfText);
    if (!group) return { lineOfText, keys: [i, 0, i] };
    // Todas van donde empieza su grupo.
    const start = linesOfText.findIndex((r) => piece(r)[0] === group);
    return { lineOfText, keys: [start, Number(n), i] };
  });
  return order
    .toSorted(
      ({ keys: a }, { keys: b }) =>
        a[0]! - b[0]! || a[1]! - b[1]! || a[2]! - b[2]!,
    )
    .map(({ lineOfText }) => lineOfText);
}

/** Pautas para el agente con acceso al código: solo pide lo pendiente. */
export function writeBrief(project: string, docTemplate: string): string {
  const { fields } = read(project);
  const name = /^# (.+)$/m.exec(project)?.[1]?.trim() ?? '';

  const defined = fields
    .filter((c) => value(c)?.state === 'Definido' && value(c)!.text)
    .filter(
      ({ section, key }) => !/^[2678]\. /.test(section) || LIMITS.includes(key),
    )
    .map((c) => {
      const cap = maximum(c);
      const rule = cap === undefined ? '' : ` (máx. ${cap})`;
      return `- **${c.key}**${rule}: ${value(c)!.text}`;
    });

  const ask = (lineOfText: string): string[] => {
    const parts = /^- \*\*([a-z0-9-]+)\*\*( \([^)]*\))?: (.*)$/.exec(
      lineOfText,
    );
    if (!parts) return [lineOfText];
    const [, key = '', rules = '', help = ''] = parts;
    const matching = fields.filter((c) => regex(key).test(c.key));
    // Un grupo que el documento todavía no tiene se pide como viene.
    if (!matching.length) return [lineOfText];
    return matching.filter(isOpen).map((c) => {
      const { text } = value(c)!;
      const reference = text ? ` Hoy dice: "${text}"` : '';
      return `- **${c.key}**${rules}: ${help}${reference}`;
    });
  };

  let section = '';
  const linesOfText = docTemplate
    .replace(/\r/g, '')
    .replace(/<!--[\s\S]*?-->\n\n?/g, '')
    .replaceAll('Nombre del proyecto', name)
    .replaceAll('[proyecto]', name)
    .split('\n')
    .flatMap((lineOfText) => {
      if (lineOfText.startsWith('## ')) section = lineOfText;
      if (lineOfText.startsWith('- [Copiar los campos'))
        return defined.length ? defined : ['- Nada todavía.'];
      if (/^## [35]\./.test(section)) return ask(lineOfText);
      return [lineOfText];
    });
  // Cada sección por su lado: lo pendiente no se mezcla con lo definido.
  const sections = linesOfText.join('\n').split(/^(?=## )/m);
  return `${sections
    .map((part) => group(part.split('\n')).join('\n'))
    .join('')
    .trimEnd()}\n`;
}

/** Lo que nunca debe llegar a un repositorio público. */
const PRIVATE: [RegExp, string][] = [
  [/[\w.+-]+@(?!example\.|ejemplo\.)[\w-]+\.\w+/, 'un correo'],
  [/\b(?:\d{1,3}\.){3}\d{1,3}\b/, 'una dirección IP'],
  [
    /https?:\/\/(?:localhost|[\w.-]+\.(?:local|internal|lan))/,
    'una dirección interna',
  ],
  [/\b(?:sk|pk|ghp|gho|xox[bp]|AKIA|AIza|eyJ)[\w-]{12,}/, 'una clave'],
  [/(?:password|contraseña|secret|token|api_?key)\s*[:=]\s*\S+/i, 'una clave'],
];
/** `isla-7-id` da el grupo `isla`, el número 7 y el campo `id`. */
const numbered = (key: string) => {
  const [, group, n, field] = /^([a-z]+)-(\d+)-(.+)$/.exec(key) ?? [];
  return group ? { group, n: Number(n), field } : null;
};

const NO_DATA = /^(?:no encontrado|por confirmar)\.?$/i;

export function checkAnswer(answer: string, brief: string) {
  const errors: string[] = [];
  const notices: string[] = [];
  const requests = read(brief).fields.filter(({ section }) =>
    /^[35]\./.test(section),
  );
  const linesOfText = answer.replace(/\r/g, '').split('\n');
  const givenKeys = new Set<string>();

  /** El agente puede sumar islas o pasos: siguen las reglas de los pedidos. */
  const findAdded = (key: string) => {
    const added = numbered(key);
    const similar = requests.filter(
      (c) => added && numbered(c.key)?.group === added.group,
    );
    if (similar.some((c) => numbered(c.key)!.n >= added!.n)) return;
    return similar.find((c) => numbered(c.key)!.field === added!.field);
  };

  linesOfText.forEach((lineOfText, i) => {
    for (const [shape, what] of PRIVATE) {
      if (shape.test(lineOfText)) errors.push(`línea ${i + 1}: lleva ${what}.`);
    }
    const parts = /^- \*\*([a-z0-9-]+)\*\*(?: \([^)]*\))?:\s*(.*)$/.exec(
      lineOfText,
    );
    if (!parts) return;
    const [, key = '', text = ''] = parts;
    const where = `línea ${i + 1}, ${key}`;
    const requested =
      requests.find((c) => regex(c.key).test(key)) ?? findAdded(key);
    if (!requested) {
      errors.push(`${where}: no se pidió.`);
      return;
    }
    if (givenKeys.has(key)) errors.push(`${where}: está repetido.`);
    givenKeys.add(key);
    if (!text || NO_DATA.test(text)) {
      notices.push(`${key}: el agente no lo encontró.`);
      return;
    }
    if (
      /^isla-\d+-pieza$/.test(key) &&
      !(PIECE_NAMES as string[]).includes(text)
    ) {
      notices.push(
        `${key}: "${text}" no está en el catálogo. Ver docs/arquitectura.md, "Si ninguna pieza sirve".`,
      );
    }
    const cap = maximum(requested);
    const len = [...text].length;
    if (cap && len > cap) {
      errors.push(
        `${where}: tiene ${len} caracteres y el máximo es ${cap}. Se reescribe, no se corta.`,
      );
    }
    // Lo que se graba lo decide el guion, no el código.
    const withSource =
      requested.section.startsWith('3.') && !/-fuente$/.test(key);
    const next = linesOfText.slice(i + 1).find((r) => r.trim());
    if (withSource && !/^\s*-?\s*`?fuente:?`?:?\s*\S/i.test(next ?? '')) {
      errors.push(`${where}: falta su línea \`fuente:\`.`);
    }
  });

  const dropped = new Set<string>();
  for (const { key } of requests) {
    if ([...givenKeys].some((given) => regex(key).test(given))) continue;
    const { group, n } = numbered(key) ?? {};
    // Quitar una isla entera es una propuesta; dejarla a medias, un olvido.
    if (group && ![...givenKeys].some((k) => k.startsWith(`${group}-${n}-`))) {
      dropped.add(`${group}-${n}`);
    } else errors.push(`${key}: no vino en la respuesta.`);
  }
  for (const piece of dropped) notices.push(`${piece}: el agente la quitó.`);
  return { errors, notices };
}

function main(argList: string[]) {
  const DOCS = new URL('../docs/', import.meta.url);
  const [id, option, file] = argList;
  const doc = new URL(`proyectos/${id}.md`, DOCS);
  const brief = new URL(`pautas/${id}.md`, DOCS);
  if (!id || !existsSync(doc)) {
    throw new Error(
      `Falta docs/proyectos/${id ?? '<id>'}.md: se copia de docs/plantillas/proyecto.md.`,
    );
  }
  if (option === '--answer') {
    if (!file || !existsSync(brief)) {
      throw new Error('Uso: npm run brief -- <id> --answer <archivo>');
    }
    const { errors, notices } = checkAnswer(
      readFileSync(file, 'utf8'),
      readFileSync(brief, 'utf8'),
    );
    errors.forEach((e) => console.log(`error: ${e}`));
    notices.forEach((a) => console.log(`aviso: ${a}`));
    if (!errors.length) console.log('✓ La respuesta se puede usar.');
    process.exitCode = errors.length ? 1 : 0;
    return;
  }
  writeFileSync(
    brief,
    writeBrief(
      readFileSync(doc, 'utf8'),
      readFileSync(new URL('plantillas/pautas.md', DOCS), 'utf8'),
    ),
  );
  console.log(`✓ docs/pautas/${id}.md`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2));
}
