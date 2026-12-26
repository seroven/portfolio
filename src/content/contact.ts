import { PRODUCTION } from '../deployment';

/**
 * El correo se pone al compilar, en la variable `CONTACT_EMAIL` (también
 * sirve un archivo `.env`): no se escribe en el repositorio, que es público.
 * Sin él la página muestra la marca de pendiente. El teléfono va solo en el CV.
 */
export const EMAIL: string | undefined =
  import.meta.env.CONTACT_EMAIL || process.env.CONTACT_EMAIL || undefined;

if (!EMAIL && PRODUCTION) {
  throw new Error('Falta CONTACT_EMAIL: la página saldría sin correo.');
}

export const NETWORKS = [
  {
    name: 'LinkedIn',
    url: 'https://linkedin.com/in/sebastianrodriguezventura',
  },
  { name: 'GitHub', url: 'https://github.com/seroven' },
];
