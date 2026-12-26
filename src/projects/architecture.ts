/**
 * Las partes que puede tener un sistema y las piezas que dibujan cada una.
 * Cuándo se usa cada pieza está en docs/arquitectura.md.
 */
export const CATEGORIES = {
  ui: ['web', 'mobile', 'form', 'mic', 'lighthouse'],
  logic: ['api', 'clock', 'rules'],
  data: ['db', 'photos', 'doc'],
  ai: ['ai'],
  external: ['chat', 'email', 'antenna', 'music', 'lyrics'],
  deployment: ['crane', 'gate'],
} as const;

export type Category = keyof typeof CATEGORIES;
export type PieceName = (typeof CATEGORIES)[Category][number];

export const CATEGORY_NAMES = Object.keys(CATEGORIES) as Category[];
export const PIECE_NAMES: PieceName[] = Object.values(CATEGORIES).flat();

export const categoryOf = (piece: string) =>
  CATEGORY_NAMES.find((category) =>
    (CATEGORIES[category] as readonly string[]).includes(piece),
  );
