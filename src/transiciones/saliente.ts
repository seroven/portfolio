import type { TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { foto } from './piezas';
import { SALIENTE } from './vista';

const PERSISTE = 'data-astro-transition-persist';
/** Lo escucha el motor, para soltar las escenas de la página que se fue. */
export const SE_FUE = 'vista:se-fue';

type ConMoveBefore = ParentNode & {
  moveBefore?(nodo: Node, antesDe: Node | null): void;
};

/** Mueve sin sacar del documento, si se puede: así el video no se corta. */
function ponerEnLugarDe(viejo: Element, nuevo: Element) {
  const padre = nuevo.parentNode as ConMoveBefore;
  if (padre.moveBefore) {
    padre.moveBefore(viejo, nuevo);
    nuevo.remove();
  } else {
    nuevo.replaceWith(viejo);
  }
}

const HOJAS = 'link[rel=stylesheet], style';
const cualHoja = (e: Element) => e.getAttribute('href') ?? e.textContent;

/** Las hojas de `una` que `otra` no tiene. */
function hojasQueFaltan(una: Document, otra: Document) {
  const ya = new Set([...otra.head.querySelectorAll(HOJAS)].map(cualHoja));
  return [...una.head.querySelectorAll(HOJAS)].filter(
    (e) => !ya.has(cualHoja(e)),
  );
}

/**
 * Carga los estilos de la página nueva antes del cambio. Si llegaran después,
 * se vería un instante sin ellos y la posición recuperada no serviría.
 */
export async function adelantarEstilos(nuevo: Document) {
  await Promise.all(
    hojasQueFaltan(nuevo, document).map((hoja) => {
      const copia = document.importNode(hoja, true);
      const lista = new Promise((listo) => {
        if (copia.localName === 'style') return listo(null);
        copia.addEventListener('load', listo);
        copia.addEventListener('error', listo);
      });
      document.head.append(copia);
      return lista;
    }),
  );
}

/** Las animaciones de CSS vuelven a empezar si el elemento se mueve. */
function recordarAnimaciones(raiz: Element) {
  const clave = (a: Animation) =>
    a instanceof CSSAnimation && a.effect instanceof KeyframeEffect
      ? `${a.animationName}${a.effect.pseudoElement ?? ''}`
      : null;
  const cada = () =>
    raiz.getAnimations({ subtree: true }).map((animacion) => ({
      animacion,
      clave: clave(animacion),
      objetivo: (animacion.effect as KeyframeEffect | null)?.target,
    }));
  const antes = cada()
    .filter((a) => a.clave)
    .map((a) => ({ ...a, tiempo: a.animacion.currentTime }));
  return () => {
    for (const { animacion, clave, objetivo } of cada()) {
      const igual = antes.find(
        (a) => a.clave === clave && a.objetivo === objetivo,
      );
      if (igual) animacion.currentTime = igual.tiempo;
      // Las que ya habían terminado no se repiten.
      else if (clave && animacion.effect?.getTiming().iterations !== Infinity) {
        animacion.finish();
      }
    }
  };
}

/**
 * Cambia de página sin soltar la anterior: queda viva y quieta en una caja
 * fija, tal como se veía. Devuelve cómo quitarla.
 */
export function conservar(evento: TransitionBeforeSwapEvent, main: Element) {
  const { newDocument: nuevo } = evento;
  const cambiar = evento.swap;
  const bajada = scrollY;
  const caja = nuevo.createElement('div');
  const lugar = nuevo.createElement('main');
  caja.dataset.saliente = '';
  caja.inert = true;
  caja.setAttribute('aria-hidden', 'true');
  lugar.setAttribute(PERSISTE, 'saliente');
  caja.append(lugar);

  evento.swap = () => {
    main.setAttribute(PERSISTE, 'saliente');
    // Al final: lo que se busca en la página encuentra antes lo nuevo.
    nuevo.body.append(caja);
    // Astro quita los estilos que la nueva no usa. La que se va los necesita, y
    // al volver ya estarán cargados.
    const estilos = hojasQueFaltan(document, nuevo);
    nuevo.head.prepend(...estilos.map((e) => nuevo.importNode(e, true)));
    const recuperar = recordarAnimaciones(main);
    cambiar();
    for (const viejo of main.querySelectorAll<HTMLVideoElement>(
      `video[${PERSISTE}]`,
    )) {
      const id = viejo.getAttribute(PERSISTE)!;
      const lugar = document.querySelector(`main [${PERSISTE}="${id}"]`);
      if (!lugar || lugar === viejo) continue;
      viejo.before(foto(viejo).lienzo);
      ponerEnLugarDe(viejo, lugar);
    }
    recuperar();
    document.querySelector(SALIENTE)!.scrollTop = bajada;
  };

  return () => {
    document.querySelector(SALIENTE)?.remove();
    document.dispatchEvent(new Event(SE_FUE));
  };
}
