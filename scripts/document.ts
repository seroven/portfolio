/**
 * Lee y revisa los documentos de proyecto. Todo lo que exige sale de
 * docs/plantillas/proyecto.md: aquí no se repite ningún campo ni máximo.
 */
import {
  categoryOf,
  CATEGORY_NAMES,
  type Category,
} from '../src/projects/architecture.ts';

export const STATES = ['Definido', 'Por afinar', 'Falta'] as const;
export type State = (typeof STATES)[number];

/** Cómo llama el documento a cada categoría, en sus campos `capa-…`. */
export const LAYERS: Record<Category, string> = {
  ui: 'interfaz',
  logic: 'logica',
  data: 'datos',
  ai: 'ia',
  external: 'externos',
  deployment: 'despliegue',
};

interface FieldValue {
  state?: string;
  text: string;
}

interface Field {
  key: string;
  line: number;
  section: string;
  group?: string;
  /** Lo que va entre paréntesis, sin el estado: máximo, opciones… */
  rules: string[];
  /** Con idiomas usa "es" y "en"; sin idiomas, "". */
  values: Map<string, FieldValue>;
}

interface ProjectDoc {
  sections: string[];
  groups: string[];
  fields: Field[];
  /** Líneas de cada sección que no son campos. */
  strayLines: { line: number; section: string; text: string }[];
}

export interface Outcome {
  errors: string[];
  notices: string[];
}

const PENDING = '8. Pendientes';
const HISTORY = '9. Historial del documento';
const TOTAL =
  /^\*\*Total de la ficha:\*\* máx\. (\d+) palabras por idioma, o (\d+) si es principal/;

const len = (text: string) => [...text].length;
const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Quita los comentarios sin mover los números de línea. */
const withoutComments = (text: string) =>
  text.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ''));

export function read(text: string): ProjectDoc {
  const doc: ProjectDoc = {
    sections: [],
    groups: [],
    fields: [],
    strayLines: [],
  };
  let section = '';
  let group: string | undefined;

  withoutComments(text.replace(/\r/g, ''))
    .split('\n')
    .forEach((raw, i) => {
      const lineOfText = raw.trimEnd();
      const line = i + 1;
      if (!lineOfText.trim() || lineOfText.startsWith('# ')) return;

      if (lineOfText.startsWith('## ')) {
        section = lineOfText.slice(3);
        group = undefined;
        doc.sections.push(section);
        return;
      }
      if (lineOfText.startsWith('### ')) {
        group = lineOfText.slice(4);
        doc.groups.push(group);
        return;
      }

      const field =
        /^- \*\*([a-z0-9-]+)\*\*(?: \(([^)]*)\))?(?::\s*(.*))?$/.exec(
          lineOfText,
        );
      if (field) {
        const parts = field[2]?.split('; ') ?? [];
        const state = parts.find((p) => STATES.includes(p as State));
        doc.fields.push({
          key: field[1]!,
          line,
          section,
          group,
          rules: parts.filter((p) => p !== state),
          values:
            field[3] === undefined
              ? new Map()
              : new Map([['', { state, text: field[3] }]]),
        });
        return;
      }

      const language = /^ {2}- (es|en) \(([^)]*)\):\s*(.*)$/.exec(lineOfText);
      const last = doc.fields.at(-1);
      if (language && last?.section === section) {
        last.values.set(language[1]!, {
          state: language[2],
          text: language[3]!,
        });
        return;
      }
      doc.strayLines.push({ line, section, text: lineOfText });
    });
  return doc;
}

const rule = (field: Field, name: string) =>
  field.rules.find((r) => r.startsWith(name))?.slice(name.length);

/** Máximo de caracteres de un campo de la plantilla, si tiene. */
export const maximum = (field: Field) => {
  const value = rule(field, 'máx. ');
  return value === undefined ? undefined : Number(value);
};

const asPattern = (key: string) =>
  new RegExp(`^${key.replace(/-n(?=-|$)/, '-(\\d+)')}$`);

