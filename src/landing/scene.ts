import { ENVIRONMENTS, type EnvironmentName } from '../environments/base';
import { Drill } from '../environments/drill/drill';
import { Cover } from '../environments/cover/cover';
import { getEngine } from '../engine/engine';
import type { SceneView } from '../engine/core/scene';

interface Options {
  section: HTMLElement;
  canvas: HTMLCanvasElement;
  /** Empieza entre las nubes. */
  withEntrance: boolean;
  /** Después de cada cuadro, con la parada por la que va la cámara. */
  onDraw(progress: number): void;
}

/** Pone el iceberg en la página. Devuelve `null` si no hay WebGL. */
export function mountCover(options: Options) {
  const { section, canvas, onDraw } = options;
  let { withEntrance } = options;
  const engine = getEngine();
  if (!engine) return null;
  const cover = new Cover();
  const scene = engine.add({
    section,
    canvas,
    define: () => {
      const def = cover.define();
      if (!withEntrance) return def;
      // Solo la primera vez: al girar el celular el mundo se crea de nuevo.
      withEntrance = false;
      return {
        ...def,
        populate: (world) => {
          def.populate?.(world);
          cover.enter();
        },
      };
    },
    onDraw: () => onDraw(cover.progress),
  });
  return { cover, scene };
}

/** Pone el paisaje de un proyecto en su lámina. `null` si no hay WebGL. */
export function mountPanel(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
  environment: EnvironmentName,
) {
  return (
    getEngine()?.add({
      section,
      canvas,
      define: ({ narrow }) => ENVIRONMENTS[environment].panel(narrow),
    }) ?? null
  );
}

/** Pone la perforación del cierre. `null` si no hay WebGL. */
export function mountDrill(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
  /** Después de cada cuadro, con la parada por la que va la cámara. */
  onDraw: (progress: number) => void,
) {
  const engine = getEngine();
  if (!engine) return null;
  const drill = new Drill();
  const scene = engine.add({
    section,
    canvas,
    define: () => drill.define(),
    onDraw: () => onDraw(drill.step),
  });
  return { drill, scene };
}

/** Crea ya las escenas de una sección: hacerlo a mitad de un viaje se nota. */
export const prepare = (section: HTMLElement) => getEngine()?.prepare(section);
export const unmount = (scene: SceneView) => getEngine()?.remove(scene);
export const paint = () => getEngine()?.paint();
