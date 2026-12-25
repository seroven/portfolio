import { withGpu } from '../engine/wake';
import type { EnvironmentName } from '../environments/base';
import { PAUSE_CHANGE, pausedVideos } from '../motion/pause';
import { find } from '../transitions/view';
import { initGalleries } from './gallery';
import { connectMap, putMap, removeMap } from './map';
import { initPlaylists, preparePlaylists } from './playlist';

type Engine3D = typeof import('./scene');
let engine3D: Engine3D | null = null;
/** Trae el motor antes de llegar a la página, para no esperarlo al entrar. */
export const prepareSheet = () =>
  withGpu(import('./scene')).then(
    (mod) => void (engine3D ??= mod),
    () => {},
  );
/** Se sabe al intentarlo: sin él, las fichas siguientes ya no lo esperan. */
let withoutEngine = false;
let shore: ReturnType<Engine3D['mountShore']> = null;

function mount() {
  const section = find('[data-shore]');
  const canvas = section?.querySelector('canvas');
  if (!section || !canvas || !engine3D || shore) return;
  const { shore: id, environment } = section.dataset;
  shore = engine3D.mountShore(
    section,
    canvas,
    id!,
    environment as EnvironmentName,
  );
  if (shore) return connectMap(engine3D.mountMap);
  withoutEngine = true;
  removeMap();
}

/** Los videos corren solo mientras se ven. */
const observer = new IntersectionObserver((entrances) => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const { target, isIntersecting } of entrances) {
    const video = target as HTMLVideoElement;
    // Con menos movimiento no arranca solo, pero se puede ver.
    video.controls = still;
    if (!isIntersecting || pausedVideos()) video.pause();
    else if (!still) video.play().catch(() => {});
  }
});

/** Mover un video de una página a otra puede pausarlo: se mira otra vez. */
function play() {
  preparePlaylists();
  observer.disconnect();
  for (const video of document.querySelectorAll('[data-sheet] video')) {
    observer.observe(video);
  }
}

const paint = () => shore?.paint();

function connect() {
  shore?.unmount();
  shore = null;
  connectMap(null);
  if (!find('[data-shore]')) return;
  if (!withoutEngine) putMap();
  if (engine3D) {
    mount();
    // Se dibuja antes de que el navegador tome la imagen de la página nueva.
    paint();
    return;
  }
  withGpu(import('./scene')).then(
    (mod) => {
      engine3D = mod;
      mount();
    },
    () => {
      // Sin el motor quedan el fondo liso y el texto, que se leen igual.
      withoutEngine = true;
      removeMap();
    },
  );
}

function onTouch(ev: MouseEvent) {
  const { target } = ev;
  if (!(target instanceof Element)) return;
  const viewer = document.querySelector<HTMLDialogElement>('[data-viewer]');
  if (!viewer) return;
  // Un clic en cualquier parte lo cierra. Escape ya lo hace el navegador.
  if (viewer.contains(target)) return viewer.close();

  const link = target.closest<HTMLAnchorElement>('[data-enlarge]');
  if (!link || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  ev.preventDefault();
  const big = viewer.querySelector('img')!;
  big.src = link.href;
  big.alt = link.querySelector('img')?.alt ?? '';
  viewer.showModal();
}

/** La orilla, los videos y las capturas ampliadas de una ficha. */
export function initSheet() {
  // Antes que el router de Astro, para que no intente abrir la imagen.
  document.addEventListener('click', onTouch, { capture: true });
  document.addEventListener('astro:after-swap', connect);
  document.addEventListener('astro:page-load', play);
  document.addEventListener(PAUSE_CHANGE, play);
  initPlaylists();
  initGalleries();
  connect();
}
