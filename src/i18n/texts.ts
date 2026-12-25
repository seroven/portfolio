import { en } from './en';
import { es, type TextKey } from './es';
import type { Localized } from './languages';

/** Un texto de la interfaz en los dos idiomas, para atributos y títulos. */
export const texts = (key: TextKey): Localized => ({
  es: es[key],
  en: en[key],
});
