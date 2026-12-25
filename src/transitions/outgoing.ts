import type { TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { photo } from './pieces';
import { OUTGOING } from './view';

const PERSISTS = 'data-astro-transition-persist';
/** Lo escucha el motor, para soltar las escenas de la página que se fue. */
export const GONE = 'view:gone';

type WithMoveBefore = ParentNode & {
  moveBefore?(treeNode: Node, beforeOf: Node | null): void;
};

/** Mueve sin sacar del documento, si se puede: así el video no se corta. */
function putInPlaceOf(old: Element, created: Element) {
  const parent = created.parentNode as WithMoveBefore;
  if (parent.moveBefore) {
    parent.moveBefore(old, created);
    created.remove();
  } else {
    created.replaceWith(old);
  }
}

const PAPERS = 'link[rel=stylesheet], style';
const whichSheet = (e: Element) => e.getAttribute('href') ?? e.textContent;

/** Las hojas de `single` que `other` no tiene. */
function missingSheets(single: Document, other: Document) {
  const already = new Set(
    [...other.head.querySelectorAll(PAPERS)].map(whichSheet),
  );
  return [...single.head.querySelectorAll(PAPERS)].filter(
    (e) => !already.has(whichSheet(e)),
  );
}

/**
 * Carga los estilos de la página nueva antes del cambio. Si llegaran después,
 * se vería un instante sin ellos y la posición recuperada no serviría.
 */
export async function prepareStyles(created: Document) {
  await Promise.all(
    missingSheets(created, document).map((paper) => {
      const copyDoc = document.importNode(paper, true);
      const list = new Promise((ready) => {
        if (copyDoc.localName === 'style') return ready(null);
        copyDoc.addEventListener('load', ready);
        copyDoc.addEventListener('error', ready);
      });
      document.head.append(copyDoc);
      return list;
    }),
  );
}

/** Las animaciones de CSS vuelven a empezar si el elemento se mueve. */
function rememberMotions(root: Element) {
  const key = (a: Animation) =>
    a instanceof CSSAnimation && a.effect instanceof KeyframeEffect
      ? `${a.animationName}${a.effect.pseudoElement ?? ''}`
      : null;
  const each = () =>
    root.getAnimations({ subtree: true }).map((motion) => ({
      motion,
      key: key(motion),
      element: (motion.effect as KeyframeEffect | null)?.target,
    }));
  const before = each()
    .filter((a) => a.key)
    .map((a) => ({ ...a, time: a.motion.currentTime }));
  return () => {
    for (const { motion, key, element } of each()) {
      const same = before.find((a) => a.key === key && a.element === element);
      if (same) motion.currentTime = same.time;
      // Las que ya habían terminado no se repiten.
      else if (key && motion.effect?.getTiming().iterations !== Infinity) {
        motion.finish();
      }
    }
  };
}

/**
 * Cambia de página sin soltar la anterior: queda viva y quieta en una caja
 * fija, tal como se veía. Devuelve cómo quitarla.
 */
export function keep(ev: TransitionBeforeSwapEvent, main: Element) {
  const { newDocument: created } = ev;
  const change = ev.swap;
  const descent = scrollY;
  const box = created.createElement('div');
  const place = created.createElement('main');
  box.dataset.outgoing = '';
  box.inert = true;
  box.setAttribute('aria-hidden', 'true');
  place.setAttribute(PERSISTS, 'outgoing');
  box.append(place);

  ev.swap = () => {
    main.setAttribute(PERSISTS, 'outgoing');
    // Al final: lo que se busca en la página encuentra antes lo nuevo.
    created.body.append(box);
    // Astro quita los estilos que la nueva no usa. La que se va los necesita, y
    // al volver ya estarán cargados.
    const styles = missingSheets(document, created);
    created.head.prepend(...styles.map((e) => created.importNode(e, true)));
    const recover = rememberMotions(main);
    change();
    for (const old of main.querySelectorAll<HTMLVideoElement>(
      `video[${PERSISTS}]`,
    )) {
      const id = old.getAttribute(PERSISTS)!;
      const place = document.querySelector(`main [${PERSISTS}="${id}"]`);
      if (!place || place === old) continue;
      old.before(photo(old).canvas);
      putInPlaceOf(old, place);
    }
    recover();
    document.querySelector(OUTGOING)!.scrollTop = descent;
  };

  return () => {
    document.querySelector(OUTGOING)?.remove();
    document.dispatchEvent(new Event(GONE));
  };
}
