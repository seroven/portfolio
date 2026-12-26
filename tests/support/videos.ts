import type { Locator, Page } from '@playwright/test';

/**
 * Cada video se repite hasta que la prueba lo termine con `finishVideo`. Si no,
 * en una máquina lenta acaba solo y pasa al siguiente a mitad de la prueba.
 */
export const holdVideos = (page: Page) =>
  page.addInitScript(() => {
    // El sitio vuelve a decir si se repite cada vez que los pone a correr.
    document.addEventListener(
      'timeupdate',
      ({ target }) => {
        const video = target as HTMLVideoElement;
        video.loop = !('finishes' in video.dataset);
      },
      { capture: true },
    );
  });

/** Lleva un video al final. */
export const finishVideo = (video: Locator) =>
  video.evaluate(async (v: HTMLVideoElement) => {
    // Hasta que carga, no se sabe cuánto dura.
    if (!v.readyState) {
      await new Promise((ready) =>
        v.addEventListener('loadedmetadata', ready, { once: true }),
      );
    }
    v.dataset.finishes = '';
    v.loop = false;
    v.currentTime = v.duration - 0.05;
  });
