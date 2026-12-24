import { en } from './en';
import { es, type Clave } from './es';
import type { EnIdiomas } from './idiomas';

/** Un texto de la interfaz en los dos idiomas, para atributos y títulos. */
export const textos = (clave: Clave): EnIdiomas => ({
  es: es[clave],
  en: en[clave],
});
