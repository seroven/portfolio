import { ENVIRONMENTS } from '../environments/base';
import { Cinema } from '../environments/cinema';
import { createShore } from '../environments/shore';
import { Cover } from '../environments/cover/cover';
import { SCENES, sceneOf } from '../environments/scenes';
import { DATA } from '../projects/data';
import type { SceneView } from '../engine/core/scene';
import type { View } from '../engine/core/view';
import { getEngine } from '../engine/engine';

declare global {
  interface Window {
    lab?: {
      measure(): {
        frames: number;
        geometryList: number;
        textures: number;
        /** Reloj de la escena, en segundos. Solo en `/lab/engine`. */
        time?: number;
      };
    };
  }
}

/** Escena de cada página de prueba: la portada, el cine o el id de una ficha. */
export type LabScene = string;

const define = (id: LabScene, { phone }: View) => {
  if (id === 'cover') return new Cover().define();
  if (id === 'cinema') return new Cinema(SCENES, 'epla', phone).define();
  const { environment } = DATA[id]!;
  return createShore(ENVIRONMENTS[environment], sceneOf(id), phone);
};

export function initScene() {
  if (window.lab || !document.querySelector('[data-scene]')) return;
  const engine = getEngine();
  if (!engine) return;
  window.lab = { measure: () => engine.state() };

  let scenes: SceneView[] = [];
  const connect = () => {
    for (const scene of scenes) engine.remove(scene);
    const canvases =
      document.querySelectorAll<HTMLCanvasElement>('canvas[data-scene]');
    scenes = [...canvases].map((canvas) =>
      engine.add({
        canvas,
        section: canvas.parentElement!,
        define: (view) => define(canvas.dataset.scene!, view),
      }),
    );
    engine.paint();
  };
  connect();
  // Se dibuja antes de que el navegador tome la imagen de la página nueva.
  document.addEventListener('astro:after-swap', connect);
}
