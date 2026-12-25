import { Cinema, type Rectangle } from '../environments/cinema';
import { sceneOf } from '../environments/scenes';
import { getEngine } from '../engine/engine';

type Place = Pick<DOMRectReadOnly, 'left' | 'top' | 'width' | 'height'>;

interface Options {
  section: HTMLElement;
  canvas: HTMLCanvasElement;
  projects: string[];
  chosenId: string;
  /** Después de cada cuadro, con el lugar de la pantalla en la página. */
  onDraw(screen: Rectangle): void;
}

/** Pone la sala en la página. Devuelve `null` si no hay WebGL. */
export function mountRoom(options: Options) {
  const { section, canvas, projects, onDraw } = options;
  let { chosenId } = options;
  const engine = getEngine();
  if (!engine) return null;
  const scenes = Object.fromEntries(projects.map((id) => [id, sceneOf(id)]));
  let cinema: Cinema | undefined;
  let onMove: (() => void) | null = null;
  const scene = engine.add({
    section,
    canvas,
    // Se llama otra vez al girar el celular: la sala nueva conserva lo elegido.
    define: ({ narrow }) => {
      cinema = new Cinema(scenes, chosenId, narrow);
      return cinema.define();
    },
    onDraw: () => {
      if (!cinema) return;
      onDraw(cinema.screen);
      onMove?.();
    },
  });
  return {
    choose(id: string) {
      chosenId = id;
      cinema?.choose(id);
      // Con menos movimiento nadie más pediría dibujar el cambio.
      engine.paint();
    },
    /**
     * Acerca la cámara (`k` de 0 a 1) hasta que la pantalla ocupe `goal`, en
     * píxeles de la ventana. Avisa en `follow` tras cada cuadro. Devuelve si
     * la escena ya se ve: mientras se prepara no hay cámara que mover.
     */
    approach(k: number, goal: Place, follow: () => void) {
      if (!cinema?.screen.width) return false;
      const { left, top } = section.getBoundingClientRect();
      cinema.zoomIn = k;
      cinema.goal = {
        x: goal.left - left,
        y: goal.top - top,
        width: goal.width,
        height: goal.height,
      };
      onMove = follow;
      return true;
    },
    moveAway() {
      onMove = null;
      if (cinema) cinema.zoomIn = 0;
    },
    paint: () => engine.paint(),
    unmount: () => engine.remove(scene),
  };
}
export type Room = NonNullable<ReturnType<typeof mountRoom>>;
