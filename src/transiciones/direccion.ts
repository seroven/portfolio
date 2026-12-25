const normalizar = (ruta: string) => ruta.replace(/\/+$/, '') || '/';

/**
 * Si se vuelve atrás justo mientras entra otra página, el router de Astro
 * puede dejar la dirección de una con el contenido de la otra. Manda lo que se
 * ve: es lo último que pidió el visitante.
 */
export function cuidarDireccion() {
  /** La navegación que ya se pidió y todavía no puso su página. */
  let pendiente: AbortSignal | null = null;
  /** La dirección que tenía la entrada del historial antes de corregirla. */
  let original: string | null = null;

  const corregir = () => {
    const { ruta } = document.documentElement.dataset;
    if (!ruta || normalizar(ruta) === normalizar(location.pathname)) return;
    original ??= location.href;
    history.replaceState(history.state, '', normalizar(ruta));
  };

  document.addEventListener('astro:before-preparation', (evento) => {
    // Si se va a otra página con la entrada corregida, recupera la suya. Sin
    // esto Astro no agrega la nueva, y volver atrás sacaría del sitio.
    if (original && evento.navigationType === 'push') {
      history.replaceState(history.state, '', original);
      original = null;
    }
    pendiente = evento.signal;
  });
  document.addEventListener('astro:before-swap', (evento) => {
    if (evento.signal === pendiente) pendiente = null;
  });
  // Al poner la página, para que nada lea la dirección equivocada, y otra vez
  // al terminar: volver atrás en ese rato la puede cambiar de nuevo.
  document.addEventListener('astro:after-swap', corregir);
  document.addEventListener('astro:page-load', () => {
    // La que viene pondrá la suya.
    if (pendiente && !pendiente.aborted) return;
    corregir();
    original = null;
  });
}
