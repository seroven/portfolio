import { clamp, lerp } from '../engine/core/math';
import { goDirectly, currentStop } from '../landing/dive';
import { BACKDROP, STOP } from '../landing/stops';
import { guide } from '../landing/drill';
import { move, finishMovement } from './move';
import { showTexts, hideTexts } from './texts';
import { findAll } from './view';

const above = (e: Element) => e.getBoundingClientRect().top;
const goToPage = (top: number) => scrollTo({ top, behavior: 'instant' });
const run = (top: number) => scrollBy({ top, behavior: 'instant' });

/** Hace un cambio en la página sin que `section` se mueva de donde se ve. */
function withoutMoving(section: Element, change: () => void) {
  const before = above(section);
  change();
  run(above(section) - before);
}

const KEYS = /^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/;

/** Si el visitante toma el control, el viaje termina donde esté. */
function listenCuts() {
  const listener = new AbortController();
  const { signal } = listener;
  for (const ev of ['wheel', 'touchstart'] as const) {
    addEventListener(ev, finishMovement, { passive: true, signal });
  }
  addEventListener('keydown', ({ key }) => KEYS.test(key) && finishMovement(), {
    signal,
  });
  if ('navigation' in window) {
    (window.navigation as EventTarget).addEventListener(
      'navigate',
      finishMovement,
      { capture: true, signal },
    );
  }
  addEventListener('click', finishMovement, { capture: true, signal });
  return () => listener.abort();
}

/**
 * Lleva la cámara de la landing desde `from` hasta donde está ahora la
 * página, que ya saltó a su destino. Va directa: las secciones intermedias se
 * quitan del camino y los textos aparecen al llegar.
 */
export function travel(from: number, onEnd: () => void) {
  const height = innerHeight;
  const sections = findAll('[data-fixed]').map((e) => e.parentElement!);
  const onScreen = () =>
    sections.findLast((s) => s.offsetHeight && above(s) <= height * 0.5) ??
    sections[0]!;

  const target = onScreen();
  const inside = -above(target);
  goToPage(from);
  const origin = onScreen();
  const i = sections.indexOf(origin);
  const j = sections.indexOf(target);
  const missing = () => above(target) + inside;
  const drops = missing() > 0;
  const skipped = sections.slice(Math.min(i, j) + 1, Math.max(i, j));

  const dive = sections[0]!;
  if (origin === dive || target === dive) {
    goDirectly(
      {
        from: origin === dive ? currentStop() : BACKDROP,
        until:
          target === dive
            ? clamp(inside / height / STOP, 0, BACKDROP)
            : BACKDROP,
      },
      origin === dive,
    );
  }
  guide(true);
  hideTexts();
  origin.dataset.origin = '';
  withoutMoving(origin, () => {
    for (const { dataset } of skipped) dataset.wasSkipped = '';
  });
  // El tramo en que una lámina queda quieta no aporta: se empieza cuando se
  // mueve.
  if (i !== j && origin.matches('[data-panel]')) {
    const place = above(origin);
    if (drops && place > -height) run(place + height);
    if (!drops && place < 0) run(place);
  }

  // Crear el paisaje a mitad de camino detendría el viaje.
  void import('../landing/scene').then(
    ({ prepare }) => prepare(target),
    () => {},
  );

  const y0 = scrollY;
  const y1 = Math.min(
    y0 + missing(),
    document.documentElement.scrollHeight - height,
  );
  const seconds = clamp(0.75 + (Math.abs(y1 - y0) / height) * 0.17, 1, 1.75);
  let stopListening = () => {};
  move(
    seconds,
    (k) => {
      goToPage(
        lerp(y0, y1, k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2),
      );
      if (k > 0.8) showTexts();
    },
    () => {
      stopListening();
      withoutMoving(onScreen(), () => {
        for (const { dataset } of skipped) delete dataset.wasSkipped;
      });
      delete origin.dataset.origin;
      goDirectly(null);
      guide(false);
      showTexts();
      onEnd();
    },
  );
  stopListening = listenCuts();
}
