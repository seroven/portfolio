import { whenIdle } from '../engine/idle';
import { find as one, findAll as all } from '../transitions/view';
import type { mountMap } from './scene';

let map: ReturnType<typeof mountMap> = null;

/**
 * Le pone a cada pingüino uno de sus nombres, al azar en cada visita. Se sortea
 * una vez por pieza: las islas iguales traen su lista corrida y no coinciden.
 */
function namePenguins() {
  const draws = new Map<string, number>();
  for (const island of all('[data-island]')) {
    const piece = island.dataset.piece!;
    const random = draws.get(piece) ?? Math.random();
    draws.set(piece, random);
    const names = island.querySelectorAll<HTMLElement>('[data-penguin]');
    names.forEach((name, i) => {
      name.hidden = i !== Math.floor(random * names.length);
    });
  }
}

/** Pasa el texto de "Por dentro" a carteles sobre las islas. */
export function putMap() {
  namePenguins();
  one('[data-inside]')?.toggleAttribute('data-with-map', true);
  for (const button of all('[data-inside] button')) button.hidden = false;
}

/** Sin escena no hay nada que tocar: queda todo el texto a la vista. */
export function removeMap() {
  one('[data-inside]')?.removeAttribute('data-with-map');
  for (const button of all('[data-inside] button')) button.hidden = true;
}

function markStep(step: number) {
  all('[data-step]').forEach((button, i) => {
    if (i === step) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  // Las islas de ese paso, que el HTML ya trae.
  const islands = all('[data-step]')[step]?.dataset.step?.split(' ') ?? [];
  for (const island of all('[data-island]')) {
    island.toggleAttribute(
      'data-active',
      islands.includes(island.dataset.island!),
    );
  }
}

/** Cambia de escena al cambiar de ficha. Con `null` solo suelta la anterior. */
export function connectMap(mount: typeof mountMap | null) {
  map?.unmount();
  map = null;
  const section = one('[data-map]');
  const canvas = section?.querySelector('canvas');
  if (!mount || !section || !canvas) return;
  const created = mount(section, canvas, section.dataset.map!, markStep);
  map = created;
  // Después de la entrada a la ficha: armarlo al llegar se notaría.
  setTimeout(() => {
    whenIdle(() => map === created && created?.prepareAhead());
  }, 1500);
}

/** Para que no se abran todas al cruzar el mapa con el mouse. */
const MOUSE_DELAY = 80;
let wait = 0;

/** El pingüino de una isla cuenta qué hace su pieza, y los demás se callan. */
function expand(chosen?: Element | null) {
  clearTimeout(wait);
  for (const button of all('[data-island] button')) {
    button.setAttribute('aria-expanded', String(button === chosen));
  }
}

const buttonOf = (element: EventTarget | null) =>
  element instanceof Element
    ? element.closest<HTMLElement>('[data-inside] button')
    : null;
const islandOf = (element: EventTarget | null) => {
  const button = buttonOf(element);
  return button?.matches('[data-island] *') ? button : null;
};

/** Con el mouse basta pasar por la isla; con el dedo se toca. */
function listenIslands() {
  let withMouse = false;
  document.addEventListener('pointerover', ({ target, pointerType }) => {
    const button = pointerType === 'mouse' && islandOf(target);
    if (!button) return;
    clearTimeout(wait);
    wait = window.setTimeout(() => expand(button), MOUSE_DELAY);
  });
  document.addEventListener('pointerout', ({ target, pointerType }) => {
    if (pointerType === 'mouse' && islandOf(target)) expand();
  });
  document.addEventListener('pointerdown', ({ pointerType }) => {
    withMouse = pointerType === 'mouse';
  });
  document.addEventListener('focusin', ({ target }) => {
    const button = islandOf(target);
    if (button?.matches(':focus-visible')) expand(button);
  });
  document.addEventListener('focusout', ({ target }) => {
    if (islandOf(target)) expand();
  });
  document.addEventListener('click', ({ target, detail }) => {
    const button = islandOf(target);
    // Sin puntero (teclado o lector de pantalla), activarla siempre la abre.
    if (button && detail === 0) return expand(button);
    if (button && withMouse) return;
    const opened = button?.getAttribute('aria-expanded') === 'true';
    expand(opened ? null : button);
  });
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape') expand();
  });
}

export function initMap() {
  listenIslands();
  document.addEventListener('click', ({ target }) => {
    const button = buttonOf(target);
    if (!button?.matches('[data-step]')) return;
    const step = all('[data-step]').indexOf(button);
    markStep(step);
    map?.goToStep(step);
  });
}
