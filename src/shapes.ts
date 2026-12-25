/*
 * Qué composición toca según la forma de la pantalla. Los estilos usan las
 * mismas condiciones: ver "Tamaños de pantalla" en `docs/diseno.md`.
 */

/** Un celular acostado, o una ventana igual de baja. */
export const isLandscape = (width = innerWidth, height = innerHeight) =>
  width > height && height <= 560;

/** La escena va arriba y el texto debajo: celulares y tabletas de pie. */
export const inColumn = (width = innerWidth, height = innerHeight) =>
  !isLandscape(width, height) && (width <= 800 || height >= width);
