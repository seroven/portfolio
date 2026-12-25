import { calmly, findAll } from '../transitions/view';

/** Avisa, desde su caja `[data-clips]`, de que se ve otro video. */
export const CLIP_CHANGE = 'clips:change';
/** Segundos antes del final en que se pide el siguiente. */
const AHEAD = 5;

const clipsOf = (box: HTMLElement) => [...box.children] as HTMLElement[];
const videoOf = (clip?: HTMLElement) => clip?.querySelector('video') ?? null;
/** La caja del video, si es uno de varios. */
export const boxOf = (target: EventTarget | null) =>
  target instanceof HTMLVideoElement
    ? target.closest<HTMLElement>('[data-clips]')
    : null;
export const currentClip = (box: HTMLElement) =>
  clipsOf(box).findIndex((clip) => !clip.hidden);

/** El video que se ve en una ventana: los demás de su grupo están ocultos. */
export const visibleVideo = (root?: HTMLElement | null) =>
  root?.querySelector<HTMLVideoElement>('video:not([hidden] *)') ?? null;

/** Uno solo se repite; si son varios, al terminar sigue el próximo. */
export const setLoop = (video: HTMLVideoElement) => {
  video.loop = !boxOf(video);
};

function reveal(box: HTMLElement, current: number) {
  clipsOf(box).forEach((clip, i) => {
    clip.hidden = i !== current;
  });
  box.dispatchEvent(new Event(CLIP_CHANGE, { bubbles: true }));
}

/** Muestra un video desde el principio. Después del último viene el primero. */
export function showClip(box: HTMLElement, wanted: number) {
  const clips = clipsOf(box);
  const current = (wanted + clips.length) % clips.length;
  const video = videoOf(clips[current])!;
  video.currentTime = 0;
  reveal(box, current);
  return video;
}

/** Por cuál iba cada grupo en la página que se deja. */
let left = new Map<string, number>();
const keyOf = ({ dataset }: HTMLElement) =>
  `${dataset.project} ${dataset.clips}`;

/** Los videos de un proyecto pasan solos, en la landing y en su ficha. */
export function initClips() {
  // Los eventos de un video no suben: se escuchan al bajar.
  document.addEventListener(
    'ended',
    ({ target }) => {
      const box = boxOf(target);
      // Con menos movimiento cada uno se elige a mano.
      if (!box || calmly()) return;
      showClip(box, currentClip(box) + 1)
        .play()
        .catch(() => {});
    },
    { capture: true },
  );
  document.addEventListener(
    'timeupdate',
    ({ target }) => {
      const box = boxOf(target);
      if (!box) return;
      const { currentTime, duration } = target as HTMLVideoElement;
      if (!duration || duration - currentTime > AHEAD) return;
      const clips = clipsOf(box);
      const next = videoOf(clips[(currentClip(box) + 1) % clips.length]);
      if (next) next.preload = 'auto';
    },
    { capture: true },
  );
  // De la lámina a su ficha, o al volver, se sigue en el mismo video.
  document.addEventListener('astro:before-swap', () => {
    left = new Map(
      findAll('[data-clips]').map((box) => [keyOf(box), currentClip(box)]),
    );
  });
  document.addEventListener('astro:after-swap', () => {
    for (const box of findAll('[data-clips]')) {
      const current = left.get(keyOf(box));
      if (current) reveal(box, current);
    }
  });
}
