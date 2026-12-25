/**
 * Lee y revisa los documentos de proyecto. Todo lo que exige sale de
 * docs/plantillas/proyecto.md: aquí no se repite ningún campo ni máximo.
 */
import {
  categoriaDe,
  NOMBRES_CATEGORIAS,
} from '../src/proyectos/arquitectura.ts';

export const ESTADOS = ['Definido', 'Por afinar', 'Falta'] as const;
export type Estado = (typeof ESTADOS)[number];

interface Valor {
  estado?: string;
  texto: string;
}

interface Campo {
  clave: string;
  linea: number;
  seccion: string;
  grupo?: string;
  /** Lo que va entre paréntesis, sin el estado: máximo, opciones… */
  reglas: string[];
  /** Con idiomas usa "es" y "en"; sin idiomas, "". */
  valores: Map<string, Valor>;
}

interface Documento {
  secciones: string[];
  grupos: string[];
  campos: Campo[];
  /** Líneas de cada sección que no son campos. */
  sueltas: { linea: number; seccion: string; texto: string }[];
}

export interface Resultado {
  errores: string[];
  avisos: string[];
}

const PENDIENTES = '8. Pendientes';
const HISTORIAL = '9. Historial del documento';
const TOTAL = /^\*\*Total de la ficha:\*\* máx\. (\d+) palabras/;

const largo = (texto: string) => [...texto].length;
const contarPalabras = (texto: string) =>
  texto.split(/\s+/).filter(Boolean).length;

/** Quita los comentarios sin mover los números de línea. */
const sinComentarios = (texto: string) =>
  texto.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ''));

export function leer(texto: string): Documento {
  const doc: Documento = { secciones: [], grupos: [], campos: [], sueltas: [] };
  let seccion = '';
  let grupo: string | undefined;

  sinComentarios(texto.replace(/\r/g, ''))
    .split('\n')
    .forEach((cruda, i) => {
      const renglon = cruda.trimEnd();
      const linea = i + 1;
      if (!renglon.trim() || renglon.startsWith('# ')) return;

      if (renglon.startsWith('## ')) {
        seccion = renglon.slice(3);
        grupo = undefined;
        doc.secciones.push(seccion);
        return;
      }
      if (renglon.startsWith('### ')) {
        grupo = renglon.slice(4);
        doc.grupos.push(grupo);
        return;
      }

      const campo =
        /^- \*\*([a-z0-9-]+)\*\*(?: \(([^)]*)\))?(?::\s*(.*))?$/.exec(renglon);
      if (campo) {
        const partes = campo[2]?.split('; ') ?? [];
        const estado = partes.find((p) => ESTADOS.includes(p as Estado));
        doc.campos.push({
          clave: campo[1]!,
          linea,
          seccion,
          grupo,
          reglas: partes.filter((p) => p !== estado),
          valores:
            campo[3] === undefined
              ? new Map()
              : new Map([['', { estado, texto: campo[3] }]]),
        });
        return;
      }

      const idioma = /^ {2}- (es|en) \(([^)]*)\):\s*(.*)$/.exec(renglon);
      const ultimo = doc.campos.at(-1);
      if (idioma && ultimo?.seccion === seccion) {
        ultimo.valores.set(idioma[1]!, {
          estado: idioma[2],
          texto: idioma[3]!,
        });
        return;
      }
      doc.sueltas.push({ linea, seccion, texto: renglon });
    });
  return doc;
}

const regla = (campo: Campo, nombre: string) =>
  campo.reglas.find((r) => r.startsWith(nombre))?.slice(nombre.length);

/** Máximo de caracteres de un campo de la plantilla, si tiene. */
export const maximo = (campo: Campo) => {
  const valor = regla(campo, 'máx. ');
  return valor === undefined ? undefined : Number(valor);
};

const comoPatron = (clave: string) =>
  new RegExp(`^${clave.replace(/-n(?=-|$)/, '-(\\d+)')}$`);

const buscar = (plantilla: Documento, clave: string) =>
  plantilla.campos.find((c) => comoPatron(c.clave).test(clave));

const valorDe = (doc: Documento, clave: string) =>
  doc.campos.find((c) => c.clave === clave)?.valores.get('')?.texto;

