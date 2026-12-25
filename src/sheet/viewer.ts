import { calmly } from '../transitions/view';

const DURATION = 340;

/** Lo que ocupa la imagen dentro de su caja, que puede ser más ancha. */
function drawnArea(image: HTMLImageElement) {
  const { left, top, width, height } = image.getBoundingClientRect();
  const ratio =
    Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
  const w = Math.min(width, height * ratio);
  const h = w / ratio;
  return {
    left: left + (width - w) / 2,
    top: top + (height - h) / 2,
    width: w,
  };
}

let link: HTMLAnchorElement | null = null;
let motions: Animation[] = [];
let closing = false;

/** La captura crece desde su lugar en la página mientras el fondo oscurece. */
function animate(viewer: HTMLDialogElement, direction: PlaybackDirection) {
  const big = viewer.querySelector('img')!;
  const small = link!.querySelector('img')!.getBoundingClientRect();
  const goal = drawnArea(big);
  const own = big.getBoundingClientRect();
  const scale = small.width / goal.width;
  const x = small.left - own.left - (goal.left - own.left) * scale;
  const y = small.top - own.top - (goal.top - own.top) * scale;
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
    viewer.querySelector('button')!.animate({ opacity: [0, 1] }, options),
  ];
}

const finish = () => Promise.all(motions.map(({ finished }) => finished));
const clear = () => {
  for (const motion of motions) motion.cancel();
  motions = [];
};

function open(viewer: HTMLDialogElement, chosen: HTMLAnchorElement) {
  link = chosen;
  closing = false;
  clear();
  const small = link.querySelector('img')!;
  const big = viewer.querySelector('img')!;
  // Con sus medidas y la chica de fondo se ve bien antes de descargarse.
  for (const side of ['width', 'height']) {
    big.setAttribute(side, small.getAttribute(side)!);
  }
  big.style.backgroundImage = `url("${small.currentSrc || small.src}")`;
  big.src = link.href;
  big.alt = small.alt;
  viewer.showModal();
  if (calmly()) return;
  motions = animate(viewer, 'normal');
  finish().then(
    () => !closing && clear(),
    () => {},
  );
}

function close(viewer: HTMLDialogElement) {
  if (closing) return;
  if (calmly() || !link?.isConnected) return viewer.close();
  closing = true;
  // Si todavía se estaba abriendo, vuelve desde donde iba.
  if (motions.length) for (const motion of motions) motion.reverse();
  else motions = animate(viewer, 'reverse');
  finish().then(
    () => viewer.close(),
    () => {},
  );
}

/** Las capturas de una ficha, en grande. */
export function initViewer() {
  document.addEventListener(
    'click',
    (ev) => {
      const { target } = ev;
      if (!(target instanceof Element)) return;
      const viewer = document.querySelector<HTMLDialogElement>('[data-viewer]');
      if (!viewer) return;
      // Un clic en cualquier parte lo cierra.
      if (viewer.contains(target)) return close(viewer);
      const chosen = target.closest<HTMLAnchorElement>('[data-enlarge]');
      if (!chosen || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      ev.preventDefault();
      open(viewer, chosen);
    },
    // Antes que el router de Astro, para que no intente abrir la imagen.
    { capture: true },
  );
  // Escape. El evento no sube: se escucha al bajar.
  document.addEventListener(
    'cancel',
    (ev) => {
      const { target } = ev;
      if (!(target instanceof HTMLDialogElement)) return;
      if (!target.matches('[data-viewer]')) return;
      ev.preventDefault();
      close(target);
    },
    { capture: true },
  );
  document.addEventListener(
    'close',
    ({ target }) => {
      if (!(target instanceof Element) || !target.matches('[data-viewer]'))
        return;
      closing = false;
      clear();
    },
    { capture: true },
  );
}
