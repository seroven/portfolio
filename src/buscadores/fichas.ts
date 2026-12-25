import type { Proyecto } from '../proyectos/proyectos';
import { REDES } from '../content/contacto';
import { completa } from './direcciones';

/*
 * Lo que leen los buscadores y las vistas previas. Va solo en español: el
 * idioma se elige en el navegador y no tiene dirección propia.
 */
export const AUTOR = 'Sebastián Rodríguez';

export const DESCRIPCIONES = {
  inicio: `Portafolio de ${AUTOR}, desarrollador full-stack en Lima. Sistemas web, apps móviles e IA que convierten procesos lentos en herramientas de todos los días.`,
  proyectos: `Los proyectos de ${AUTOR}: qué problema resuelve cada uno, qué decidió y cómo funciona por dentro.`,
  proyecto: `Un proyecto de ${AUTOR}: el problema, las decisiones, cómo se usa y cómo funciona por dentro.`,
};

const PERSONA = {
  '@type': 'Person',
  name: AUTOR,
  url: completa('/'),
  jobTitle: 'Desarrollador full-stack',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Lima',
    addressCountry: 'PE',
  },
  sameAs: REDES.map(({ url }) => url),
};

export const fichaPersona = () => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  mainEntity: PERSONA,
});

export const fichaProyecto = ({ id, nombre, textos }: Proyecto) => ({
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: nombre,
  url: completa(`/projects/${id}`),
  // Una frase pendiente no se publica.
  ...(textos.es.frase && { description: textos.es.frase }),
  author: PERSONA,
});
