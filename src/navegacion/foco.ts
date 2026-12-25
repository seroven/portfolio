import { laminaActual } from '../landing/laminas';
import { buscar } from '../transiciones/vista';

/** Un texto puede seguir oculto hasta que la cámara llegue a su sección. */
const ESPERA_MAXIMA = 4000;
let turno = 0;

/** Estas secciones son paradas de otra más larga y su ancla no trae título. */
const PARADAS: Record<string, string> = {
  skills: '[data-inmersion] h2',
  projects: '[data-puente] h2',
  contact: '[data-etapa]:last-of-type h2',
};

const tituloDe = (id: string) =>
  buscar(PARADAS[id] ?? `#${CSS.escape(id)} :is(h1, h2, h3)`);

/** El título de lo que se está viendo. */
function tituloActual() {
  const id = decodeURIComponent(location.hash.slice(1));
  // Al volver a la landing se cae en la lámina que se dejó, no en la dirección.
  return (
    laminaActual()?.querySelector<HTMLElement>('h3') ??
    (id ? tituloDe(id) : null)
  );
}

/**
 * Lleva el foco al título al que se llegó: el lector de pantalla lo lee y Tab
 * sigue desde ahí. Si el visitante hace algo antes, no se le quita el foco.
 */
export function enfocarTitulo(elegir = tituloActual) {
  const mio = ++turno;
  const antes = document.activeElement;
  const limite = performance.now() + ESPERA_MAXIMA;
  const intentar = () => {
    if (mio !== turno || document.activeElement !== antes) return;
    const titulo = elegir() ?? buscar('main h1');
    if (titulo) {
      if (!titulo.hasAttribute('tabindex')) titulo.tabIndex = -1;
      titulo.focus({ preventScroll: true });
      if (document.activeElement === titulo) return;
    }
    if (performance.now() < limite) requestAnimationFrame(intentar);
  };
  intentar();
}

export function iniciarFoco() {
  let primera = true;
  document.addEventListener('astro:page-load', () => {
    // Al abrir el sitio, el navegador ya empieza por el principio.
    if (!primera) enfocarTitulo();
    primera = false;
  });
  for (const evento of ['keydown', 'pointerdown']) {
    addEventListener(evento, () => void turno++, { capture: true });
  }
  document.addEventListener(
    'click',
    (evento) => {
      const { target } = evento;
      if (!(target instanceof Element)) return;
      if (target.closest('[data-saltar]')) {
        evento.preventDefault();
        evento.stopPropagation();
        enfocarTitulo();
        return;
      }
      const enlace = target.closest('a');
      if (!enlace?.hash || enlace.origin !== location.origin) return;
      if (enlace.pathname !== location.pathname) return;
      const id = decodeURIComponent(enlace.hash.slice(1));
      // Dentro de la landing no hay página nueva que avise.
      setTimeout(() => enfocarTitulo(() => tituloDe(id)));
    },
    { capture: true },
  );
}
