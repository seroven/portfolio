const normalize = (route: string) => route.replace(/\/+$/, '') || '/';

/**
 * Si se vuelve atrás justo mientras entra otra página, el router de Astro
 * puede dejar la dirección de una con el contenido de la otra. Manda lo que se
 * ve: es lo último que pidió el visitante.
 */
export function guardAddress() {
  /** La navegación que ya se pidió y todavía no puso su página. */
  let pending: AbortSignal | null = null;
  /** La dirección que tenía la entrada del historial antes de corregirla. */
  let original: string | null = null;

  const correct = () => {
    const { route } = document.documentElement.dataset;
    if (!route || normalize(route) === normalize(location.pathname)) return;
    original ??= location.href;
    history.replaceState(history.state, '', normalize(route));
  };

  document.addEventListener('astro:before-preparation', (ev) => {
    // Si se va a otra página con la entrada corregida, recupera la suya. Sin
    // esto Astro no agrega la nueva, y volver atrás sacaría del sitio.
    if (original && ev.navigationType === 'push') {
      history.replaceState(history.state, '', original);
      original = null;
    }
    pending = ev.signal;
  });
  document.addEventListener('astro:before-swap', (ev) => {
    if (ev.signal === pending) pending = null;
  });
  // Al poner la página, para que nada lea la dirección equivocada, y otra vez
  // al terminar: volver atrás en ese rato la puede cambiar de nuevo.
  document.addEventListener('astro:after-swap', correct);
  document.addEventListener('astro:page-load', () => {
    // La que viene pondrá la suya.
    if (pending && !pending.aborted) return;
    correct();
    original = null;
  });
}
