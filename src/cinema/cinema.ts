import { withGpu } from '../engine/wake';
import SCREENS from '../environments/stills/cinema.json';
import { inColumn } from '../shapes';
import type { Room } from './scene';
import { PAUSE_CHANGE, pausedVideos } from '../motion/pause';
import { chosen, rows, mark, all, one } from './list';
import { PER_PAGE } from './pages';

const calmly = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function play() {
  const still = calmly() || pausedVideos() || document.hidden;
  for (const video of all('[data-cinema] video') as HTMLVideoElement[]) {
    // En una ficha con varios videos no se repetía.
    video.loop = true;
    if (still || video.closest('[hidden]')) video.pause();
    else if (video.paused) video.play().catch(() => {});
  }
}

let room: Room | null = null;
/** Para acercar su cámara al pasar a una ficha o al volver. */
export const currentRoom = () => room;

function choose(id: string) {
  if (id === chosen()) return;
  mark(id);
  play();
  room?.choose(id);
}

/** Pasa de página y elige su primer proyecto. */
function turnPage(direction: number) {
  const list = rows();
  const current = list.findIndex((f) => f.dataset.row === chosen());
  const first = (Math.floor(current / PER_PAGE) + direction) * PER_PAGE;
  const row = list[first];
  if (!row) return;
  const withFocus = list.includes(document.activeElement as HTMLElement);
  choose(row.dataset.row!);
  if (withFocus) row.focus();
}

const rowOf = ({ target }: Event) =>
  target instanceof Element ? target.closest<HTMLElement>('[data-row]') : null;

/** Con el dedo, el primer toque elige y el segundo entra. */
function guardTouches(list: HTMLElement) {
  let chooseOnly = false;
  let start = { x: 0, y: 0 };
  list.addEventListener('pointerdown', (ev) => {
    const row = rowOf(ev);
    chooseOnly = ev.pointerType !== 'mouse' && row?.dataset.row !== chosen();
  });
  list.addEventListener('click', (ev) => {
    const row = rowOf(ev);
    if (!row || !chooseOnly) return;
    chooseOnly = false;
    ev.preventDefault();
    choose(row.dataset.row!);
  });
  list.addEventListener(
    'touchstart',
    ({ touches }) => {
      start = { x: touches[0]!.clientX, y: touches[0]!.clientY };
    },
    { passive: true },
  );
  list.addEventListener(
    'touchend',
    ({ changedTouches }) => {
      const x = changedTouches[0]!.clientX - start.x;
      const y = changedTouches[0]!.clientY - start.y;
      if (Math.abs(x) > 56 && Math.abs(x) > Math.abs(y) * 1.6) {
        turnPage(x < 0 ? 1 : -1);
      }
    },
    { passive: true },
  );
}

function listen(cinema: HTMLElement) {
  guardTouches(one('[data-list]', cinema)!);
  cinema.addEventListener('pointermove', (ev) => {
    const row = rowOf(ev);
    if (row && ev.pointerType === 'mouse') choose(row.dataset.row!);
  });
  // Al recorrer la lista con Tab se elige, aunque el nombre sea de otra página.
  cinema.addEventListener('focusin', (ev) => {
    const row = rowOf(ev);
    if (row?.matches(':focus-visible')) choose(row.dataset.row!);
  });
  cinema.addEventListener('click', ({ target }) => {
    const button =
      target instanceof Element &&
      target.closest<HTMLButtonElement>('[data-turn-page]');
    if (!button) return;
    turnPage(Number(button.dataset.turnPage));
    // Un botón apagado pierde el foco: pasa al otro.
    if (button.disabled) {
      one('[data-turn-page]:not(:disabled)', cinema)?.focus();
    }
  });
}

function onKey(ev: KeyboardEvent) {
  const { key, altKey, ctrlKey, metaKey } = ev;
  // Alt con las flechas es volver y avanzar en el navegador.
  if (!one('[data-cinema]') || altKey || ctrlKey || metaKey) return;
  if (one('main')?.inert) return;
  const sides: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
  if (sides[key]) return turnPage(sides[key]);

  const elevations: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };
  const row = rowOf(ev);
  if (!elevations[key] || !row) return;
  ev.preventDefault();
  const list = rows();
  const i = list.indexOf(row) + elevations[key] + list.length;
  const fresh = list[i % list.length]!;
  choose(fresh.dataset.row!);
  fresh.focus();
}

type Engine3D = typeof import('./scene');
let engine3D: Engine3D | null = null;
/** Trae el motor antes de llegar a la página, para no esperarlo al entrar. */
export const prepareCinema = () =>
  withGpu(import('./scene')).then(
    (mod) => void (engine3D ??= mod),
    () => {},
  );

/** Sin WebGL, pone la imagen de la sala con su pantalla detrás de la nuestra. */
function placeStill() {
  const cinema = one('[data-cinema]');
  const canvas = cinema?.querySelector('canvas');
  const screen = cinema && one('[data-screen]', cinema);
  if (!canvas || !screen || !('no3d' in document.documentElement.dataset)) {
    return;
  }
  const shape = innerWidth <= 800 && inColumn() ? 'tall' : 'wide';
  const { x, y, width } = SCREENS[shape];
  const total = screen.offsetWidth / width;
  Object.assign(canvas.style, {
    backgroundImage: `var(--still-${shape})`,
    backgroundSize: `${total}px auto`,
    backgroundPosition: `${screen.offsetLeft - x * total}px ${screen.offsetTop - y * total}px`,
  });
}

function mount() {
  const cinema = one('[data-cinema]');
  const canvas = cinema?.querySelector('canvas');
  const screen = cinema && one('[data-screen]', cinema);
  if (!cinema || !canvas || !screen || !engine3D || room) return;
  let placed = '';
  room = engine3D.mountRoom({
    section: cinema,
    canvas,
    projects: rows(cinema).map((f) => f.dataset.row!),
    chosenId: chosen()!,
    onDraw: ({ x, y, width, height }) => {
      const place = [x, y, width, height].map((n) => `${n.toFixed(1)}px`);
      if (place.join() === placed) return;
      placed = place.join();
      [
        screen.style.left,
        screen.style.top,
        screen.style.width,
        screen.style.height,
      ] = place as [string, string, string, string];
    },
  });
}

function connect() {
  room?.unmount();
  room = null;
  const cinema = one('[data-cinema]');
  if (!cinema) return;
  listen(cinema);
  play();
  if (engine3D) {
    mount();
    placeStill();
    // Se dibuja antes de que el navegador tome la imagen de la página nueva.
    (room as Room | null)?.paint();
    return;
  }
  withGpu(import('./scene')).then(
    (mod) => {
      engine3D = mod;
      mount();
      placeStill();
    },
    () => {
      // Sin el motor, la pantalla queda en su sitio sobre un fondo liso.
    },
  );
}

export function initCinema() {
  document.addEventListener('keydown', onKey);
  addEventListener('resize', placeStill);
  document.addEventListener('visibilitychange', play);
  document.addEventListener(PAUSE_CHANGE, play);
  document.addEventListener('astro:after-swap', connect);
  // Mover un video de una página a otra puede pausarlo.
  document.addEventListener('astro:page-load', play);
  connect();
}
