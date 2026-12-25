import { CylinderGeometry } from 'three';
import { box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Reloj: tareas programadas. */
export function putClock({ group, animate, put }: Workshop) {
  put(box(2.6, 0.5, 1.4), lit('black'), 0, 0.25, -0.5);
  put(
    new CylinderGeometry(1.55, 1.55, 0.5, 18),
    lit('orange'),
    0,
    2,
    -0.5,
    [1.57, 0, 0],
  );
  put(
    new CylinderGeometry(1.28, 1.28, 0.56, 18),
    flat('white', 3),
    0,
    2,
    -0.5,
    [1.57, 0, 0],
  );
  for (let i = 0; i < 4; i++) {
    const a = i * 1.571;
    put(
      box(0.16, 0.16, 0.1),
      flat('black', 1),
      Math.cos(a) * 1.02,
      2 + Math.sin(a) * 1.02,
      -0.2,
    );
  }
  const hours = group(0, 2, -0.17);
  const minutes = group(0, 2, -0.15);
  hours.add(mesh(box(0.16, 0.7, 0.06), flat('black', 1), [0, 0.3, 0]));
  minutes.add(mesh(box(0.12, 1.02, 0.06), flat('orange', 2), [0, 0.42, 0]));
  animate((t) => {
    minutes.rotation.z = -Math.floor(t * 3) * 0.35;
    hours.rotation.z = -Math.floor(t * 3) * 0.029;
  });
}
