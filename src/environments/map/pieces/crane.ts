import { Group } from 'three';
import { box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Grúa que sube y baja carga. */
export function putCrane({ group, animate, put }: Workshop) {
  put(box(1.6, 0.4, 1.6), lit('black'), 0.9, 0.2, -0.7);
  put(box(0.42, 4, 0.42), lit('orange'), 0.9, 2.2, -0.7);
  for (let i = 0; i < 4; i++)
    put(box(0.5, 0.12, 0.5), lit('black'), 0.9, 0.9 + i * 0.85, -0.7);
  const arm = group(0.9, 4.1, -0.7);
  const hook = new Group();
  arm.add(
    mesh(box(4, 0.32, 0.34), lit('orange'), [-1, 0, 0]),
    mesh(box(0.7, 0.6, 0.6), lit('black'), [0.8, -0.1, 0]),
    hook,
  );
  hook.position.set(-2.3, 0, 0);
  hook.add(
    mesh(box(0.08, 1.3, 0.08), flat('black', 1), [0, -0.7, 0]),
    mesh(box(0.95, 0.6, 0.7), lit('warm'), [0, -1.55, 0]),
  );
  animate((t) => {
    arm.rotation.y = Math.sin(t * 0.5) * 0.45;
    hook.position.y = Math.sin(t * 0.8) * 0.4 - 0.3;
  });
}
