import { withGpu } from '../engine/wake';
import { PAUSE_CHANGE, pausedVideos } from '../motion/pause';
import { setLoop } from '../motion/clips';
import { find, findAll } from '../transitions/view';
import type { EnvironmentName } from '../environments/base';
import type { SceneView } from '../engine/core/scene';
import { whenIdle } from '../engine/idle';

const clamp = (x: number) => Math.min(1, Math.max(0, x));

interface Layer {
  section: HTMLElement;
  fixed: HTMLElement;
  edge: HTMLElement | null;
  shadow: HTMLElement | null;
}

/** Lo que se queda fijo y se va tapando, en el orden de la página. */
let layers: Layer[] = [];
let scenes: SceneView[] = [];

const panels = () => layers.filter(({ section }) => 'panel' in section.dataset);

/** Si la lámina es lo que se está viendo, y no asoma ni está ya tapada. */
function onScreen(section: HTMLElement) {
  const { top, height } = section.getBoundingClientRect();
  return top < innerHeight * 0.55 && top + height > innerHeight * 1.45;
}

/** La lámina que se está viendo, si ya está casi en su sitio. */
export function currentPanel() {
  const section = findAll('[data-panel]').find(onScreen);
  const tall = section && section.getBoundingClientRect().top;
  return section && tall! < innerHeight * 0.3 ? section : null;
}

/**
 * Borde de hielo en escalones. Se empareja (`strength` llega a 0) a medida que
 * la lámina alcanza su sitio. `n` hace que cada una tenga su propio perfil.
 */
function drawEdge(n: number, strength: number) {
  const step = innerWidth > 800 ? 12 : 8;
  const elevation = (x: number) => {
    const ripple =
      2.2 + 1.6 * Math.sin(x * 0.011 + n * 2) + Math.sin(x * 0.043 + n);
    return Math.max(0, Math.round(ripple * strength * 2) / 2) * step * 0.8;
  };
  const thickness = step * strength;
  const above: string[] = [];
  const below: string[] = [];
  let y = 1;
  for (let x = 0; x <= innerWidth + step * 4;) {
    const fresh = elevation(x);
    above.push(`${x}px ${y}px`, `${x}px ${fresh}px`);
    below.unshift(`${x}px ${fresh + thickness}px`, `${x}px ${y + thickness}px`);
    y = fresh;
    x += step * (2 + (Math.trunc((x / step) * 7 + n * 5) % 3));
  }
  return {
    panel: `polygon(${above.join()}, ${innerWidth + 99}px 100%, 0 100%)`,
    edge: `polygon(${[...above, ...below].join()})`,
  };
}

function followScroll() {
  const height = innerHeight;
  let previous: Layer | undefined;
  layers.forEach((layer, i) => {
    const { section, fixed, edge } = layer;
    // En un viaje guiado las de en medio no están: ver `journey.ts`.
    if ('wasSkipped' in section.dataset) return;
    const underneath = previous;
    previous = layer;
    if (!underneath) return;
    const { top } = section.getBoundingClientRect();
    if (top > 0 && top < height) {
      const cutLine = drawEdge(i - 1, clamp(top / (height * 0.3)));
      fixed.style.clipPath = cutLine.panel;
      if (edge)
        edge.style.cssText = `display: block; clip-path: ${cutLine.edge}`;
    } else {
      fixed.style.clipPath = '';
      edge?.removeAttribute('style');
    }
    // La anterior se hunde y se oscurece mientras esta la tapa.
    const coveredUp = clamp(1 - top / height);
    underneath.fixed.style.transform =
      coveredUp > 0 && coveredUp < 1
        ? `translateY(${(-coveredUp * 7).toFixed(2)}%)`
        : '';
    if (underneath.shadow) {
      underneath.shadow.style.opacity = (coveredUp * 0.55).toFixed(3);
    }
  });

  const still =
    pausedVideos() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const { section } of panels()) {
    if ('wasSkipped' in section.dataset) continue;
    const { top } = section.getBoundingClientRect();
    section.toggleAttribute('data-here', top < height * 0.55);
    section.toggleAttribute('data-second', top < -height * 0.5);
    const isSeen = onScreen(section) && !document.hidden && !still;
    for (const video of section.querySelectorAll('video')) {
      setLoop(video);
      if (!isSeen || video.closest('[hidden]')) video.pause();
      else if (video.paused) video.play().catch(() => {});
    }
  }
}

type Engine3D = typeof import('./scene');
let engine3D: Engine3D | null = null;
/** Trae el motor antes de llegar a la página, para no esperarlo al entrar. */
export const preparePanels = () =>
  withGpu(import('./scene')).then(
    (mod) => void (engine3D ??= mod),
    () => {},
  );

/**
 * Arma los paisajes de uno en uno y cuando el navegador está libre: crear uno
 * a mitad del desplazamiento se notaría.
 */
function prepareAhead([scene, ...rest]: SceneView[]) {
  if (!scene) return;
  whenIdle(() => {
    // Puede que ya se haya cambiado de página.
    if (!scenes.includes(scene)) return;
    scene.create();
    prepareAhead(rest);
  });
}

function mount() {
  if (!engine3D || scenes.length) return;
  const { mountPanel } = engine3D;
  scenes = panels().flatMap(({ section, fixed }) => {
    const canvas = fixed.querySelector('canvas');
    const environment = section.dataset.environment as EnvironmentName;
    return (canvas && mountPanel(fixed, canvas, environment)) || [];
  });
  // Después de la entrada de nubes, para no hacerla saltar.
  setTimeout(prepareAhead, 4000, scenes);
}

function connect() {
  for (const scene of scenes) engine3D?.unmount(scene);
  scenes = [];
  layers = findAll('[data-fixed]').map((fixed) => ({
    fixed,
    section: fixed.parentElement!,
    edge: find('[data-edge]', fixed),
    shadow: find('[data-shadow]', fixed),
  }));
  if (!panels().length) return;

  for (const { section } of panels()) section.dataset.atOnce = '';
  followScroll();
  requestAnimationFrame(() => {
    for (const { section } of panels()) delete section.dataset.atOnce;
  });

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
      // Sin el motor quedan los fondos lisos, que se leen igual.
    },
  );
}

/** Con el teclado se puede llegar al botón de una lámina que está tapada. */
function showFocusedPanel({ target }: FocusEvent) {
  if (!(target instanceof Element) || !target.matches(':focus-visible')) return;
  const layer = panels().find(({ section }) => section.contains(target));
  if (layer && !onScreen(layer.section)) {
    layer.section.scrollIntoView({ behavior: 'instant' });
  }
}

export function initPanels() {
  addEventListener('scroll', followScroll, { passive: true });
  addEventListener('resize', followScroll);
  document.addEventListener('visibilitychange', followScroll);
  document.addEventListener(PAUSE_CHANGE, followScroll);
  document.addEventListener('focusin', showFocusedPanel);
  document.addEventListener('astro:after-swap', connect);
  connect();
}
