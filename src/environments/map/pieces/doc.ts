import { CylinderGeometry } from 'three';
import { box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Documento terminado, con su sello. */
export function putDoc({ group, animate, put }: Workshop) {
  for (let i = 0; i < 4; i++)
    put(
      box(2.2, 0.12, 2.6),
      lit('white'),
      (i % 2) * 0.12,
      0.08 + i * 0.14,
      -0.5,
      [0, (i - 1.5) * 0.06, 0],
    );
  const paper = group(0, 0.6, -0.7);
  paper.rotation.x = -0.2;
  paper.add(
    mesh(box(2.3, 3, 0.12), lit('white'), [0, 1.5, 0]),
    mesh(box(1.1, 0.36, 0.06), flat('orange', 2), [-0.4, 2.55, 0.08]),
  );
  for (let i = 0; i < 4; i++)
    paper.add(
      mesh(box(i === 3 ? 1 : 1.75, 0.14, 0.06), flat('ice', 2), [
        i === 3 ? -0.37 : 0,
        2 - i * 0.36,
        0.08,
      ]),
    );
  const stamp = mesh(
    new CylinderGeometry(0.42, 0.42, 0.1, 10),
    flat('warm', 3),
    [0.6, 0.5, 0.1],
    [1.57, 0, 0],
  );
  paper.add(stamp);
  animate((t) =>
    stamp.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.4)) * 0.2),
  );
}