const find = (docTemplate: ProjectDoc, key: string) =>
  docTemplate.fields.find((c) => asPattern(c.key).test(key));

const valueOf = (doc: ProjectDoc, key: string) =>
  doc.fields.find((c) => c.key === key)?.values.get('')?.text;

function checkField(field: Field, template: Field, r: Outcome) {
  const where = `línea ${field.line}, ${field.key}`;
  if (field.rules.join('; ') !== template.rules.join('; ')) {
    r.errors.push(
      `${where}: el paréntesis debe decir "${template.rules.join('; ')}", como en la plantilla.`,
    );
  }

  for (const language of template.values.keys()) {
    if (!field.values.has(language)) {
      r.errors.push(
        `${where}: falta ${language ? `la línea "${language}"` : 'poner ":" y el valor'}.`,
      );
    }
  }

  for (const [language, { state, text }] of field.values) {
    const place = language ? `${where} (${language})` : where;
    if (!template.values.has(language)) {
      r.errors.push(`${place}: sobra, la plantilla no lo tiene.`);
      continue;
    }
    if (!state || !STATES.includes(state as State)) {
      r.errors.push(`${place}: el estado debe ser ${STATES.join(', ')}.`);
      continue;
    }
    if (state === 'Falta') {
      if (text) r.errors.push(`${place}: dice "Falta", pero tiene valor.`);
      continue;
    }
    if (!text) {
      r.errors.push(`${place}: dice "${state}", pero está vacío.`);
      continue;
    }

    const cap = maximum(template);
    if (cap !== undefined && len(text) > cap) {
      // Un texto por afinar se va a rehacer: solo se avisa.
      const list = state === 'Definido' ? r.errors : r.notices;
      list.push(`${place}: tiene ${len(text)} caracteres, máximo ${cap}.`);
    }
    const options = rule(template, 'opciones: ')?.split(', ');
    if (options && !options.includes(text)) {
      r.errors.push(
        `${place}: "${text}" no es una opción. Usa: ${options.join(', ')}.`,
      );
    }
    if (template.rules.includes('número') && !/^\d+$/.test(text)) {
      r.errors.push(`${place}: debe ser un número.`);
    }
  }
}

function checkGroup(
  name: string,
  doc: ProjectDoc,
  docTemplate: ProjectDoc,
  r: Outcome,
) {
  const rangeOf =
    /\((?:de (\d+) a (\d+)(, opcional)?(?:; secundario, (\d+))?|(\d+) o más)\)$/.exec(
      name,
    );
  if (!rangeOf) return;
  const minimum = Number(rangeOf[1] ?? rangeOf[5]);
  const secondary = valueOf(doc, 'tipo') === 'secundario';
  const cap = Number((secondary && rangeOf[4]) || (rangeOf[2] ?? Infinity));
  const templates = docTemplate.fields.filter((c) => c.group === name);
  const keys = new Set(doc.fields.map((c) => c.key));
  const stats = new Set<number>();
  for (const key of keys) {
    for (const template of templates) {
      const n = asPattern(template.key).exec(key)?.[1];
      if (n) stats.add(Number(n));
    }
  }

  const amount = stats.size;
  if (!amount && rangeOf[3]) return;
  if (amount < minimum || amount > cap) {
    r.errors.push(`"${name}": hay ${amount}.`);
  }
  for (const n of stats) {
    if (n < 1 || n > amount) {
      r.errors.push(`"${name}": la numeración debe ir de 1 en 1, sin saltos.`);
      break;
    }
  }
  for (const n of stats) {
    for (const template of templates) {
      const key = template.key.replace(/-n(?=-|$)/, `-${n}`);
      if (!keys.has(key)) r.errors.push(`Falta el campo ${key}.`);
    }
  }
}

