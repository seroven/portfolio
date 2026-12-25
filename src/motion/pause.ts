/** Avisa a quien reproduce videos de que los pausaron o siguieron. */
export const PAUSE_CHANGE = 'videos:pause';

let arePaused = false;
/** El visitante los detuvo, y siguen así en todo el sitio. */
export const pausedVideos = () => arePaused;

function mark() {
  for (const button of document.querySelectorAll('[data-pause]')) {
    button.setAttribute('aria-pressed', String(arePaused));
  }
}

export function initPause() {
  document.addEventListener('click', ({ target }) => {
    if (!(target instanceof Element) || !target.closest('[data-pause]')) return;
    arePaused = !arePaused;
    mark();
    document.dispatchEvent(new Event(PAUSE_CHANGE));
  });
  document.addEventListener('astro:after-swap', mark);
}
