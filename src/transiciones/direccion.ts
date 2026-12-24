const normalizar = (ruta: string) => ruta.replace(/\/+$/, '') || '/';

/**
 * Si se vuelve atrás justo mientras entra otra página, el router de Astro
 * puede dejar la dirección de una con el contenido de la otra. Manda lo que se
 * ve: es lo último que pidió el visitante.
 */
export function cuidarDireccion() {
  const corregir = () => {
    const { ruta } = document.documentElement.dataset;
    if (ruta && normalizar(ruta) !== normalizar(location.pathname)) {
      history.replaceState(history.state, '', normalizar(ruta));
    }
  };
  // Al poner la página, para que nada lea la dirección equivocada, y otra vez
  // al terminar: volver atrás en ese rato la puede cambiar de nuevo.
  document.addEventListener('astro:after-swap', corregir);
  document.addEventListener('astro:page-load', corregir);
}