function revisarCampo(campo: Campo, modelo: Campo, r: Resultado) {
  const donde = `línea ${campo.linea}, ${campo.clave}`;
  if (campo.reglas.join('; ') !== modelo.reglas.join('; ')) {
    r.errores.push(
      `${donde}: el paréntesis debe decir "${modelo.reglas.join('; ')}", como en la plantilla.`,
    );
  }

  for (const idioma of modelo.valores.keys()) {
    if (!campo.valores.has(idioma)) {
      r.errores.push(
        `${donde}: falta ${idioma ? `la línea "${idioma}"` : 'poner ":" y el valor'}.`,
      );
    }
  }

  for (const [idioma, { estado, texto }] of campo.valores) {
    const lugar = idioma ? `${donde} (${idioma})` : donde;
    if (!modelo.valores.has(idioma)) {
      r.errores.push(`${lugar}: sobra, la plantilla no lo tiene.`);
      continue;
    }
    if (!estado || !ESTADOS.includes(estado as Estado)) {
      r.errores.push(`${lugar}: el estado debe ser ${ESTADOS.join(', ')}.`);
      continue;
    }
    if (estado === 'Falta') {
      if (texto) r.errores.push(`${lugar}: dice "Falta", pero tiene valor.`);
      continue;
    }
    if (!texto) {
      r.errores.push(`${lugar}: dice "${estado}", pero está vacío.`);
      continue;
    }

    const tope = maximo(modelo);
    if (tope !== undefined && largo(texto) > tope) {
      // Un texto por afinar se va a rehacer: solo se avisa.
      const lista = estado === 'Definido' ? r.errores : r.avisos;
      lista.push(`${lugar}: tiene ${largo(texto)} caracteres, máximo ${tope}.`);
    }
    const opciones = regla(modelo, 'opciones: ')?.split(', ');
    if (opciones && !opciones.includes(texto)) {
      r.errores.push(
        `${lugar}: "${texto}" no es una opción. Usa: ${opciones.join(', ')}.`,
      );
    }
    if (modelo.reglas.includes('número') && !/^\d+$/.test(texto)) {
      r.errores.push(`${lugar}: debe ser un número.`);
    }
  }
}

function revisarGrupo(
  nombre: string,
  doc: Documento,
  plantilla: Documento,
  r: Resultado,
) {
  const rango = /\(de (\d+) a (\d+)(, opcional)?\)$/.exec(nombre);
  if (!rango) return;
  const [minimo, tope] = [Number(rango[1]), Number(rango[2])];
  const modelos = plantilla.campos.filter((c) => c.grupo === nombre);
  const claves = new Set(doc.campos.map((c) => c.clave));
  const numeros = new Set<number>();
  for (const clave of claves) {
    for (const modelo of modelos) {
      const n = comoPatron(modelo.clave).exec(clave)?.[1];
      if (n) numeros.add(Number(n));
    }
  }

  const cantidad = numeros.size;
  if (!cantidad && rango[3]) return;
  if (cantidad < minimo || cantidad > tope) {
    r.errores.push(`"${nombre}": hay ${cantidad}.`);
  }
  for (const n of numeros) {
    if (n < 1 || n > cantidad) {
      r.errores.push(
        `"${nombre}": la numeración debe ir de 1 en 1, sin saltos.`,
      );
      break;
    }
  }
  for (const n of numeros) {
    for (const modelo of modelos) {
      const clave = modelo.clave.replace(/-n(?=-|$)/, `-${n}`);
      if (!claves.has(clave)) r.errores.push(`Falta el campo ${clave}.`);
    }
  }
}

function revisarRutas(doc: Documento, plantilla: Documento, r: Resultado) {
  const islas = new Set<string>();
  for (const campo of doc.campos) {
    const id =
      /^isla-\d+-id$/.test(campo.clave) && campo.valores.get('')?.texto;
    if (!id) continue;
    if (islas.has(id)) {
      r.errores.push(`línea ${campo.linea}: la isla "${id}" está repetida.`);
    }
    islas.add(id);
  }
  for (const campo of doc.campos) {
    if (!buscar(plantilla, campo.clave)?.reglas.includes('ruta')) continue;
    const texto = campo.valores.get('')?.texto;
    if (!texto) continue;
    for (const id of texto.split(/[>,]/).map((p) => p.trim())) {
      if (!islas.has(id)) {
        r.errores.push(
          `línea ${campo.linea}, ${campo.clave}: no existe la isla "${id}".`,
        );
      }
    }
  }
}

