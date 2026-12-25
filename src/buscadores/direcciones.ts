/** El dominio, sin barra final. Se pone al compilar, en `SITIO_URL`. */
export const DOMINIO = import.meta.env.SITE?.replace(/\/$/, '') ?? null;

/** Solo producción sale en buscadores: el entorno de pruebas no compite. */
export const PUBLICO = process.env.DESPLIEGUE === 'produccion';

if (PUBLICO && !DOMINIO) {
  throw new Error(
    'Falta SITIO_URL: los enlaces compartidos no tendrían imagen.',
  );
}

/** Dirección completa si hay dominio. Las páginas van sin barra final. */
export const completa = (ruta: string) =>
  `${DOMINIO ?? ''}${ruta === '/' ? ruta : ruta.replace(/\/$/, '')}`;
