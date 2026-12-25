import { z } from 'astro/zod';
import type { NombreAmbiente } from '../ambientes/base';
import type { NombrePieza } from '../ambientes/mapa/piezas';

/**
 * Máximos con espacios. Son los de docs/plantillas/proyecto.md: una prueba
 * comprueba que coincidan.
 */
export const MAXIMOS = {
  frase: 90,
  problema: 220,
  resultado: 180,
  'decision-n-titulo': 35,
  'decision-n-texto': 110,
  'funcion-n-titulo': 30,
  'funcion-n-texto': 90,
  'numero-n-texto': 50,
  'isla-n-nombre': 20,
  'isla-n-tecnologia': 28,
  'isla-n-funcion': 70,
  'paso-n-texto': 50,
} as const;
export const MAXIMO_PRINCIPALES = 5;

/**
 * Un campo vacío es un pendiente y se ve marcado en el sitio. Un campo que no
 * está es un error.
 */
const texto = (campo?: keyof typeof MAXIMOS) =>
  z
    .string({ error: 'falta el campo; si está pendiente, déjalo vacío' })
    .refine((t) => !campo || [...t].length <= MAXIMOS[campo], {
      error: ({ input }) =>
        `tiene ${[...String(input)].length} caracteres, máximo ${MAXIMOS[campo!]}`,
    })
    .nullable();

/** `es.md` y `en.md`: lo que cambia con el idioma. */
export const esquemaTextos = z.strictObject({
  procedencia: texto(),
  rol: texto(),
  frase: texto('frase'),
  problema: texto('problema'),
  resultado: texto('resultado'),
  decisiones: z
    .array(
      z.strictObject({
        titulo: texto('decision-n-titulo'),
        texto: texto('decision-n-texto'),
      }),
    )
    .min(2, 'deben ser 2 o 3')
    .max(3, 'deben ser 2 o 3'),
  funciones: z
    .array(
      z.strictObject({
        titulo: texto('funcion-n-titulo'),
        texto: texto('funcion-n-texto'),
        /** Describe la captura de esta función. */
        alternativo: texto(),
      }),
    )
    .length(3, 'deben ser 3'),
  /** Vacío si no hay cifras reales: la sección no aparece. */
  numeros: z
    .array(z.strictObject({ cifra: texto(), texto: texto('numero-n-texto') }))
    .max(3, 'deben ser 2 o 3, o ninguno')
    .refine((lista) => lista.length !== 1, 'deben ser 2 o 3, o ninguno'),
  /** Por el id que cada isla tiene en `datos.ts`. */
  islas: z.record(
    z.string(),
    z.strictObject({
      nombre: texto('isla-n-nombre'),
      tecnologia: texto('isla-n-tecnologia'),
      funcion: texto('isla-n-funcion'),
    }),
  ),
  pasos: z.array(texto('paso-n-texto')),
  /** Lo que se ve en cada video, en el orden de `datos.ts`. */
  videos: z.array(texto()),
});
export type Textos = z.infer<typeof esquemaTextos>;

const marco = z.enum(['navegador', 'celular']);
/** Nombre dentro de `medios/`. Es `null` mientras no exista. */
const archivo = z.string().nullable();
const lugar = z.tuple([z.number(), z.number()]);
const rutas = z.array(z.array(z.string()).min(1));

/** `datos.ts`: lo que es igual en los dos idiomas. */
export const esquemaDatos = z.strictObject({
  nombre: z.string().min(1),
  /** Principal: landing y cine. Secundario: solo el cine. */
  tipo: z.enum(['principal', 'secundario']),
  orden: z.int().positive(),
  ambiente: z.custom<NombreAmbiente>((v) => typeof v === 'string'),
  plataforma: z.enum(['web', 'movil', 'ambas']),
  /** Las principales. Son nombres propios: no se traducen. */
  tecnologias: z.array(z.string().min(1)).max(4, 'son 4 como máximo'),
  situacion: z
    .enum(['produccion', 'beta', 'desarrollo', 'retirado'])
    .nullable(),
  /** Muestra la nota "Demostración con datos ficticios". */
  datosFicticios: z.boolean(),
  enlaces: z
    .array(
      z.strictObject({
        tipo: z.enum(['web', 'android', 'ios', 'repositorio']),
        url: z.url({ protocol: /^https$/, error: 'debe empezar con https://' }),
      }),
    )
    .max(3, 'son 3 como máximo'),
  /** La portada de cada video es una imagen con su mismo nombre, en `.webp`. */
  videos: z
    .array(z.strictObject({ marco, archivo }))
    .min(1, 'debe haber 1 o 2')
    .max(2, 'debe haber 1 o 2'),
  /** Una por función, en el mismo orden. */
  capturas: z
    .array(z.strictObject({ marco, archivo }))
    .length(3, 'deben ser 3'),
  mapa: z.strictObject({
    forma: z.int(),
    islas: z
      .array(
        z.strictObject({
          id: z.string(),
          pieza: z.custom<NombrePieza>((v) => typeof v === 'string'),
          lugar,
          enCelular: lugar,
        }),
      )
      .min(3, 'deben ser de 3 a 7')
      .max(7, 'deben ser de 3 a 7'),
    pasos: z.array(rutas).min(3, 'deben ser 3 o 4').max(4, 'deben ser 3 o 4'),
    uniones: rutas.optional(),
  }),
});
export type Datos = z.infer<typeof esquemaDatos>;
