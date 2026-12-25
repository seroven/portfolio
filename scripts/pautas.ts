/**
 * npm run pautas -- epla                       escribe docs/pautas/epla.md con lo
 *                                              que le falta a su documento
 * npm run pautas -- epla --respuesta arch.md   revisa lo que devolvió el agente
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { NOMBRES_PIEZAS } from '../src/proyectos/arquitectura.ts';
import { leer, maximo } from './documento.ts';

type Documento = ReturnType<typeof leer>;
type Campo = Documento['campos'][number];

const valor = (campo: Campo) =>
  campo.valores.get('es') ?? campo.valores.get('');
const abierto = (campo: Campo) =>
  ['Falta', 'Por afinar'].includes(valor(campo)?.estado ?? '');
const patron = (clave: string) =>
  new RegExp(`^${clave.replace('-n', '-(\\d+)')}$`);

/** Junta lo de cada pieza: todo lo de la isla 1, después lo de la 2… */
function agrupar(renglones: string[]): string[] {
  const pieza = (renglon: string) =>
    /^- \*\*([a-z]+)-(\d+)-/.exec(renglon)?.slice(1) ?? [];
  const orden = renglones.map((renglon, i) => {
    const [grupo, n] = pieza(renglon);
    if (!grupo) return { renglon, claves: [i, 0, i] };
    // Todas van donde empieza su grupo.
    const inicio = renglones.findIndex((r) => pieza(r)[0] === grupo);
    return { renglon, claves: [inicio, Number(n), i] };
  });
  return orden
    .toSorted(
      ({ claves: a }, { claves: b }) =>
        a[0]! - b[0]! || a[1]! - b[1]! || a[2]! - b[2]!,
    )
    .map(({ renglon }) => renglon);
}

