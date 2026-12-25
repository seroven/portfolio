import { withGpu } from '../engine/wake';
import { inColumn } from '../shapes';
import { find } from '../transitions/view';
import type { Shortcut, Cover } from '../environments/cover/cover';
import type { SceneView } from '../engine/core/scene';
import { ENTRANCE, BACKDROP, STOP } from './stops';
import { clamp, show } from './texts';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A qué altura está cada nivel en computadora, en altos de pantalla. */
const HEIGHTS = [0, 0.42, 0.665, 0.91, 1.155, 1.85];

let goal = 0;
let cover: Cover | null = null;
let scene: SceneView | null = null;
/** La escena ya se dibujó: la cámara manda sobre los textos. */
let alive = false;
/** El nombre y la barra siguen ocultos tras las nubes. */
let waiting = false;

/** Cada texto viaja con su sala, según por dónde va la cámara. */
function placeLevels(fixed: HTMLElement, progress: number) {
  const height = fixed.clientHeight;
  const column = inColumn();
  const between = clamp(progress - 1, 0, 5);
  const i = Math.min(4, Math.floor(between));
  const camera = lerp(HEIGHTS[i]!, HEIGHTS[i + 1]!, between - i);

  fixed.querySelectorAll<HTMLElement>('[data-level]').forEach((level, k) => {
    const distance = k + 1 - progress;
    const arrives = clamp(1.55 - Math.abs(distance) * 3.4);
    const y = column
      ? distance * 70
      : (HEIGHTS[k]! - camera) * height +
        (progress < 1 ? (1 - progress) * height * 0.3 : 0);
    level.style.setProperty('--arrives', arrives.toFixed(3));
    show(level, arrives, y);
  });
  const isMissing = BACKDROP - progress;
  show(
    fixed.querySelector<HTMLElement>('[data-bridge]')!,
    clamp(1.4 - isMissing * 2.2),
    isMissing * height * 0.45,
  );
}

/** Lo que sigue al scroll sin esperar a la cámara. */
function followScroll() {
  const section = find('[data-dive]');
  const fixed = section?.querySelector<HTMLElement>('[data-fixed]');
  if (!section || !fixed) return;
  const lowered = -section.getBoundingClientRect().top / innerHeight / STOP;
  goal = clamp(lowered, 0, BACKDROP);

  const text = fixed.querySelector<HTMLElement>('[data-cover]')!;
  const opacityValue = clamp(1 - goal * 2.6);
  text.style.opacity = opacityValue.toFixed(3);
  text.style.transform = `translateY(${(-goal * 160).toFixed(1)}px)`;
  // Sus botones no deben recibir el foco cuando ya no se ven.
  text.style.visibility = opacityValue ? 'visible' : 'hidden';

  const veil = Math.min(1, clamp(goal * 1.6 - 0.4), clamp((5.7 - goal) * 2));
  fixed.style.setProperty('--veil', veil.toFixed(2));
  // Sin escena, el fondo se oscurece para que los niveles se lean.
  fixed.toggleAttribute('data-deep', !alive && goal > 0.4);

  if (cover) cover.goal = goal;
  if (alive) return;
  // La cámara todavía no se ve: que empiece donde ya están los textos.
  cover?.jumpTo(goal);
  placeLevels(fixed, goal);
}

/** Muestra el nombre y la barra, que esperan a que se abran las nubes. */
function removeWait() {
  waiting = false;
  find('[data-dive]')?.removeAttribute(`data-${ENTRANCE}`);
  for (const ev of JUMPING) removeEventListener(ev, skipEntrance);
}

const JUMPING = [
  'pointerdown',
  'click',
  'keydown',
  'wheel',
  'touchmove',
] as const;
function skipEntrance() {
  cover?.skipEntrance();
  removeWait();
}

type Engine3D = typeof import('./scene');
let engine3D: Engine3D | null = null;
/** Trae el motor antes de llegar a la página, para no esperarlo al entrar. */
export const prepareDive = () =>
  withGpu(import('./scene')).then(
    (mod) => void (engine3D ??= mod),
    () => {},
  );

function mount() {
  const fixed = find('[data-dive] [data-fixed]');
  const canvas = fixed?.querySelector('canvas');
  if (!fixed || !canvas || !engine3D || scene) return;
  const section = find('[data-dive]')!;
  const withEntrance = ENTRANCE in section.dataset;
  const mounted = engine3D.mountCover({
    section: fixed,
    canvas,
    withEntrance,
    onDraw: (progress) => {
      if (!alive) {
        alive = true;
        followScroll();
      }
      if (waiting && cover?.clear) removeWait();
      placeLevels(fixed, progress);
    },
  });
  if (!mounted) return removeWait();
  ({ cover, scene } = mounted);
  cover.jumpTo(goal);
}

function unmount() {
  if (scene) engine3D?.unmount(scene);
  cover = scene = null;
  alive = false;
}

function connect() {
  unmount();
  const section = find('[data-dive]');
  if (!section) return;
  if (ENTRANCE in section.dataset) {
    waiting = true;
    for (const ev of JUMPING) {
      addEventListener(ev, skipEntrance, { passive: true });
    }
  }
  followScroll();
  if (engine3D) {
    mount();
    // Se dibuja antes de que el navegador tome la imagen de la página nueva.
    engine3D.paint();
    return;
  }
  // El texto no espera al 3D: el motor llega aparte.
  withGpu(import('./scene')).then(
    (mod) => {
      engine3D = mod;
      mount();
    },
    () => removeWait(),
  );
}

/** Un viaje guiado de la cámara: ver `transitions/journey.ts`. */
export const goDirectly = (shortcut: Shortcut | null, fromHere?: boolean) =>
  cover?.goDirectly(shortcut, fromHere);
/** La parada por la que va la cámara. */
export const currentStop = () => cover?.step ?? goal;

export function initDive() {
  addEventListener('scroll', followScroll, { passive: true });
  addEventListener('resize', followScroll);
  document.addEventListener('astro:after-swap', connect);
  // Al volver, el scroll se recupera después de cambiar la página.
  document.addEventListener('astro:page-load', () => {
    followScroll();
    cover?.jumpTo(goal);
  });
  connect();
}
