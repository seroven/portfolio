import { SphereGeometry } from 'three';
import { ball, box, mesh } from '../../../engine/core/shapes';
import { lit } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Antena que busca señal. */
export function putAntenna({ group, animate, put }: Workshop) {
  put(box(1.8, 0.4, 1.4), lit('black'), 0, 0.2, -0.5);
  put(box(0.26, 2.6, 0.26), lit('ice'), 0, 1.6, -0.5);
  const dish = group(0, 3, -0.4);
  dish.add(
    mesh(
      new SphereGeometry(1.25, 14, 7, 0, 6.3, 0, 1.1),
      lit('white'),
      [0, 0, 0],
      [-1.9, 0, 0],
    ),
    mesh(box(0.12, 0.12, 1), lit('black'), [0, 0, 0.3]),
    mesh(ball, lit('orange'), [0, 0, 0.85], [0, 0, 0], [0.18, 0.18, 0.18]),
  );
  animate((t) => (dish.rotation.y = Math.sin(t * 0.5) * 0.8));
}
