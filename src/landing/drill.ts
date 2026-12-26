import { withGpu } from '../engine/wake';
import { inColumn } from '../shapes';
import { find, findAll } from '../transitions/view';
import type { Drill } from '../environments/drill/drill';
import { whenIdle } from '../engine/idle';
import type { SceneView } from '../engine/core/scene';
import { STAGES, STAGES_MOVED, STRETCH } from './stops';
import { clamp, show } from './texts';

let goal = 0;
let drill: Drill | null = null;
let scene: SceneView | null = null;
/** La escena ya se dibujó: la cámara manda sobre los textos. */
let alive = false;

/** Dónde estaban los textos la última vez que se avisó. */
let notified = -1;

/** Cada texto baja con su capa de hielo. */
function placeStages(progress: number) {
  const travelled = inColumn() ? 80 : innerHeight * 0.68;
  findAll('[data-stage]').forEach((stage, k) => {
    const distance = k - progress;
    const arrives = clamp(1.55 - Math.abs(distance) * 3.4);
    show(stage, arrives, distance * travelled);
  });
  // Llegan después del scroll: "Volver arriba" debe mirar otra vez si estorba.
  const place = Math.round(progress * 1000);
  if (place === notified) return;
  notified = place;
  document.dispatchEvent(new Event(STAGES_MOVED));
}

function followScroll() {
  const section = find('[data-drill]');
  if (!section) return;
  const lowered = -section.getBoundingClientRect().top / innerHeight / STRETCH;
  goal = clamp(lowered, 0, STAGES);
  if (drill) drill.goal = goal;
  if (alive) return;
  // La cámara todavía no se ve: que empiece donde ya están los textos.
  drill?.jumpTo(goal);
  placeStages(goal);
}

type Engine3D = typeof import('./scene');
let engine3D: Engine3D | null = null;
/** Trae el motor antes de llegar a la página, para no esperarlo al entrar. */
export const prepareDrill = () =>
  withGpu(import('./scene')).then(
    (mod) => void (engine3D ??= mod),
    () => {},
  );

function mount() {
  const fixed = find('[data-drill] [data-fixed]');
  const canvas = fixed?.querySelector('canvas');
  if (!fixed || !canvas || !engine3D || scene) return;
  const mounted = engine3D.mountDrill(fixed, canvas, (progress) => {
    alive = true;
    placeStages(progress);
  });
  if (!mounted) return;
  ({ drill, scene } = mounted);
  drill.jumpTo(goal);
  // Después de las láminas, que se ven antes: ver `panels.ts`.
  const fresh = scene;
  setTimeout(() => {
    whenIdle(() => {
      if (scene === fresh) fresh.create();
    });
  }, 6000);
}

function connect() {
  if (scene) engine3D?.unmount(scene);
  drill = scene = null;
  alive = false;
  if (!find('[data-drill]')) return;
  followScroll();
  if (engine3D) {
    mount();
    // Se dibuja antes de que el navegador tome la imagen de la página nueva.
    engine3D.paint();
    return;
  }
  withGpu(import('./scene')).then(
    (mod) => {
      engine3D = mod;
      mount();
    },
    () => {
      // Sin el motor queda el fondo liso, que se lee igual.
    },
  );
}

/** Con el teclado se llega a los botones de contacto antes que la cámara. */
function showFocused({ target }: FocusEvent) {
  if (!(target instanceof Element) || !target.matches(':focus-visible')) return;
  if (!target.closest('[data-drill]') || goal > STAGES - 0.3) return;
  document.getElementById('contact')?.scrollIntoView({ behavior: 'instant' });
}

let clock: ReturnType<typeof setTimeout> | undefined;

/** Para los navegadores que no dan acceso al portapapeles. */
function copyByHand(text: string) {
  const onCopy = (event: ClipboardEvent) => {
    event.clipboardData?.setData('text/plain', text);
    event.preventDefault();
  };
  document.addEventListener('copy', onCopy);
  const isCopied = document.execCommand('copy');
  document.removeEventListener('copy', onCopy);
  return isCopied;
}

async function copyEmail(button: HTMLElement) {
  const email = atob(button.dataset.copyEmail!);
  let state = 'copied';
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    if (!copyByHand(email)) state = 'failed';
  }
  const say = (which: string) => {
    for (const text of button.querySelectorAll<HTMLElement>('[data-says]')) {
      text.hidden = text.dataset.says !== which;
    }
  };
  say(state);
  clearTimeout(clock);
  clock = setTimeout(say, 3000, 'copy');
}

export function guide(guided: boolean) {
  if (drill) drill.guided = guided;
}

/** Experiencia y contacto: la cámara baja con el scroll. */
export function initDrill() {
  addEventListener('scroll', followScroll, { passive: true });
  addEventListener('resize', followScroll);
  document.addEventListener('focusin', showFocused);
  document.addEventListener('click', ({ target }) => {
    const button =
      target instanceof Element &&
      target.closest<HTMLElement>('[data-copy-email]');
    if (button) void copyEmail(button);
  });
  document.addEventListener('astro:after-swap', connect);
  // Al volver, el scroll se recupera después de cambiar la página.
  document.addEventListener('astro:page-load', () => {
    followScroll();
    drill?.jumpTo(goal);
  });
  connect();
}
