import { calmly, find } from '../transitions/view';

/** Avisa de que un video se abrió en grande o volvió a su marco. */
export const VIEWER_CHANGE = 'viewer:change';
/** El visor con un video en grande, si hay uno. */
export const openVideoViewer = () => find('[data-video-viewer][open]');

const VIEWERS = '[data-viewer], [data-video-viewer]';
/** Lo que se usa sin cerrar: los controles y, con menos movimiento, el video. */
const USABLE = '[data-playlist], [data-pause], video[controls]';
const DURATION = 340;

interface Opened {
  viewer: HTMLDialogElement;
  /** Lo que crece, y el lugar de la página de donde sale. */
  big: HTMLElement;
  small: HTMLElement;
  /** Deja la página como estaba. */
  restore?: () => void;
}

let opened: Opened | null = null;
let motions: Animation[] = [];
let closing = false;

/** Lo que ocupa la imagen dentro de su caja, que puede ser más ancha. */
function drawnArea(big: HTMLElement) {
  const { left, top, width, height } = big.getBoundingClientRect();
  if (!(big instanceof HTMLImageElement)) return { left, top, width };
  const ratio =
    Number(big.getAttribute('width')) / Number(big.getAttribute('height'));
  const w = Math.min(width, height * ratio);
  const h = w / ratio;
  return {
    left: left + (width - w) / 2,
    top: top + (height - h) / 2,
    width: w,
  };
}

/** Crece desde su lugar en la página mientras el fondo oscurece. */
function animate({ viewer, big, small }: Opened, direction: PlaybackDirection) {
  const origin = small.getBoundingClientRect();
  const goal = drawnArea(big);
  const own = big.getBoundingClientRect();
  const scale = origin.width / goal.width;
  const x = origin.left - own.left - (goal.left - own.left) * scale;
  const y = origin.top - own.top - (goal.top - own.top) * scale;
  const options: KeyframeAnimationOptions = {
    duration: DURATION,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    direction,
    fill: 'both',
  };
  return [
    big.animate(
      {
        transformOrigin: ['0 0', '0 0'],
        transform: [`translate(${x}px, ${y}px) scale(${scale})`, 'none'],
      },
      options,
    ),
    viewer.animate([{ backgroundColor: 'transparent', offset: 0 }], options),
    ...[...viewer.children]
      .filter((e) => e !== big)
      .map((e) => e.animate({ opacity: [0, 1] }, options)),
  ];
}

const finish = () => Promise.all(motions.map(({ finished }) => finished));
const clear = () => {
  for (const motion of motions) motion.cancel();
  motions = [];
};

function open(next: Opened) {
  opened = next;
  closing = false;
  clear();
  next.viewer.showModal();
  if (calmly()) return;
  motions = animate(next, 'normal');
  finish().then(
    () => !closing && clear(),
    () => {},
  );
}

/** Cierra sin animación. También si el navegador ya lo cerró por su cuenta. */
function shut() {
  const last = opened;
  opened = null;
  closing = false;
  clear();
  last?.viewer.close();
  last?.restore?.();
}

function close() {
  if (closing || !opened) return;
  if (calmly() || !opened.small.isConnected) return shut();
  closing = true;
  // Si todavía se estaba abriendo, vuelve desde donde iba.
  if (motions.length) for (const motion of motions) motion.reverse();
  else motions = animate(opened, 'reverse');
  finish().then(shut, () => {});
}

function openScreenshot(link: HTMLAnchorElement) {
  const viewer = find('[data-viewer]') as HTMLDialogElement;
  const small = link.querySelector('img')!;
  const big = viewer.querySelector('img')!;
  // Con sus medidas y la chica de fondo se ve bien antes de descargarse.
  for (const side of ['width', 'height']) {
    big.setAttribute(side, small.getAttribute(side)!);
  }
  big.style.backgroundImage = `url("${small.currentSrc || small.src}")`;
  big.src = link.href;
  big.alt = small.alt;
  open({ viewer, big, small });
}

const announce = () => document.dispatchEvent(new Event(VIEWER_CHANGE));

/**
 * El video se muda al visor, no se copia: sigue donde iba, y los controles de
 * la página y los del visor son del mismo.
 */
function openVideo(button: HTMLElement) {
  const small = button.closest<HTMLElement>('[data-film]')!;
  const viewer = find(
    `[data-video-viewer="${button.dataset.enlargeVideo}"]`,
  ) as HTMLDialogElement;
  const big = viewer.querySelector<HTMLElement>('[data-stage]')!;
  const film = button.previousElementSibling!;
  big.append(film);
  open({
    viewer,
    big,
    small,
    restore() {
      button.before(film);
      announce();
    },
  });
  announce();
}

/** Las capturas y los videos de una ficha, en grande. */
export function initViewer() {
  document.addEventListener(
    'click',
    (ev) => {
      const { target } = ev;
      if (!(target instanceof Element)) return;
      // Un clic en cualquier parte lo cierra, salvo en los controles.
      if (target.closest(VIEWERS)) {
        if (!target.closest(USABLE)) close();
        return;
      }
      const film = target.closest<HTMLElement>('[data-enlarge-video]');
      if (film) return openVideo(film);
      const chosen = target.closest<HTMLAnchorElement>('[data-enlarge]');
      if (!chosen || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      ev.preventDefault();
      openScreenshot(chosen);
    },
    // Antes que el router de Astro, para que no intente abrir la imagen.
    { capture: true },
  );
  // Escape. El evento no sube: se escucha al bajar.
  document.addEventListener(
    'cancel',
    (ev) => {
      if (!(ev.target instanceof Element) || !ev.target.matches(VIEWERS))
        return;
      ev.preventDefault();
      close();
    },
    { capture: true },
  );
  // Dos Escape seguidos lo cierran aunque se le pida esperar.
  document.addEventListener(
    'close',
    ({ target }) => {
      if (opened && target === opened.viewer) shut();
    },
    { capture: true },
  );
  // Al volver atrás con uno abierto, el video regresa antes de irse la página.
  document.addEventListener('astro:before-preparation', () => {
    if (opened) shut();
  });
}
