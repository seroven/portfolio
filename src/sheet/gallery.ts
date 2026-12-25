import { markCurrent, stepOf } from './pager';

const reelOf = (box: Element) => box.querySelector<HTMLElement>('[data-reel]')!;

/** Las piezas llevan un espacio entre sí: se mide de una a la siguiente. */
function strideOf(reel: HTMLElement) {
  const [first, second] = reel.children as unknown as HTMLElement[];
  return second!.offsetLeft - first!.offsetLeft;
}
const currentOf = (reel: HTMLElement) =>
  Math.round(reel.scrollLeft / strideOf(reel));

/** Adónde va cada una mientras se mueve: así dos clics seguidos pasan dos. */
const goals = new WeakMap<HTMLElement, number>();

/** Después de la última viene la primera. */
function move(box: Element, step: number) {
  const reel = reelOf(box);
  const amount = reel.children.length;
  const from = goals.get(reel) ?? currentOf(reel);
  const goal = (from + step + amount) % amount;
  goals.set(reel, goal);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  reel.scrollTo({
    left: goal * strideOf(reel),
    behavior: calm ? 'instant' : 'smooth',
  });
}

/** Pasa las capturas de cada función. Deslizar ya lo hace el navegador. */
export function initGalleries() {
  document.addEventListener('click', ({ target }) => {
    if (!(target instanceof Element)) return;
    const box = target.closest('[data-gallery]');
    const step = box && stepOf(target);
    if (box && step) move(box, step);
  });
  document.addEventListener('keydown', (ev) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
    const box =
      ev.target instanceof Element && ev.target.closest('[data-gallery]');
    if (!step || !box || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    ev.preventDefault();
    move(box, step);
  });
  document.addEventListener(
    'scroll',
    ({ target }) => {
      if (!(target instanceof HTMLElement) || !target.matches('[data-reel]'))
        return;
      markCurrent(target.closest('[data-gallery]')!, currentOf(target));
      const goal = goals.get(target);
      if (goal === undefined) return;
      const left = goal * strideOf(target);
      if (Math.abs(target.scrollLeft - left) < 2) goals.delete(target);
    },
    { capture: true, passive: true },
  );
  // Si la mueve la mano, ya no va adonde iba.
  for (const kind of ['touchstart', 'wheel']) {
    document.addEventListener(
      kind,
      ({ target }) => {
        const reel =
          target instanceof Element &&
          target.closest<HTMLElement>('[data-reel]');
        if (reel) goals.delete(reel);
      },
      { passive: true },
    );
  }
}