/**
 * Cada parte de la arquitectura se responde, y lo que existe se ve en el mapa
 * o se avisa: así nada queda fuera sin que alguien lo decida.
 */
function revisarCapas(doc: Documento, r: Resultado) {
  const conIsla = new Set(
    doc.campos
      .filter((c) => /^isla-\d+-pieza$/.test(c.clave))
      .map((c) => categoriaDe(c.valores.get('')?.texto ?? '')),
  );
  for (const categoria of NOMBRES_CATEGORIAS) {
    const texto = valorDe(doc, `capa-${categoria}`);
    if (!texto) continue;
    const ausente = /^no tiene/i.test(texto);
    if (ausente && !/^No tiene: \S/.test(texto)) {
      r.errores.push(`capa-${categoria}: usa "No tiene: motivo".`);
    }
    if (ausente && conIsla.has(categoria)) {
      r.errores.push(
        `capa-${categoria}: dice que no tiene, pero hay una isla de esa categoría.`,
      );
    }
    if (!ausente && !conIsla.has(categoria)) {
      r.avisos.push(
        `capa-${categoria}: existe y no tiene isla. Ver docs/arquitectura.md.`,
      );
    }
  }
}

function revisarTotal(texto: string, doc: Documento, r: Resultado) {
  const tope = Number(
    texto
      .split('\n')
      .map((l) => TOTAL.exec(l)?.[1])
      .find(Boolean),
  );
  for (const idioma of ['es', 'en']) {
    const valores = doc.campos
      .filter((c) => /^[345]\./.test(c.seccion))
      .flatMap((c) => c.valores.get(idioma) ?? []);
    const total = valores.reduce((n, v) => n + contarPalabras(v.texto), 0);
    if (total <= tope) continue;
    const cerrado = valores.every((v) => v.estado === 'Definido');
    (cerrado ? r.errores : r.avisos).push(
      `La ficha en "${idioma}" tiene ${total} palabras, máximo ${tope}.`,
    );
  }
}

/**
 * Texto que debe llevar la sección 8, según los estados del documento. Los
 * textos que solo esperan su traducción se cuentan aparte, sin enumerarlos.
 */
export function pendientes(texto: string): string {
  const doc = leer(texto);
  const estado = (c: Campo, idioma: string) => c.valores.get(idioma)?.estado;
  const lineas = (['Falta', 'Por afinar'] as const).flatMap((buscado) =>
    doc.secciones.flatMap((seccion) => {
      const claves = doc.campos
        .filter((c) => c.seccion === seccion)
        .flatMap((c) => {
          if ([estado(c, ''), estado(c, 'es')].includes(buscado)) {
            return [`\`${c.clave}\``];
          }
          return buscado === 'Por afinar' && estado(c, 'en') === buscado
            ? [`\`${c.clave}\` (en)`]
            : [];
        });
      const titulo = seccion.replace(/^\d+\. /, '');
      return claves.length
        ? [`- **${buscado}, ${titulo}:** ${claves.join(', ')}`]
        : [];
    }),
  );
  const sinTraducir = doc.campos.filter(
    (c) => estado(c, 'en') === 'Falta' && estado(c, 'es') !== 'Falta',
  ).length;
  if (sinTraducir)
    lineas.push(
      `- **Falta traducir:** ${sinTraducir} ${sinTraducir === 1 ? 'texto' : 'textos'}`,
    );
  return lineas.length ? lineas.join('\n') : 'Nada pendiente.';
}

/** Devuelve el documento con la sección 8 al día. */
export function actualizar(texto: string): string {
  const inicio = texto.indexOf(`## ${PENDIENTES}`);
  const fin = texto.indexOf(`## ${HISTORIAL}`);
  if (inicio < 0 || fin < inicio) return texto;
  return `${texto.slice(0, inicio)}## ${PENDIENTES}\n\n${pendientes(texto)}\n\n${texto.slice(fin)}`;
}

