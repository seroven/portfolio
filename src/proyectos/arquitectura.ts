/**
 * Las partes que puede tener un sistema y las piezas que dibujan cada una.
 * Cuándo se usa cada pieza está en docs/arquitectura.md.
 */
export const CATEGORIAS = {
  interfaz: ['web', 'movil', 'form', 'micro', 'faro'],
  logica: ['api', 'reloj', 'reglas'],
  datos: ['db', 'fotos', 'doc'],
  ia: ['ia'],
  externos: ['chat', 'correo', 'antena', 'musica', 'letra'],
  despliegue: ['grua'],
} as const;

export type Categoria = keyof typeof CATEGORIAS;
export type NombrePieza = (typeof CATEGORIAS)[Categoria][number];

export const NOMBRES_CATEGORIAS = Object.keys(CATEGORIAS) as Categoria[];
export const NOMBRES_PIEZAS: NombrePieza[] = Object.values(CATEGORIAS).flat();

export const categoriaDe = (pieza: string) =>
  NOMBRES_CATEGORIAS.find((categoria) =>
    (CATEGORIAS[categoria] as readonly string[]).includes(pieza),
  );
