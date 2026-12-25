import type { Project } from '../projects/projects';
import { NETWORKS } from '../content/contact';
import { whole } from './addresses';

/*
 * Lo que leen los buscadores y las vistas previas. Va solo en español: el
 * idioma se elige en el navegador y no tiene dirección propia.
 */
export const AUTHOR = 'Sebastián Rodríguez';

export const DESCRIPTIONS = {
  home: `Portafolio de ${AUTHOR}, desarrollador full-stack en Lima. Sistemas web, apps móviles e IA que convierten procesos lentos en herramientas de todos los días.`,
  projects: `Los proyectos de ${AUTHOR}: qué problema resuelve cada uno, qué decidió y cómo funciona por dentro.`,
  project: `Un proyecto de ${AUTHOR}: el problema, las decisiones, cómo se usa y cómo funciona por dentro.`,
};

const PERSON = {
  '@type': 'Person',
  name: AUTHOR,
  url: whole('/'),
  jobTitle: 'Desarrollador full-stack',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Lima',
    addressCountry: 'PE',
  },
  sameAs: NETWORKS.map(({ url }) => url),
};

export const personData = () => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  mainEntity: PERSON,
});

export const projectCard = ({ id, name, texts }: Project) => ({
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: name,
  url: whole(`/projects/${id}`),
  // Una frase pendiente no se publica.
  ...(texts.es.phrase && { description: texts.es.phrase }),
  author: PERSON,
});