export function revisar(
  texto: string,
  textoPlantilla: string,
  id?: string,
): Resultado {
  const r: Resultado = { errores: [], avisos: [] };
  const plantilla = leer(textoPlantilla);
  const doc = leer(texto);

  for (const tipo of ['secciones', 'grupos'] as const) {
    if (doc[tipo].join('\n') !== plantilla[tipo].join('\n')) {
      const faltan = plantilla[tipo].filter((s) => !doc[tipo].includes(s));
      const sobran = doc[tipo].filter((s) => !plantilla[tipo].includes(s));
      const detalle = [
        faltan.length && `faltan ${faltan.map((s) => `"${s}"`).join(', ')}`,
        sobran.length && `sobran ${sobran.map((s) => `"${s}"`).join(', ')}`,
      ].filter(Boolean);
      r.errores.push(
        `Los títulos no coinciden con la plantilla: ${detalle.join('; ') || 'están repetidos o en otro orden'}.`,
      );
    }
  }

  const vistas = new Set<string>();
  for (const campo of doc.campos) {
    const modelo = buscar(plantilla, campo.clave);
    if (!modelo) {
      r.errores.push(
        `línea ${campo.linea}: el campo "${campo.clave}" no existe en la plantilla.`,
      );
      continue;
    }
    if (vistas.has(campo.clave)) {
      r.errores.push(`línea ${campo.linea}: "${campo.clave}" está repetido.`);
    }
    vistas.add(campo.clave);
    if (campo.seccion !== modelo.seccion || campo.grupo !== modelo.grupo) {
      r.errores.push(
        `línea ${campo.linea}: "${campo.clave}" va en "${modelo.grupo ?? modelo.seccion}".`,
      );
    }
    revisarCampo(campo, modelo, r);
  }

  const principal = valorDe(doc, 'tipo') === 'principal';
  for (const modelo of plantilla.campos) {
    if (/-n(-|$)/.test(modelo.clave)) continue;
    if (modelo.reglas.includes('solo principal') && !principal) continue;
    if (!vistas.has(modelo.clave)) {
      r.errores.push(`Falta el campo ${modelo.clave}.`);
    }
  }
  for (const grupo of plantilla.grupos) revisarGrupo(grupo, doc, plantilla, r);

  for (const { linea, seccion, texto: suelta } of doc.sueltas) {
    if (seccion === PENDIENTES || seccion === HISTORIAL) continue;
    if (plantilla.sueltas.some((s) => s.texto === suelta)) continue;
    r.errores.push(`línea ${linea}: no se entiende "${suelta.trim()}".`);
  }

  revisarRutas(doc, plantilla, r);
  revisarCapas(doc, r);
  revisarTotal(textoPlantilla, doc, r);

  const actual = valorDe(doc, 'id');
  if (id && actual && actual !== id) {
    r.errores.push(`El id es "${actual}", pero el archivo se llama "${id}".`);
  }
  const historial = doc.sueltas.filter((s) => s.seccion === HISTORIAL);
  if (!historial.length) r.errores.push('El historial está vacío.');
  for (const { linea, texto: entrada } of historial) {
    if (!/^- \d{4}-\d{2}-\d{2}: \S/.test(entrada)) {
      r.errores.push(`línea ${linea}: usa "- AAAA-MM-DD: qué cambió".`);
    }
  }
  if (actualizar(texto) !== texto) {
    r.errores.push(
      'Los pendientes no están al día: ejecuta `npm run proyectos -- --actualizar`.',
    );
  }
  return r;
}

/** Comprueba que las pautas usen los campos y máximos de la plantilla. */
export function revisarPautas(texto: string, textoPlantilla: string): string[] {
  const plantilla = leer(textoPlantilla);
  return leer(texto).campos.flatMap((campo) => {
    const modelo = plantilla.campos.find(
      (c) => c.clave === campo.clave || comoPatron(c.clave).test(campo.clave),
    );
    if (!modelo) {
      return [
        `línea ${campo.linea}: "${campo.clave}" no existe en la plantilla.`,
      ];
    }
    return maximo(campo) === maximo(modelo)
      ? []
      : [
          `línea ${campo.linea}, ${campo.clave}: el máximo no coincide con la plantilla (${maximo(modelo) ?? 'no tiene'}).`,
        ];
  });
}
