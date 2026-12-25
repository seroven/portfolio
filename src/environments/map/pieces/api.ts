import { CylinderGeometry, SphereGeometry } from 'three';
import { box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Molino que mueve los datos: la API. */
export function putApi({ group, animate, put }: Workshop) {
  put(
    new SphereGeometry(1.85, 14, 7, 0, 6.3, 0, 1.57),
    lit('white'),
    0,
    0,
    -0.7,
  );
  for (const [y, radio] of [
    [0.55, 1.8],
    [1.15, 1.48],
  ])
    put(new CylinderGeometry(radio, radio, 0.09, 14), lit('ice'), 0, y, -0.7);
  put(box(1.3, 1.3, 1), lit('ice'), 0, 0.6, 0.9);
  put(box(0.85, 0.95, 0.08), flat('warm', 3), 0, 0.5, 1.41);
  const blades = group(0, 2.5, -0.7);
  for (let i = 0; i < 4; i++)
    blades.add(
      mesh(
        box(1.7, 0.34, 0.34),
        lit('orange'),
        [0, 0, 0],
        [0, 0, (i * Math.PI) / 4],
      ),
    );
  blades.add(
    mesh(
      new CylinderGeometry(0.55, 0.55, 0.38, 10),
      lit('orange'),
      [0, 0, 0],
      [1.57, 0, 0],
    ),
    mesh(
      new CylinderGeometry(0.24, 0.24, 0.42, 8),
      flat('black', 1),
      [0, 0, 0],
      [1.57, 0, 0],
    ),
  );
  animate((t) => (blades.rotation.z = t * 1.1));
}
