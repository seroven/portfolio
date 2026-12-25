import { withGpu } from '../engine/wake';
import type { EnvironmentName } from '../environments/base';
import { PAUSE_CHANGE, pausedVideos } from '../motion/pause';
import { find } from '../transitions/view';
import { initGalleries } from './gallery';
import { connectMap, putMap, removeMap } from './map';
import { initPlaylists, preparePlaylists } from './playlist';
import { initViewer, openVideoViewer, VIEWER_CHANGE } from './viewer';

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
  const viewer = openVideoViewer();
  for (const video of document.querySelectorAll<HTMLVideoElement>(
    '[data-sheet] video',
  )) {
    // Con uno en grande, los que quedan detrás esperan.
    if (viewer && !viewer.contains(video)) video.pause();
    else observer.observe(video);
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

/** La orilla, los videos y las capturas ampliadas de una ficha. */
export function initSheet() {
  initViewer();
  document.addEventListener('astro:after-swap', connect);
  document.addEventListener('astro:page-load', play);
  document.addEventListener(PAUSE_CHANGE, play);
  document.addEventListener(VIEWER_CHANGE, play);
  initPlaylists();
  initGalleries();
  connect();
}
