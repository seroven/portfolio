import { ConeGeometry } from 'three';
import {
  ball,
  box,
  cylinder,
  mesh,
  withoutShadow,
} from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { lerp } from '../../engine/core/math';
import type { Workshop } from '../../engine/elements/workshop';

/** Cuarto piso: una cinta que no se detiene y un cohete listo. */
export function putDeployment(workshop: Workshop) {
  const { root, put, group, animate, penguin } = workshop;

  put(box(6.2, 0.3, 1), lit('rock'), -0.3, 0.42, -1.9);
  for (let i = 0; i < 5; i++)
    put(box(0.16, 0.3, 0.7), lit('black'), -2.9 + i * 1.3, 0.15, -1.9);
  const boxes = [0, 1, 2].map((i) =>
    put(box(0.6, 0.55, 0.6), lit(i === 1 ? 'white' : 'orange'), 0, 0.86, -1.9),
  );
  animate((t) =>
    boxes.forEach((piece, i) => {
      const q = (t * 0.16 + i / 3) % 1;
      piece.position.x = lerp(-3.3, 2.7, q);
      piece.scale.setScalar(Math.min(1, q * 12, (1 - q) * 12) + 0.001);
    }),
  );
  put(box(0.95, 1.7, 1.3), lit('ice'), 3.05, 0.85, -2.1);
  const notice = put(box(0.3, 0.3, 0.1), flat('warm', 4), 3.05, 1.35, -1.4);
  animate((t) => (notice.visible = t % 1.6 < 1));
  penguin(-1.4, 0, -0.75, 0.72, 'work', 2.6);
  put(box(1.35, 0.95, 0.12), lit('black'), -2.75, 1.72, -2.9);
  put(box(1.17, 0.77, 0.05), flat('ice', 0), -2.75, 1.72, -2.82);
  const seen = group(-2.8, 1.7, -2.76);
  seen.add(
    mesh(
      box(0.14, 0.34, 0.05),
      flat('aurora', 4),
      [-0.18, -0.06, 0],
      [0, 0, 0.78],
    ),
    mesh(
      box(0.14, 0.62, 0.05),
      flat('aurora', 4),
      [0.12, 0.05, 0],
      [0, 0, -0.78],
    ),
  );
  animate((t) => {
    const u = (t * 0.6) % 1;
    seen.scale.setScalar(u < 0.12 ? 0.6 + u * 4 : 1);
  });
  const rocket = group(1.15, 0.62, -2.75);
  rocket.scale.setScalar(0.8);
  rocket.add(
    mesh(cylinder(0.36, 1.35), lit('white'), [0, 0.75, 0]),
    mesh(new ConeGeometry(0.36, 0.6, 12), lit('orange'), [0, 1.72, 0]),
    mesh(
      cylinder(0.14, 0.1),
      flat('ice', 0),
      [0, 1, 0.33],
      [Math.PI / 2, 0, 0],
    ),
    mesh(box(0.12, 0.5, 0.5), lit('orange'), [-0.42, 0.3, 0]),
    mesh(box(0.12, 0.5, 0.5), lit('orange'), [0.42, 0.3, 0]),
  );
  const smoke = [0, 1, 2, 3].map((i) => {
    const piece = withoutShadow(mesh(ball, flat('snow', 3 + (i % 2))));
    root.add(piece);
    return piece;
  });
  animate((t) => {
    rocket.position.x = 1.15 + Math.sin(t * 40) * 0.012;
    smoke.forEach((piece, i) => {
      const u = (t * 0.7 + i / 4) % 1;
      piece.position.set(
        1.15 + (i % 2 ? 1 : -1) * u * 0.75,
        0.78 + u * 0.12,
        -2.45,
      );
      piece.scale.setScalar(0.2 * (1 - u) + 0.02);
    });
  });
}
