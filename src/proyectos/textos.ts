import type { Idioma } from '../i18n/idiomas';
import type { Textos } from './esquema';

type EnAmbos = Record<Idioma, string | null>;

/** Para leer un mismo texto de un proyecto en los dos idiomas. */
export const enAmbos =
  (textos: Record<Idioma, Textos>) =>
  (leer: (t: Textos) => string | null): EnAmbos => ({
    es: leer(textos.es),
    en: leer(textos.en),
  });
