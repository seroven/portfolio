export const IDIOMAS = ['es', 'en'] as const;
export type Idioma = (typeof IDIOMAS)[number];
/** Un mismo texto en los dos idiomas. */
export type EnIdiomas = Record<Idioma, string>;

/**
 * Un atributo no puede llevar dos textos a la vez, como sí hace la página.
 * Sale en español y `cambio.ts` lo pasa al idioma que se está viendo. Uno por
 * elemento: `<img {...atributo('alt', { es, en })} />`.
 */
export const atributo = (
  nombre: 'alt' | 'aria-label' | 'title',
  textos: EnIdiomas,
) => ({
  [nombre]: textos.es,
  'data-traducir': nombre,
  'data-es': textos.es,
  'data-en': textos.en,
});
