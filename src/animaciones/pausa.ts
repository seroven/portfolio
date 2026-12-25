/** Avisa a quien reproduce videos de que los pausaron o siguieron. */
export const CAMBIO_PAUSA = 'videos:pausa';

let pausados = false;
/** El visitante los detuvo, y siguen así en todo el sitio. */
export const videosEnPausa = () => pausados;

function marcar() {
  for (const boton of document.querySelectorAll('[data-pausa]')) {
    boton.setAttribute('aria-pressed', String(pausados));
  }
}

export function iniciarPausa() {
  document.addEventListener('click', ({ target }) => {
    if (!(target instanceof Element) || !target.closest('[data-pausa]')) return;
    pausados = !pausados;
    marcar();
    document.dispatchEvent(new Event(CAMBIO_PAUSA));
  });
  document.addEventListener('astro:after-swap', marcar);
}
