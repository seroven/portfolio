import { Group } from 'three';
import { box, mesh } from '../core/shapes';
import { lit, flat } from '../core/materials';

/** El robot tutor. Mide cerca de 1,9 de alto y mira hacia el frente. */
export function createRobot({ antenna = true } = {}) {
  const robot = new Group();
  robot.add(
    mesh(box(0.72, 0.62, 0.5), lit('white'), [0, 0.55, 0]),
    mesh(box(0.3, 0.16, 0.05), flat('orange', 2), [0, 0.6, 0.27]),
    mesh(box(0.86, 0.6, 0.6), lit('ice'), [0, 1.22, 0]),
    mesh(box(0.68, 0.38, 0.05), flat('black', 0), [0, 1.22, 0.31]),
  );
  for (const s of [-1, 1]) {
    robot.add(
      mesh(box(0.12, 0.16, 0.06), flat('warm', 4), [s * 0.17, 1.24, 0.33]),
      mesh(box(0.24, 0.24, 0.3), lit('black'), [s * 0.2, 0.12, 0]),
    );
  }
  robot.add(
    ...(antenna
      ? [
          mesh(box(0.06, 0.3, 0.06), lit('black'), [0, 1.6, 0]),
          mesh(box(0.18, 0.18, 0.18), flat('orange', 3), [0, 1.78, 0]),
        ]
      : [mesh(box(0.15, 0.15, 0.15), flat('orange', 3), [0, 1.72, 0])]),
  );
  return robot;
}
