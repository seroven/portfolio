import { box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Robot: el modelo de IA. */
export function putAi({ group, animate }: Workshop) {
  const robot = group(0, 0, -0.3);
  robot.scale.setScalar(1.95);
  robot.add(
    mesh(box(0.72, 0.62, 0.5), lit('white'), [0, 0.55, 0]),
    mesh(box(0.3, 0.16, 0.05), flat('orange', 2), [0, 0.6, 0.27]),
    mesh(box(0.86, 0.6, 0.6), lit('ice'), [0, 1.22, 0]),
    mesh(box(0.68, 0.38, 0.05), flat('black', 0), [0, 1.22, 0.31]),
    mesh(box(0.06, 0.3, 0.06), lit('black'), [0, 1.6, 0]),
    mesh(box(0.24, 0.24, 0.3), lit('black'), [-0.2, 0.12, 0]),
    mesh(box(0.24, 0.24, 0.3), lit('black'), [0.2, 0.12, 0]),
  );
  const eyes = [-0.17, 0.17].map((x) => {
    const piece = mesh(box(0.12, 0.16, 0.06), flat('warm', 4), [x, 1.24, 0.33]);
    robot.add(piece);
    return piece;
  });
  const light = mesh(box(0.2, 0.2, 0.2), flat('orange', 3), [0, 1.78, 0]);
  robot.add(light);
  const arms = [-1, 1].map((s) => {
    const piece = mesh(box(0.14, 0.5, 0.16), lit('ice'), [s * 0.45, 0.6, 0]);
    robot.add(piece);
    return piece;
  });
  animate((t) => {
    robot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.12;
    robot.rotation.y = Math.sin(t * 0.7) * 0.3;
    eyes.forEach((piece) => (piece.scale.y = t % 4 < 0.14 ? 0.15 : 1));
    light.material = flat(
      Math.floor(t * 2) % 2 ? 'warm' : 'orange',
      Math.floor(t * 2) % 2 ? 4 : 3,
    );
    arms.forEach(
      (piece, i) => (piece.rotation.x = Math.sin(t * 4 + i * 3) * 0.5),
    );
  });
}
