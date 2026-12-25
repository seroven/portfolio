import { ENVIRONMENTS, type EnvironmentName } from '../environments/base';
import { sceneOf } from '../environments/scenes';
import { SystemMap } from '../environments/map/map';
import { createShore } from '../environments/shore';
import { getEngine } from '../engine/engine';
import { DATA } from '../projects/data';

/** Pone la orilla de un proyecto en su ficha. `null` si no hay WebGL. */
export function mountShore(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
  id: string,
  environment: EnvironmentName,
) {
  const engine = getEngine();
  if (!engine) return null;
  const scene = engine.add({
    section,
    canvas,
    define: ({ phone }) =>
      createShore(ENVIRONMENTS[environment], sceneOf(id), phone),
  });
  return {
    paint: () => engine.paint(),
    unmount: () => engine.remove(scene),
  };
}

/** Pone el mapa del sistema. Avisa cada vez que empieza un paso. */
export function mountMap(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
  id: string,
  onStepChange: (step: number) => void,
) {
  const engine = getEngine();
  const data = DATA[id]?.map;
  if (!engine || !data) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let map: SystemMap | null = null;
  let step: number | null = null;

  const scene = engine.add({
    section,
    canvas,
    // Se llama otra vez al pasar a celular: el mapa nuevo sigue en su paso.
    define: ({ pageWidth }) => {
      const created = new SystemMap(data, pageWidth);
      const def = created.define();
      return {
        ...def,
        populate(world) {
          def.populate?.(world);
          map = created;
          created.onStepChange = (n) => {
            step = n;
            onStepChange(n);
          };
          // Sin movimiento no hay quien lo empiece: se ve el primero, hecho.
          if (step !== null || still.matches) {
            created.goToStep(step ?? 0, still.matches);
          }
        },
      };
    },
  });
  return {
    goToStep(n: number) {
      step = n;
      map?.goToStep(n, still.matches);
      if (still.matches) engine.paint();
    },
    prepareAhead: () => void scene.create(),
    unmount: () => engine.remove(scene),
  };
}
