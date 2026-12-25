/**
 * Lleva cada documento de proyecto al contenido del sitio. Los textos se
 * escriben desde el documento; `datos.ts` se escribe a mano y aquí se
 * comprueba que diga lo mismo.
 */
import type { Datos } from '../src/proyectos/esquema.ts';
import { leer } from './documento.ts';

type Idioma = 'es' | 'en';

const AVISO = (id: string) =>
  `# No editar: sale de docs/proyectos/${id}.md.\n# Se escribe con: npm run proyectos -- --actualizar`;

const abrir = (texto: string) => {
  const { campos } = leer(texto);
  const valor = (clave: string, idioma = '') =>
    campos.find((c) => c.clave === clave)?.valores.get(idioma)?.texto ?? '';
  /** Cuántos bloques hay de un grupo, contando por uno de sus campos. */
  const cuantos = (clave: string) => {
    const patron = new RegExp(`^${clave.replace('-n-', '-\\d+-')}$`);
    return campos.filter((c) => patron.test(c.clave)).length;
  };
  const lista = <T>(clave: string, crear: (n: number) => T) =>
    Array.from({ length: cuantos(clave) }, (_, i) => crear(i + 1));
  return { valor, lista };
};

/** Contenido de `es.md` o `en.md`. Lo que falta queda vacío. */
export function escribirTextos(texto: string, id: string, idioma: Idioma) {
  const { valor, lista } = abrir(texto);
  // JSON es YAML válido: así ningún texto se confunde con un número o una lista.
  const campo = (nombre: string, clave: string) => {
    const contenido = valor(clave, idioma);
    return contenido ? `${nombre}: ${JSON.stringify(contenido)}` : `${nombre}:`;
  };
  const elemento = (campos: string[]) => `  - ${campos.join('\n    ')}`;
  const seccion = (nombre: string, elementos: string[]) =>
    elementos.length ? [`${nombre}:`, ...elementos] : [`${nombre}: []`];
  const sueltos = (nombre: string, clave: string) =>
    seccion(
      nombre,
      lista(clave, (n) => {
        const contenido = valor(clave.replace('-n-', `-${n}-`), idioma);
        return contenido ? `  - ${JSON.stringify(contenido)}` : '  - null';
      }),
    );

  return [
    '---',
    AVISO(id),
    ...['procedencia', 'rol', 'frase', 'problema', 'resultado'].map((clave) =>
      campo(clave, clave),
    ),
    ...seccion(
      'decisiones',
      lista('decision-n-titulo', (n) =>
        elemento([
          campo('titulo', `decision-${n}-titulo`),
          campo('texto', `decision-${n}-texto`),
        ]),
      ),
    ),
    ...seccion(
      'funciones',
      lista('funcion-n-titulo', (n) =>
        elemento([
          campo('titulo', `funcion-${n}-titulo`),
          campo('texto', `funcion-${n}-texto`),
          campo('alternativo', `captura-${n}-alternativo`),
        ]),
      ),
    ),
    ...seccion(
      'numeros',
      lista('numero-n-cifra', (n) =>
        elemento([
          campo('cifra', `numero-${n}-cifra`),
          campo('texto', `numero-${n}-texto`),
        ]),
      ),
    ),
    'islas:',
    ...lista('isla-n-id', (n) =>
      [
        `  ${JSON.stringify(valor(`isla-${n}-id`))}:`,
        ...['nombre', 'tecnologia', 'funcion'].map((c) =>
          campo(c, `isla-${n}-${c}`),
        ),
      ].join('\n    '),
    ),
    ...sueltos('pasos', 'paso-n-texto'),
    ...sueltos('videos', 'video-n-alternativo'),
    '---',
    '',
  ].join('\n');
}

/** Cómo se dice en `datos.ts` cada opción del documento. */
const OPCIONES: Record<string, string> = {
  día: 'dia',
  'hielo blanco': 'hielo',
  móvil: 'movil',
  'web y móvil': 'ambas',
  'en producción': 'produccion',
  'en beta': 'beta',
  'en desarrollo': 'desarrollo',
};

/** Diferencias entre `datos.ts` y el documento. */
export function compararDatos(texto: string, datos: Datos): string[] {
  const { valor, lista } = abrir(texto);
  const opcion = (clave: string) => OPCIONES[valor(clave)] ?? valor(clave);
  const archivo = (clave: string) => valor(clave) || null;

  const esperado: Record<string, unknown> = {
    nombre: valor('nombre'),
    tipo: valor('tipo'),
    orden: Number(valor('orden')),
    ambiente: opcion('ambiente'),
    plataforma: opcion('plataforma'),
    tecnologias: valor('tecnologias')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    situacion: opcion('situacion') || null,
    datosFicticios: valor('datos-ficticios') === 'sí',
    // Un enlace sin dirección todavía no se puede publicar.
    enlaces: lista('enlace-n-url', (n) => ({
      tipo: valor(`enlace-${n}-tipo`),
      url: valor(`enlace-${n}-url`),
    })).filter(({ url }) => url),
    videos: lista('video-n-plataforma', (n) => ({
      marco: valor(`video-${n}-plataforma`),
      archivo: archivo(`video-${n}-archivo`),
    })),
    capturas: lista('captura-n-medidas', (n) => ({
      marco: valor(`captura-${n}-medidas`).startsWith('1080')
        ? 'celular'
        : 'navegador',
      archivo: archivo(`captura-${n}-archivo`),
    })),
    islas: lista('isla-n-id', (n) => [
      valor(`isla-${n}-id`),
      valor(`isla-${n}-pieza`),
    ]),
    pasos: lista('paso-n-ruta', (n) =>
      valor(`paso-${n}-ruta`)
        .split(',')
        .map((ruta) => ruta.split('>').map((isla) => isla.trim())),
    ),
  };
  const actual: Record<string, unknown> = {
    ...datos,
    islas: datos.mapa.islas.map(({ id, pieza }) => [id, pieza]),
    pasos: datos.mapa.pasos,
  };
  return Object.entries(esperado)
    .filter(([c, v]) => JSON.stringify(v) !== JSON.stringify(actual[c]))
    .map(
      ([c, v]) =>
        `datos.ts, ${c}: dice ${JSON.stringify(actual[c])} y el documento ${JSON.stringify(v)}.`,
    );
}
