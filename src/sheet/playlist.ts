import {
  boxOf,
  CLIP_CHANGE,
  currentClip,
  setLoop,
  showClip,
} from '../motion/clips';
import { markCurrent, stepOf } from './pager';

const boxOfList = (list: HTMLElement) =>
  list
    .closest('figure')!
    .querySelector<HTMLElement>(`[data-clips="${list.dataset.playlist}"]`)!;

/** Los controles de un grupo de videos. En la landing no hay. */
const listOf = (box: HTMLElement) =>
  box
    .closest('figure')
    ?.querySelector<HTMLElement>(`[data-playlist="${box.dataset.clips}"]`);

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
  document.addEventListener(CLIP_CHANGE, ({ target }) => {
    const box = target as HTMLElement;
    const list = listOf(box);
    if (!list) return;
    const current = currentClip(box);
    list.style.setProperty('--played', '0');
    list.querySelectorAll('[data-pick]').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === current));
    });
    markCurrent(list, current);
  });
  document.addEventListener(
    'timeupdate',
    ({ target }) => {
      const box = boxOf(target);
      const list = box && listOf(box);
      if (!list) return;
      const { currentTime, duration } = target as HTMLVideoElement;
      if (!duration) return;
      list.style.setProperty('--played', (currentTime / duration).toFixed(3));
    },
    { capture: true },
  );
}
