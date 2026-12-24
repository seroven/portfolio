/**
 * El correo se pone al compilar, en la variable `CORREO_CONTACTO` (también
 * sirve un archivo `.env`): no se escribe en el repositorio, que es público.
 * Sin él la página muestra la marca de pendiente. El teléfono va solo en el CV.
 */
export const CORREO: string | undefined =
  import.meta.env.CORREO_CONTACTO || process.env.CORREO_CONTACTO || undefined;

if (!CORREO && process.env.DESPLIEGUE === 'produccion') {
  throw new Error('Falta CORREO_CONTACTO: la página saldría sin correo.');
}

export const REDES = [
  {
    nombre: 'LinkedIn',
    url: 'https://linkedin.com/in/sebastianrodriguezventura',
  },
  { nombre: 'GitHub', url: 'https://github.com/seroven' },
];
