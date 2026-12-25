/*
 * Qué composición toca según la forma de la pantalla. Los estilos usan las
 * mismas condiciones: ver "Tamaños de pantalla" en `docs/diseno.md`.
 */

/** Un celular acostado, o una ventana igual de baja. */
export const echado = (ancho = innerWidth, alto = innerHeight) =>
  ancho > alto && alto <= 560;

/** La escena va arriba y el texto debajo: celulares y tabletas de pie. */
export const enColumna = (ancho = innerWidth, alto = innerHeight) =>
  !echado(ancho, alto) && (ancho <= 800 || alto >= ancho);
