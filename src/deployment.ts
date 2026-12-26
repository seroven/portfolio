/** La rama que compila Cloudflare; fuera de ahí no existe. */
const branch = process.env.WORKERS_CI_BRANCH;

/**
 * Si se compila el sitio público. Las variables de Cloudflare valen para todas
 * las ramas, así que `DEPLOYMENT` no basta: `staging` también la recibe.
 */
export const PRODUCTION =
  process.env.DEPLOYMENT === 'production' &&
  (!branch || branch === 'production');
