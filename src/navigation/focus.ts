import { currentPanel } from '../landing/panels';
import { find } from '../transitions/view';

/** Un texto puede seguir oculto hasta que la cámara llegue a su sección. */
const MAX_WAIT = 4000;
let shiftTurn = 0;

/** Estas secciones son paradas de otra más larga y su ancla no trae título. */
const STOPS: Record<string, string> = {
  skills: '[data-dive] h2',
  projects: '[data-bridge] h2',
  contact: '[data-stage]:last-of-type h2',
};

const titleOf = (id: string) =>
  find(STOPS[id] ?? `#${CSS.escape(id)} :is(h1, h2, h3)`);

/** El título de lo que se está viendo. */
function currentTitle() {
  const id = decodeURIComponent(location.hash.slice(1));
  // Al volver a la landing se cae en la lámina que se dejó, no en la dirección.
  return (
    currentPanel()?.querySelector<HTMLElement>('h3') ??
    (id ? titleOf(id) : null)
  );
}

/**
 * Lleva el foco al título al que se llegó: el lector de pantalla lo lee y Tab
 * sigue desde ahí. Si el visitante hace algo antes, no se le quita el foco.
 */
export function focusHeading(choose = currentTitle) {
  const mine = ++shiftTurn;
  const before = document.activeElement;
  const limit = performance.now() + MAX_WAIT;
  const tryTo = () => {
    if (mine !== shiftTurn || document.activeElement !== before) return;
    const title = choose() ?? find('main h1');
    if (title) {
      if (!title.hasAttribute('tabindex')) title.tabIndex = -1;
      title.focus({ preventScroll: true });
      if (document.activeElement === title) return;
    }
    if (performance.now() < limit) requestAnimationFrame(tryTo);
  };
  tryTo();
}

export function initFocus() {
  let first = true;
  document.addEventListener('astro:page-load', () => {
    // Al abrir el sitio, el navegador ya empieza por el principio.
    if (!first) focusHeading();
    first = false;
  });
  for (const ev of ['keydown', 'pointerdown']) {
    addEventListener(ev, () => void shiftTurn++, { capture: true });
  }
  document.addEventListener(
    'click',
    (ev) => {
      const { target } = ev;
      if (!(target instanceof Element)) return;
      if (target.closest('[data-jump]')) {
        ev.preventDefault();
        ev.stopPropagation();
        focusHeading();
        return;
      }
      const link = target.closest('a');
      if (!link?.hash || link.origin !== location.origin) return;
      if (link.pathname !== location.pathname) return;
      const id = decodeURIComponent(link.hash.slice(1));
      // Dentro de la landing no hay página nueva que avise.
      setTimeout(() => focusHeading(() => titleOf(id)));
    },
    { capture: true },
  );
}
