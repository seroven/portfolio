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
  'habilidades.mias': 'My skills',
  'portada.contactar': 'Contact me',
  'portada.frase': 'I turn slow processes into systems people use every day.',
  'portada.proyectos': 'See projects',
  'lamina.rol': 'My role',
  'lamina.todos': 'See all',
  'lamina.ver': 'See project',
  'puente.frase': 'All of that, put to work.',
  'portada.cargo': 'Full-stack developer: web, mobile and AI.',
};
