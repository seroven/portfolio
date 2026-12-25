import { ConeGeometry, CylinderGeometry } from 'three';
import { box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Faro que gira. */
export function putLighthouse({ group, animate, put }: Workshop) {
  for (let i = 0; i < 4; i++)
    put(
      new CylinderGeometry(0.92 - i * 0.13, 1.05 - i * 0.13, 0.95, 12),
      lit(i % 2 ? 'orange' : 'white'),
      0,
      0.48 + i * 0.95,
      -0.5,
    );
  put(new CylinderGeometry(0.85, 0.85, 0.16, 12), lit('black'), 0, 3.86, -0.5);
  put(box(0.8, 0.7, 0.8), flat('warm', 4), 0, 4.25, -0.5);
  put(new ConeGeometry(0.8, 0.6, 10), lit('orange'), 0, 4.9, -0.5);
  const blades = group(0, 4.25, -0.5);
  for (const s of [-1, 1])
    blades.add(mesh(box(1.5, 0.2, 0.16), flat('warm', 3), [s * 1.35, 0, 0]));
  animate((t) => (blades.rotation.y = t * 0.9));
}
