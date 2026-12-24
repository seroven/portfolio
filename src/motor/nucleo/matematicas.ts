export const limitar = (x: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, x));

export const mezclar = (a: number, b: number, t: number) => a + (b - a) * t;

/** Pasa de 0 a 1 entre `a` y `b`, con entrada y salida lentas. */
export const suavizar = (a: number, b: number, x: number) => {
  const q = limitar((x - a) / (b - a));
  return q * q * (3 - 2 * q);
};

/** Va de 0 a 1 pasándose un poco al final. */
export const rebotar = (q: number) =>
  q <= 0
    ? 0
    : q >= 1
      ? 1
      : 1 + 2.7 * Math.pow(q - 1, 3) + 1.7 * Math.pow(q - 1, 2);

/** Cuánto acercarse a una meta en `dt` segundos, sin depender de los cuadros. */
export const acercar = (dt: number, rapidez: number) =>
  1 - Math.exp(-dt * rapidez);

/** Valor fijo entre 0 y 1 para cada par de números. */
export const revolver = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const ruido = (x: number, y: number) => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = x - i;
  const v = y - j;
  return mezclar(
    mezclar(revolver(i, j), revolver(i + 1, j), u),
    mezclar(revolver(i, j + 1), revolver(i + 1, j + 1), u),
    v,
  );
};

export type Azar = () => number;

/** Azar repetible: la misma semilla da siempre el mismo paisaje. */
export const crearAzar = (semilla: number): Azar => {
  let n = semilla;
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
};
