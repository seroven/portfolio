import {
  boxOf,
  CLIP_CHANGE,
  currentClip,
  setLoop,
  showClip,
} from '../motion/clips';
import { markCurrent, stepOf } from './pager';
import { openVideoViewer } from './viewer';

const boxOfList = (list: HTMLElement) =>
  list
    .closest('[data-sheet]')!
    .querySelector<HTMLElement>(`[data-clips="${list.dataset.playlist}"]`)!;

/** Los controles de un grupo: los de la página y los del visor. */
const listsOf = (box: HTMLElement) => [
  // En la landing no hay.
  ...(box
    .closest('[data-sheet]')
    ?.querySelectorAll<HTMLElement>(`[data-playlist="${box.dataset.clips}"]`) ??
    []),
];

/** El primero pudo llegar de otra página, donde se repetía. */
export function preparePlaylists() {
  document
    .querySelectorAll<HTMLVideoElement>('[data-sheet] video')
    .forEach(setLoop);
}

/** Los controles de los videos de una ficha. Pasarlos es de `clips.ts`. */
export function initPlaylists() {
  document.addEventListener('click', ({ target }) => {
    if (!(target instanceof Element)) return;
    const list = target.closest<HTMLElement>('[data-playlist]');
    if (!list) return;
    const box = boxOfList(list);
    const step = stepOf(target);
    const picked = target.closest<HTMLElement>('[data-pick]')?.dataset.pick;
    // `sheet.ts` lo pone a correr al verse.
    if (step) showClip(box, currentClip(box) + step);
    else if (picked) showClip(box, Number(picked));
  });
  // En grande también con las flechas. Sobre el video las usa el navegador.
  document.addEventListener('keydown', (ev) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
    const box = openVideoViewer()?.querySelector<HTMLElement>('[data-clips]');
    if (!step || !box || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.target instanceof HTMLVideoElement) return;
    ev.preventDefault();
    showClip(box, currentClip(box) + step);
  });
  document.addEventListener(CLIP_CHANGE, ({ target }) => {
    const box = target as HTMLElement;
    const current = currentClip(box);
    for (const list of listsOf(box)) {
      list.style.setProperty('--played', '0');
      list.querySelectorAll('[data-pick]').forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === current));
      });
      markCurrent(list, current);
    }
  });
  document.addEventListener(
    'timeupdate',
    ({ target }) => {
      const box = boxOf(target);
      if (!box) return;
      const { currentTime, duration } = target as HTMLVideoElement;
      if (!duration) return;
      const played = (currentTime / duration).toFixed(3);
      for (const list of listsOf(box)) {
        list.style.setProperty('--played', played);
      }
    },
    { capture: true },
  );
}
