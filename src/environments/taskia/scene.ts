import { box, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { createRobot } from '../../engine/elements/robot';
import type { ProjectScene } from '../types';

export const taskia: ProjectScene = {
  /** Clase al aire libre con el robot tutor. */
  shore({ random, put, group, animate, penguin }) {
    const blackboard = group(-0.6, 0, -2.8);
    blackboard.add(
      mesh(box(5.4, 3, 0.22), lit('black'), [0, 2.3, 0]),
      mesh(box(5.1, 2.7, 0.06), flat('sea', 2), [0, 2.3, 0.12]),
    );
    for (const x of [-2.2, 2.2])
      blackboard.add(mesh(box(0.18, 1.2, 0.18), lit('warm'), [x, 0.5, 0]));
    [
      [-1.7, 2.9, 0.9],
      [-1.7, 2.3, 0.6],
    ].forEach(([x, y, w]) =>
      blackboard.add(mesh(box(w, 0.12, 0.05), flat('white', 3), [x, y, 0.17])),
    );
    const sheets = [0, 1, 2, 3].map((i) => {
      const piece = mesh(
        box(0.55, 0.55, 0.05),
        flat(i === 3 ? 'warm' : 'orange', i === 3 ? 3 : 2),
        [-0.1 + i * 0.68, 2.6, 0.17],
      );
      blackboard.add(piece);
      return piece;
    });
    animate((t) =>
      sheets.forEach((piece, i) => {
        const q = Math.floor(t * 1.2) % 6;
        piece.visible = q > i || i < 1;
      }),
    );
    const robot = group(3.2, 0, -0.9, -0.5);
    robot.scale.setScalar(1.5);
    robot.add(createRobot());
    animate((t) => {
      robot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.14;
      robot.rotation.y = -0.5 + Math.sin(t * 0.7) * 0.3;
    });
    const balloon = group(1.9, 3.4, 0.2);
    balloon.add(
      mesh(box(1.7, 0.9, 0.14), lit('white')),
      mesh(box(0.3, 0.3, 0.14), lit('white'), [0.5, -0.5, 0]),
    );
    const points = [0, 1, 2].map((i) => {
      const piece = mesh(box(0.2, 0.2, 0.08), flat('orange', 2), [
        -0.45 + i * 0.45,
        0,
        0.1,
      ]);
      balloon.add(piece);
      return piece;
    });
    animate((t) => {
      const q = t % 4.5;
      balloon.visible = q < 3;
      points.forEach(
        (piece, i) =>
          (piece.position.y = Math.max(0, Math.sin(t * 6 - i * 0.9)) * 0.14),
      );
    });
    for (const [x, z] of [
      [-3, 1.4],
      [-0.8, 2],
      [1.4, 2.4],
    ]) {
      put(box(1.3, 0.12, 0.8), lit('warm'), x, 0.7, z);
      for (const a of [-0.5, 0.5])
        put(box(0.1, 0.65, 0.6), lit('black'), x + a, 0.35, z);
      put(box(0.6, 0.06, 0.45), lit('white'), x, 0.8, z);
      penguin(x, 0, z + 0.95, 0.72, 'still', 2.9 + random() * 0.4);
    }
    for (let i = 0; i < 4; i++)
      put(
        box(1 - i * 0.08, 0.24, 0.7),
        lit((['orange', 'ice', 'warm', 'white'] as const)[i]),
        4.6,
        0.12 + i * 0.25,
        2,
        [0, i * 0.25, 0],
      );
  },

  /** Libros y bloques que saltan. */
  trail({ put, animate, points, z }) {
    points.forEach((x, i) => {
      for (let a = 0; a < 2 + (i % 2); a++)
        put(
          box(0.9 - a * 0.07, 0.18, 0.66),
          lit((['orange', 'ice', 'warm'] as const)[(i + a) % 3]),
          x,
          0.1 + a * 0.19,
          z,
          [0, a * 0.3 + i, 0],
        );
      const block = put(
        box(0.55, 0.55, 0.55),
        lit((['warm', 'white', 'orange'] as const)[i % 3]),
        x + 1.6,
        0.28,
        z,
        [0, 0.4, 0],
      );
      animate(
        (t) =>
          (block.position.y =
            0.28 + Math.max(0, Math.sin(t * 2.6 - i * 0.9)) * 0.35),
      );
    });
  },

  /** El robot tutor y una pila de libros. */
  cinema({ put, group, animate, edge }) {
    const robot = group(edge, 0, 2.6, -0.7);
    robot.scale.setScalar(1.35);
    robot.add(createRobot());
    animate((t) => {
      robot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.14;
      robot.rotation.y = -0.6 + Math.sin(t * 0.7) * 0.35;
    });
    for (let i = 0; i < 5; i++)
      put(
        box(1.3 - i * 0.08, 0.26, 0.95),
        lit((['orange', 'ice', 'warm', 'white', 'orange'] as const)[i]),
        -edge,
        0.14 + i * 0.27,
        3,
        [0, i * 0.22, 0],
      );
  },
};
