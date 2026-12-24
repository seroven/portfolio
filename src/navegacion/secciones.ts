import type { Clave } from '../i18n/es';

interface Seccion {
  /** Id de la sección en la landing. */
  id: string;
  clave: Clave;
  href: string;
}

/** En el orden de la barra. "Proyectos" lleva al cine, no a la landing. */
export const SECCIONES: Seccion[] = [
  { id: 'projects', clave: 'nav.proyectos', href: '/projects' },
  { id: 'skills', clave: 'nav.habilidades', href: '/#skills' },
  { id: 'experience', clave: 'nav.experiencia', href: '/#experience' },
];
export const CONTACTO: Seccion = {
  id: 'contact',
  clave: 'nav.contacto',
  href: '/#contact',
};