function checkRoutes(doc: ProjectDoc, docTemplate: ProjectDoc, r: Outcome) {
  const islands = new Set<string>();
  for (const field of doc.fields) {
    const id = /^isla-\d+-id$/.test(field.key) && field.values.get('')?.text;
    if (!id) continue;
    if (islands.has(id)) {
      r.errors.push(`línea ${field.line}: la isla "${id}" está repetida.`);
    }
    islands.add(id);
  }
  for (const field of doc.fields) {
    if (!find(docTemplate, field.key)?.rules.includes('ruta')) continue;
    const text = field.values.get('')?.text;
    if (!text) continue;
    for (const id of text.split(/[>,]/).map((p) => p.trim())) {
      if (!islands.has(id)) {
        r.errors.push(
          `línea ${field.line}, ${field.key}: no existe la isla "${id}".`,
        );
      }
    }
  }
}

/**
 * Cada parte de la arquitectura se responde, y lo que existe se ve en el mapa
 * o se avisa: así nada queda fuera sin que alguien lo decida.
 */
function checkLayers(doc: ProjectDoc, r: Outcome) {
  const withIsland = new Set(
    doc.fields
      .filter((c) => /^isla-\d+-pieza$/.test(c.key))
      .map((c) => categoryOf(c.values.get('')?.text ?? '')),
  );
  for (const category of CATEGORY_NAMES) {
    const text = valueOf(doc, `capa-${LAYERS[category]}`);
    if (!text) continue;
    const missing = /^no tiene/i.test(text);
    if (missing && !/^No tiene: \S/.test(text)) {
      r.errors.push(`capa-${LAYERS[category]}: usa "No tiene: motivo".`);
    }
    if (missing && withIsland.has(category)) {
      r.errors.push(
        `capa-${LAYERS[category]}: dice que no tiene, pero hay una isla de esa categoría.`,
      );
    }
    if (!missing && !withIsland.has(category)) {
      r.notices.push(
        `capa-${LAYERS[category]}: existe y no tiene isla. Ver docs/arquitectura.md.`,
      );
    }
  }
}

function checkTotal(text: string, doc: ProjectDoc, r: Outcome) {
  const caps = text
    .split('\n')
    .map((l) => TOTAL.exec(l))
    .find(Boolean);
  const cap = Number(caps?.[valueOf(doc, 'tipo') === 'principal' ? 2 : 1]);
  for (const language of ['es', 'en']) {
    const values = doc.fields
      .filter((c) => /^[345]\./.test(c.section))
      .flatMap((c) => c.values.get(language) ?? []);
    const total = values.reduce((n, v) => n + countWords(v.text), 0);
    if (total <= cap) continue;
    const closed = values.every((v) => v.state === 'Definido');
    (closed ? r.errors : r.notices).push(
      `La ficha en "${language}" tiene ${total} palabras, máximo ${cap}.`,
    );
  }
}

/**
 * Texto que debe llevar la sección 8, según los estados del documento. Los
 * textos que solo esperan su traducción se cuentan aparte, sin enumerarlos.
 */
export function pendingList(text: string): string {
  const doc = read(text);
  const state = (c: Field, language: string) => c.values.get(language)?.state;
  const lines = (['Falta', 'Por afinar'] as const).flatMap((wanted) =>
    doc.sections.flatMap((section) => {
      const keys = doc.fields
        .filter((c) => c.section === section)
        .flatMap((c) => {
          if ([state(c, ''), state(c, 'es')].includes(wanted)) {
            return [`\`${c.key}\``];
          }
          return wanted === 'Por afinar' && state(c, 'en') === wanted
            ? [`\`${c.key}\` (en)`]
            : [];
        });
      const title = section.replace(/^\d+\. /, '');
      return keys.length
        ? [`- **${wanted}, ${title}:** ${keys.join(', ')}`]
        : [];
    }),
  );
  const untranslated = doc.fields.filter(
    (c) => state(c, 'en') === 'Falta' && state(c, 'es') !== 'Falta',
  ).length;
  if (untranslated)
    lines.push(
      `- **Falta traducir:** ${untranslated} ${untranslated === 1 ? 'texto' : 'textos'}`,
    );
  return lines.length ? lines.join('\n') : 'Nada pendiente.';
}

