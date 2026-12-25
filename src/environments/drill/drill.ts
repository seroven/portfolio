import { Group, PlaneGeometry } from 'three';
import { Birds } from '../../engine/elements/animals';
import { Workshop } from '../../engine/elements/workshop';
import { mesh, withoutShadow } from '../../engine/core/shapes';
import { createMaterial } from '../../engine/core/materials';
import { clamp, lerp, ease } from '../../engine/core/math';
import type { WorldDefinition, World } from '../../engine/core/world';
import { pointer } from '../../engine/core/pointer';
import type { View } from '../../engine/core/view';
import { Journey } from '../journey';
import { DrillBit } from './drill-bit';
import { putErp, putBuildingSite, putServices } from './stages';
import { STAGES, RADIO_FLOOR, STAGE_GROUND } from './dimensions';
import { putRadioRoom } from './radio-room';
import { putSurface } from './surface';

const TILT = 0.2;
const LAST = 4;

/** Alto visible, punto del mundo y en qué parte del lienzo cae (0 a 1). */
function chooseShot(
  stop: number,
  { width, height, inColumn, landscape }: View,
) {
  const proportion = width / height;
  if (inColumn) {
    if (stop === 0) return [15 / proportion, 0, 1.6, 0.5, 0.3];
    if (stop === LAST) {
      return [13 / proportion, 2, RADIO_FLOOR + 2.4, 0.5, 0.27];
    }
    return [12.6 / proportion, 3.2, STAGES[stop - 1] + 0.2, 0.5, 0.26];
  }
  if (stop === 0) return [17, 0, 1.9, 0.7, 0.56];
  if (stop === LAST) {
    const visible = Math.max(15.2, 26.5 / proportion);
    return [visible, 2, RADIO_FLOOR + 2.4, 0.715, 0.52];
  }
  // Con la pantalla baja el texto ocupa más ancho: la broca se corre.
  return [13, 2.6, STAGES[stop - 1], landscape ? 0.78 : 0.73, 0.52];
}

/**
 * El cierre: una perforación donde cada capa de hielo es una etapa y al fondo
 * hay una sala con radio. El scroll baja la broca cambiando `goal`, de 0 a 4.
 */
export class Drill extends Journey {
  define(): WorldDefinition {
    return {
      palette: 'night',
      kind: 'cutLine',
      x0: 0,
      z0: 0,
      nx: 2,
      nz: 2,
      smoothness: 0.1,
      tilt: TILT,
      movingCamera: true,
      elevation: () => -9,
      frameView: (view) => this.frameView(view),
      populate: (world) => this.assemble(world),
    };
  }

  private assemble(world: World) {
    const { actors, random } = world;
    actors.push({ update: (dt) => this.advance(dt) });
    const createWorkshop = (y = 0) => {
      const root = new Group();
      root.position.y = y;
      world.add(root);
      const workshop = new Workshop(root, random);
      actors.push(workshop);
      return workshop;
    };
    const above = createWorkshop();
    above.root.add(
      withoutShadow(
        mesh(
          new PlaneGeometry(150, 90),
          createMaterial('glacier'),
          [0, -12, -3.4],
        ),
      ),
    );
    putSurface(above, this);
    actors.push(new DrillBit(world, above.root, this));
    [putBuildingSite, putErp, putServices].forEach((putStage, i) =>
      putStage(createWorkshop(STAGES[i] + STAGE_GROUND)),
    );
    putRadioRoom(createWorkshop(RADIO_FLOOR));
    actors.push(
      new Birds(world, 2, {
        from: [-30, -3],
        until: [30, -3],
        height: 9,
        duration: 24,
      }),
    );
  }

  private frameView(view: View) {
    const { width, height, inColumn } = view;
    const proportion = width / height;
    const step = clamp(this.step, 0, LAST);
    const i = Math.min(LAST - 1, Math.floor(step));
    const q = ease(0.12, 0.88, step - i);
    const a = chooseShot(i, view);
    const b = chooseShot(i + 1, view);
    const [visible, x, y, atX, atY] = a.map((n, j) => lerp(n, b[j], q));
    return {
      scale: height / visible,
      x:
        x -
        (atX - 0.5) * visible * proportion +
        pointer.x * (inColumn ? 0 : 0.4),
      y: y + ((atY - 0.5) * visible) / Math.cos(TILT),
    };
  }
}
