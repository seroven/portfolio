const normalizar = (ruta: string) => ruta.replace(/\/+$/, '') || '/';

/**
 * Si se vuelve atrás justo mientras entra otra página, el router de Astro
 * puede dejar la dirección de una con el contenido de la otra. Manda lo que se
 * ve: es lo último que pidió el visitante.
 */
export function cuidarDireccion() {
  document.addEventListener('astro:page-load', () => {
    const { ruta } = document.documentElement.dataset;
    if (ruta && normalizar(ruta) !== normalizar(location.pathname)) {
      history.replaceState(history.state, '', normalizar(ruta));
    }
  });
}