/** Devuelve el documento con la sección 8 al día. */
export function update(text: string): string {
  const start = text.indexOf(`## ${PENDING}`);
  const end = text.indexOf(`## ${HISTORY}`);
  if (start < 0 || end < start) return text;
  return `${text.slice(0, start)}## ${PENDING}\n\n${pendingList(text)}\n\n${text.slice(end)}`;
}

export function check(
  text: string,
  templateText: string,
  id?: string,
): Outcome {
  const r: Outcome = { errors: [], notices: [] };
  const docTemplate = read(templateText);
  const doc = read(text);

  for (const kind of ['sections', 'groups'] as const) {
    if (doc[kind].join('\n') !== docTemplate[kind].join('\n')) {
      const missing = docTemplate[kind].filter((s) => !doc[kind].includes(s));
      const extra = doc[kind].filter((s) => !docTemplate[kind].includes(s));
      const detail = [
        missing.length && `faltan ${missing.map((s) => `"${s}"`).join(', ')}`,
        extra.length && `sobran ${extra.map((s) => `"${s}"`).join(', ')}`,
      ].filter(Boolean);
      r.errors.push(
        `Los títulos no coinciden con la plantilla: ${detail.join('; ') || 'están repetidos o en otro orden'}.`,
      );
    }
  }

  const views = new Set<string>();
  for (const field of doc.fields) {
    const template = find(docTemplate, field.key);
    if (!template) {
      r.errors.push(
        `línea ${field.line}: el campo "${field.key}" no existe en la plantilla.`,
      );
      continue;
    }
    if (views.has(field.key)) {
      r.errors.push(`línea ${field.line}: "${field.key}" está repetido.`);
    }
    views.add(field.key);
    if (field.section !== template.section || field.group !== template.group) {
      r.errors.push(
        `línea ${field.line}: "${field.key}" va en "${template.group ?? template.section}".`,
      );
    }
    checkField(field, template, r);
  }

  const main = valueOf(doc, 'tipo') === 'principal';
  for (const template of docTemplate.fields) {
    if (/-n(-|$)/.test(template.key)) continue;
    if (template.rules.includes('solo principal') && !main) continue;
    if (!views.has(template.key)) {
      r.errors.push(`Falta el campo ${template.key}.`);
    }
  }
  for (const group of docTemplate.groups)
    checkGroup(group, doc, docTemplate, r);

  for (const { line, section, text: loose } of doc.strayLines) {
    if (section === PENDING || section === HISTORY) continue;
    if (docTemplate.strayLines.some((s) => s.text === loose)) continue;
    r.errors.push(`línea ${line}: no se entiende "${loose.trim()}".`);
  }

  checkRoutes(doc, docTemplate, r);
  checkLayers(doc, r);
  checkTotal(templateText, doc, r);

  const current = valueOf(doc, 'id');
  if (id && current && current !== id) {
    r.errors.push(`El id es "${current}", pero el archivo se llama "${id}".`);
  }
  const history = doc.strayLines.filter((s) => s.section === HISTORY);
  if (!history.length) r.errors.push('El historial está vacío.');
  for (const { line, text: entrance } of history) {
    if (!/^- \d{4}-\d{2}-\d{2}: \S/.test(entrance)) {
      r.errors.push(`línea ${line}: usa "- AAAA-MM-DD: qué cambió".`);
    }
  }
  if (update(text) !== text) {
    r.errors.push(
      'Los pendientes no están al día: ejecuta `npm run projects -- --update`.',
    );
  }
  return r;
}

/** Comprueba que las pautas usen los campos y máximos de la plantilla. */
export function checkBrief(text: string, templateText: string): string[] {
  const docTemplate = read(templateText);
  return read(text).fields.flatMap((field) => {
    const template = docTemplate.fields.find(
      (c) => c.key === field.key || asPattern(c.key).test(field.key),
    );
    if (!template) {
      return [`línea ${field.line}: "${field.key}" no existe en la plantilla.`];
    }
    return maximum(field) === maximum(template)
      ? []
      : [
          `línea ${field.line}, ${field.key}: el máximo no coincide con la plantilla (${maximum(template) ?? 'no tiene'}).`,
        ];
  });
}
