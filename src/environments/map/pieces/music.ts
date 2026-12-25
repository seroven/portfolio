import { CylinderGeometry } from 'three';
import { ball, box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Parlante con notas. */
export function putMusic({ group, animate, put }: Workshop) {
  put(box(2.1, 3.2, 1.5), lit('black'), -0.3, 1.6, -0.6);
  for (const [y, radio] of [
    [1.05, 0.72],
    [2.4, 0.44],
  ]) {
    const cone = put(
      new CylinderGeometry(radio, radio, 0.16, 14),
      lit('orange'),
      -0.3,
      y,
      0.18,
      [1.57, 0, 0],
    );
    put(
      new CylinderGeometry(radio * 0.4, radio * 0.4, 0.22, 10),
      flat('black', 0),
      -0.3,
      y,
      0.2,
      [1.57, 0, 0],
    );
    animate((t) =>
      cone.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.12),
    );
  }
  for (let i = 0; i < 3; i++) {
    const piece = group(0, 0, 0);
    const color = lit(i % 2 ? 'orange' : 'warm');
    piece.add(
      mesh(ball, color, [0, 0, 0], [0, 0, 0], [0.3, 0.24, 0.22]),
      mesh(box(0.11, 0.9, 0.11), color, [0.24, 0.46, 0]),
      mesh(box(0.42, 0.14, 0.11), color, [0.4, 0.88, 0]),
    );
    animate((t) => {
      const u = (t * 0.22 + i / 3) % 1;
      piece.position.set(1.2 + Math.sin(u * 7 + i) * 0.4, 1.4 + u * 3, 0.2);
      piece.scale.setScalar(Math.min(1, u * 6, (1 - u) * 4) + 0.001);
    });
  }
}