/** Pautas para el agente con acceso al código: solo pide lo pendiente. */
export function escribirPautas(proyecto: string, plantilla: string): string {
  const { campos } = leer(proyecto);
  const nombre = /^# (.+)$/m.exec(proyecto)?.[1]?.trim() ?? '';

  const definidos = campos
    .filter((c) => valor(c)?.estado === 'Definido' && valor(c)!.texto)
    .filter(({ seccion }) => !/^[2678]\. /.test(seccion))
    .map((c) => `- **${c.clave}**: ${valor(c)!.texto}`);

  const pedir = (renglon: string): string[] => {
    const partes = /^- \*\*([a-z0-9-]+)\*\*( \([^)]*\))?: (.*)$/.exec(renglon);
    if (!partes) return [renglon];
    const [, clave = '', reglas = '', ayuda = ''] = partes;
    const iguales = campos.filter((c) => patron(clave).test(c.clave));
    // Un grupo que el documento todavía no tiene se pide como viene.
    if (!iguales.length) return [renglon];
    return iguales.filter(abierto).map((c) => {
      const { texto } = valor(c)!;
      const referencia = texto ? ` Hoy dice: "${texto}"` : '';
      return `- **${c.clave}**${reglas}: ${ayuda}${referencia}`;
    });
  };

  let seccion = '';
  const renglones = plantilla
    .replace(/\r/g, '')
    .replace(/<!--[\s\S]*?-->\n\n?/g, '')
    .replaceAll('Nombre del proyecto', nombre)
    .replaceAll('[proyecto]', nombre)
    .split('\n')
    .flatMap((renglon) => {
      if (renglon.startsWith('## ')) seccion = renglon;
      if (renglon.startsWith('- [Copiar los campos'))
        return definidos.length ? definidos : ['- Nada todavía.'];
      if (/^## [35]\./.test(seccion)) return pedir(renglon);
      return [renglon];
    });
  // Cada sección por su lado: lo pendiente no se mezcla con lo definido.
  const secciones = renglones.join('\n').split(/^(?=## )/m);
  return `${secciones
    .map((parte) => agrupar(parte.split('\n')).join('\n'))
    .join('')
    .trimEnd()}\n`;
}

/** Lo que nunca debe llegar a un repositorio público. */
const PRIVADO: [RegExp, string][] = [
  [/[\w.+-]+@(?!example\.|ejemplo\.)[\w-]+\.\w+/, 'un correo'],
  [/\b(?:\d{1,3}\.){3}\d{1,3}\b/, 'una dirección IP'],
  [
    /https?:\/\/(?:localhost|[\w.-]+\.(?:local|internal|lan))/,
    'una dirección interna',
  ],
  [/\b(?:sk|pk|ghp|gho|xox[bp]|AKIA|AIza|eyJ)[\w-]{12,}/, 'una clave'],
  [/(?:password|contraseña|secret|token|api_?key)\s*[:=]\s*\S+/i, 'una clave'],
];
const SIN_DATO = /^(?:no encontrado|por confirmar)\.?$/i;

export function revisarRespuesta(respuesta: string, pautas: string) {
  const errores: string[] = [];
  const avisos: string[] = [];
  const pedidos = leer(pautas).campos.filter(({ seccion }) =>
    /^[35]\./.test(seccion),
  );
  const renglones = respuesta.replace(/\r/g, '').split('\n');
  const dados = new Set<string>();

  renglones.forEach((renglon, i) => {
    for (const [forma, que] of PRIVADO) {
      if (forma.test(renglon)) errores.push(`línea ${i + 1}: lleva ${que}.`);
    }
    const partes = /^- \*\*([a-z0-9-]+)\*\*(?: \([^)]*\))?:\s*(.*)$/.exec(
      renglon,
    );
    if (!partes) return;
    const [, clave = '', texto = ''] = partes;
    const donde = `línea ${i + 1}, ${clave}`;
    const pedido = pedidos.find((c) => patron(c.clave).test(clave));
    if (!pedido) {
      errores.push(`${donde}: no se pidió.`);
      return;
    }
    if (dados.has(clave)) errores.push(`${donde}: está repetido.`);
    dados.add(clave);
    if (!texto || SIN_DATO.test(texto)) {
      avisos.push(`${clave}: el agente no lo encontró.`);
      return;
    }
    if (
      /^isla-\d+-pieza$/.test(clave) &&
      !(NOMBRES_PIEZAS as string[]).includes(texto)
    ) {
      avisos.push(
        `${clave}: "${texto}" no está en el catálogo. Ver docs/arquitectura.md, "Si ninguna pieza sirve".`,
      );
    }
    const tope = maximo(pedido);
    const largo = [...texto].length;
    if (tope && largo > tope) {
      errores.push(
        `${donde}: tiene ${largo} caracteres y el máximo es ${tope}. Se reescribe, no se corta.`,
      );
    }
    // Lo que se graba lo decide el guion, no el código.
    const conFuente =
      pedido.seccion.startsWith('3.') && !/-fuente$/.test(clave);
    const siguiente = renglones.slice(i + 1).find((r) => r.trim());
    if (conFuente && !/^\s*-?\s*`?fuente:?`?:?\s*\S/i.test(siguiente ?? '')) {
      errores.push(`${donde}: falta su línea \`fuente:\`.`);
    }
  });

  for (const { clave } of pedidos) {
    if (![...dados].some((dado) => patron(clave).test(dado))) {
      errores.push(`${clave}: no vino en la respuesta.`);
    }
  }
  return { errores, avisos };
}

function principal(argumentos: string[]) {
  const DOCS = new URL('../docs/', import.meta.url);
  const [id, opcion, archivo] = argumentos;
  const documento = new URL(`proyectos/${id}.md`, DOCS);
  const pautas = new URL(`pautas/${id}.md`, DOCS);
  if (!id || !existsSync(documento)) {
    throw new Error(
      `Falta docs/proyectos/${id ?? '<id>'}.md: se copia de docs/plantillas/proyecto.md.`,
    );
  }
  if (opcion === '--respuesta') {
    if (!archivo || !existsSync(pautas)) {
      throw new Error('Uso: npm run pautas -- <id> --respuesta <archivo>');
    }
    const { errores, avisos } = revisarRespuesta(
      readFileSync(archivo, 'utf8'),
      readFileSync(pautas, 'utf8'),
    );
    errores.forEach((e) => console.log(`error: ${e}`));
    avisos.forEach((a) => console.log(`aviso: ${a}`));
    if (!errores.length) console.log('✓ La respuesta se puede usar.');
    process.exitCode = errores.length ? 1 : 0;
    return;
  }
  writeFileSync(
    pautas,
    escribirPautas(
      readFileSync(documento, 'utf8'),
      readFileSync(new URL('plantillas/pautas.md', DOCS), 'utf8'),
    ),
  );
  console.log(`✓ docs/pautas/${id}.md`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  principal(process.argv.slice(2));
}
