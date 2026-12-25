export const LANGUAGES = ['es', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];
/** Un mismo texto en los dos idiomas. */
export type Localized = Record<Language, string>;

/**
 * Un atributo no puede llevar dos textos a la vez, como sí hace la página.
 * Sale en español y `change.ts` lo pasa al idioma que se está viendo. Uno por
 * elemento: `<img {...attribute('alt', { es, en })} />`.
 */
export const attribute = (
  name: 'alt' | 'aria-label' | 'title',
  texts: Localized,
) => ({
  [name]: texts.es,
  'data-translate': name,
  'data-es': texts.es,
  'data-en': texts.en,
});
