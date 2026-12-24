import type { Clave } from './es';

// El tipo obliga a traducir cada clave: si falta una, `npm run check` falla.
export const en: Record<Clave, string> = {
  'portada.cargo': 'Full-stack developer: web, mobile and AI.',
};
