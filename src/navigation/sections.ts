import type { TextKey } from '../i18n/es';

interface Section {
  /** Id de la sección en la landing. */
  id: string;
  key: TextKey;
  href: string;
}

/** En el orden de la barra. "Proyectos" lleva al cine, no a la landing. */
export const SECTIONS: Section[] = [
  { id: 'projects', key: 'nav.projects', href: '/projects' },
  { id: 'skills', key: 'nav.skills', href: '/#skills' },
  { id: 'experience', key: 'nav.experience', href: '/#experience' },
];
export const CONTACT: Section = {
  id: 'contact',
  key: 'nav.contact',
  href: '/#contact',
};
