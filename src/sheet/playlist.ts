import { markCurrent, stepOf } from './pager';

/** Segundos antes del final en que se pide el siguiente. */
const AHEAD = 5;

const clipsOf = (list: HTMLElement) => [
  ...list
    .closest('figure')!
    .querySelectorAll<HTMLElement>(
      `[data-clips="${list.dataset.playlist}"] > *`,
    ),
];
const videoOf = (clip?: HTMLElement) => clip?.querySelector('video');
const currentOf = (clips: HTMLElement[]) =>
  clips.findIndex((clip) => !clip.hidden);

/** Los controles del video, si es de una lista. */
function listOf(target: EventTarget | null) {
  if (!(target instanceof HTMLVideoElement)) return null;
  const device = target.closest<HTMLElement>('[data-clips]')?.dataset.clips;
  return device
    ? target
        .closest('figure')!
        .querySelector<HTMLElement>(`[data-playlist="${device}"]`)
    : null;
}

/** Muestra un video desde el principio. `sheet.ts` lo pone a correr al verse. */
function show(list: HTMLElement, wanted: number) {
  const clips = clipsOf(list);
  const current = (wanted + clips.length) % clips.length;
  clips.forEach((clip, i) => {
    clip.hidden = i !== current;
  });
  videoOf(clips[current])!.currentTime = 0;
  list.style.setProperty('--played', '0');
  list.querySelectorAll('[data-pick]').forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === current));
  });
  markCurrent(list, current);
}

/** Los de una lista no se repiten. El primero pudo llegar de otra página. */
export function preparePlaylists() {
  for (const video of document.querySelectorAll<HTMLVideoElement>(
    '[data-sheet] video',
  )) {
    video.loop = !video.closest('[data-clips]');
  }
}

/** Los videos de una ficha pasan solos y vuelven al primero. */
export function initPlaylists() {
  document.addEventListener('click', ({ target }) => {
    if (!(target instanceof Element)) return;
    const list = target.closest<HTMLElement>('[data-playlist]');
    if (!list) return;
    const step = stepOf(target);
    const picked = target.closest<HTMLElement>('[data-pick]')?.dataset.pick;
    if (step) show(list, currentOf(clipsOf(list)) + step);
    else if (picked) show(list, Number(picked));
  });
  // Los eventos de un video no suben: se escuchan al bajar.
  document.addEventListener(
    'ended',
    ({ target }) => {
      const list = listOf(target);
      // Con menos movimiento cada uno se elige a mano.
      if (!list || matchMedia('(prefers-reduced-motion: reduce)').matches)
        return;
      show(list, currentOf(clipsOf(list)) + 1);
    },
    { capture: true },
  );
  document.addEventListener(
    'timeupdate',
    ({ target }) => {
      const list = listOf(target);
      if (!list) return;
      const { currentTime, duration } = target as HTMLVideoElement;
      if (!duration) return;
      list.style.setProperty('--played', (currentTime / duration).toFixed(3));
      if (duration - currentTime > AHEAD) return;
      const clips = clipsOf(list);
      const next = videoOf(clips[(currentOf(clips) + 1) % clips.length]);
      if (next) next.preload = 'auto';
    },
    { capture: true },
  );
}
