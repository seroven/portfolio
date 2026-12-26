import { PRODUCTION } from '../deployment';

/** El dominio, sin barra final. Se pone al compilar, en `SITE_URL`. */
export const DOMAIN = import.meta.env.SITE?.replace(/\/$/, '') ?? null;

if (PRODUCTION && !DOMAIN) {
  throw new Error(
    'Falta SITE_URL: los enlaces compartidos no tendrían imagen.',
  );
}

/** Dirección completa si hay dominio. Las páginas van sin barra final. */
export const whole = (route: string) =>
  `${DOMAIN ?? ''}${route === '/' ? route : route.replace(/\/$/, '')}`;
