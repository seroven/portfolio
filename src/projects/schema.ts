import { z } from 'astro/zod';
import type { EnvironmentName } from '../environments/base';
import type { PieceName } from '../environments/map/pieces';

/**
 * Máximos con espacios. Son los de docs/plantillas/proyecto.md: una prueba
 * comprueba que coincidan.
 */
export const MAX_LENGTHS = {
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
  'video-n-titulo': 22,
  'captura-n-titulo': 28,
} as const;
export const MAX_MAIN = 5;
/** Las funciones de "Cómo se usa", por su número en el documento. */
export const FEATURES = [1, 2, 3];

/**
 * Un campo vacío es un pendiente y se ve marcado en el sitio. Un campo que no
 * está es un error.
 */
const text = (field?: keyof typeof MAX_LENGTHS) =>
  z
    .string({ error: 'falta el campo; si está pendiente, déjalo vacío' })
    .refine((t) => !field || [...t].length <= MAX_LENGTHS[field], {
      error: ({ input }) =>
        `tiene ${[...String(input)].length} caracteres, máximo ${MAX_LENGTHS[field!]}`,
    })
    .nullable();

/** `es.md` y `en.md`: lo que cambia con el idioma. */
export const textsSchema = z.strictObject({
  provenance: text(),
  role: text(),
  phrase: text('frase'),
  problem: text('problema'),
  outcome: text('resultado'),
  decisions: z
    .array(
      z.strictObject({
        title: text('decision-n-titulo'),
        text: text('decision-n-texto'),
      }),
    )
    .min(2, 'deben ser 2 o 3')
    .max(3, 'deben ser 2 o 3'),
  features: z
    .array(
      z.strictObject({
        title: text('funcion-n-titulo'),
        text: text('funcion-n-texto'),
      }),
    )
    .length(FEATURES.length, 'deben ser 3'),
  /** Vacío si no hay cifras reales: la sección no aparece. */
  stats: z
    .array(z.strictObject({ figure: text(), text: text('numero-n-texto') }))
    .max(3, 'deben ser 2 o 3, o ninguno')
    .refine((list) => list.length !== 1, 'deben ser 2 o 3, o ninguno'),
  /** Por el id que cada isla tiene en `data.ts`. */
  islands: z.record(
    z.string(),
    z.strictObject({
      name: text('isla-n-nombre'),
      technology: text('isla-n-tecnologia'),
      feature: text('isla-n-funcion'),
    }),
  ),
  steps: z.array(text('paso-n-texto')),
  /** El nombre de cada uno y lo que se ve, en el orden de `data.ts`. */
  videos: z.array(
    z.strictObject({ title: text('video-n-titulo'), altText: text() }),
  ),
  screenshots: z.array(
    z.strictObject({ title: text('captura-n-titulo'), altText: text() }),
  ),
});
export type ProjectTexts = z.infer<typeof textsSchema>;

const device = z.enum(['browser', 'phone']);
/** Nombre dentro de `media/`. Es `null` mientras no exista. */
const file = z.string().nullable();
const place = z.tuple([z.number(), z.number()]);
const routes = z.array(z.array(z.string()).min(1));

/** `data.ts`: lo que es igual en los dos idiomas. */
export const dataSchema = z.strictObject({
  name: z.string().min(1),
  /** Principal: landing y cine. Secundario: solo el cine. */
  kind: z.enum(['main', 'secondary']),
  order: z.int().positive(),
  environment: z.custom<EnvironmentName>((v) => typeof v === 'string'),
  platform: z.enum(['web', 'mobile', 'both']),
  /** Las principales. Son nombres propios: no se traducen. */
  technologies: z.array(z.string().min(1)).max(4, 'son 4 como máximo'),
  status: z.enum(['production', 'beta', 'development', 'retired']).nullable(),
  /** Muestra la nota "Demostración con datos ficticios". */
  sampleData: z.boolean(),
  links: z
    .array(
      z.strictObject({
        kind: z.enum(['web', 'android', 'ios', 'repository']),
        url: z.url({ protocol: /^https$/, error: 'debe empezar con https://' }),
      }),
    )
    .max(3, 'son 3 como máximo'),
  /** La portada de cada video es una imagen con su mismo nombre, en `.webp`. */
  videos: z
    .array(z.strictObject({ device, file }))
    .min(1, 'debe haber al menos 1'),
  /** `feature` es el número de la función a la que acompaña. */
  screenshots: z
    .array(z.strictObject({ feature: z.int(), device, file }))
    .refine(
      (list) =>
        FEATURES.every((n) => list.some(({ feature }) => feature === n)) &&
        list.every(({ feature }) => FEATURES.includes(feature)),
      'cada función, de la 1 a la 3, lleva al menos una',
    ),
  map: z.strictObject({
    shape: z.int(),
    islands: z
      .array(
        z.strictObject({
          id: z.string(),
          piece: z.custom<PieceName>((v) => typeof v === 'string'),
          place,
          onPhone: place,
        }),
      )
      .min(3, 'deben ser de 3 a 7')
      .max(7, 'deben ser de 3 a 7'),
    steps: z.array(routes).min(3, 'deben ser 3 o 4').max(4, 'deben ser 3 o 4'),
    connections: routes.optional(),
  }),
});
export type ProjectData = z.infer<typeof dataSchema>;
