import type { Project } from './projects';

type Video = Project['videos'][number];
/** `index` es su lugar en `data.ts`: con él se encuentran sus textos. */
export type Clip = Video & { index: number };

/**
 * Los videos de cada aparato, en orden. Los que todavía no existen no cuentan,
 * salvo que no haya ninguno: entonces queda un marco vacío.
 */
export function clipsByDevice(videos: Video[]) {
  const all = videos.map((video, index): Clip => ({ ...video, index }));
  return [...new Set(videos.map(({ device }) => device))].map((device) => {
    const own = all.filter((clip) => clip.device === device);
    const ready = own.filter(({ video }) => video);
    return { device, clips: ready.length ? ready : own.slice(0, 1) };
  });
}
