import type { Clave } from './es';

// El tipo obliga a traducir cada clave: si falta una, `npm run check` falla.
export const en: Record<Clave, string> = {
  'idioma.cambiar': 'Switch to Spanish',
  'cv.descargar': 'Download résumé',
  'nav.arriba': 'Back to top',
  'nav.cerrar': 'Close',
  'nav.contacto': 'Contact',
  'nav.experiencia': 'Experience',
  'nav.habilidades': 'Skills',
  'nav.inicio': 'Home',
  'nav.menu': 'Menu',
  'nav.principal': 'Main',
  'nav.proyectos': 'Projects',
  pendiente: 'Pending',
  'portada.cargo': 'Full-stack developer: web, mobile and AI.',
};
