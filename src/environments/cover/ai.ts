import { Vector3, type ShaderMaterial } from 'three';
import { createRobot } from '../../engine/elements/robot';
import { ball, box, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { clamp } from '../../engine/core/math';
import type { Workshop } from '../../engine/elements/workshop';

/** Segundo piso: el robot tutor, su red y una conversación. */
export function putAIRoom(workshop: Workshop) {
  const { root, put, group, animate, penguin } = workshop;

  const robot = group(1.2, 0, -1.8);
  robot.scale.setScalar(0.92);
  robot.add(createRobot({ antenna: false }));
  animate((t) => {
    robot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.09;
    robot.rotation.y = Math.sin(t * 0.7) * 0.5;
  });
  const treeNodes = [
    [-3.6, 0.9],
    [-2.7, 1.6],
    [-2.7, 0.5],
    [-1.7, 1.15],
  ].map(([x, y]) => put(ball, lit('warm'), x, y, -2.6));
  treeNodes.forEach((piece) => piece.scale.setScalar(0.2));
  for (const [i0, i1] of [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
  ]) {
    const a = treeNodes[i0].position;
    const b = treeNodes[i1].position;
    const piece = mesh(box(0.06, a.distanceTo(b), 0.06), flat('ice', 2));
    piece.position.copy(a).add(b).multiplyScalar(0.5);
    piece.quaternion.setFromUnitVectors(
      new Vector3(0, 1, 0),
      b.clone().sub(a).normalize(),
    );
    root.add(piece);
  }
  animate((t) =>
    treeNodes.forEach((piece, i) =>
      piece.scale.setScalar(
        0.2 + 0.07 * Math.max(0, Math.sin(t * 3 - i * 1.1)),
      ),
    ),
  );
  put(box(0.9, 0.1, 0.6), flat('white', 3), 2.75, 0.5, -1.4);
  put(box(0.7, 0.45, 0.45), lit('rock'), 2.75, 0.23, -1.4);
  penguin(3.9, 0, -1.3, 0.68, 'still', -1.2);
  const balloon = (
    x: number,
    y: number,
    color: ShaderMaterial,
    side: number,
    offset: number,
  ) => {
    const piece = group(x, y, -1.9);
    piece.add(
      mesh(box(1.05, 0.5, 0.1), color),
      mesh(box(0.2, 0.2, 0.1), color, [side * 0.3, -0.3, 0]),
    );
    const points = [0, 1, 2].map((i) => {
      const c = mesh(box(0.13, 0.13, 0.08), flat('black', 1), [
        -0.26 + i * 0.26,
        0,
        0.07,
      ]);
      piece.add(c);
      return c;
    });
    animate((t) => {
      const u = (t + offset) % 5;
      piece.visible = u < 2.6;
      piece.scale.setScalar(clamp(u * 6, 0.2) * clamp((2.6 - u) * 8, 0.2));
      points.forEach(
        (c, i) =>
          (c.position.y = Math.max(0, Math.sin(t * 6 - i * 0.9)) * 0.08),
      );
    });
  };
  balloon(1.95, 2.02, lit('white'), -1, 0);
  balloon(3.75, 1.62, lit('ice'), 1, 2.5);
  put(box(1.25, 2, 0.55), lit('rock'), -4.85, 1, -2.75);
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 5; i++)
      put(
        box(0.14, 0.34 + 0.1 * ((i * 3 + r) % 3), 0.3),
        lit((['orange', 'white', 'ice', 'warm'] as const)[(i + r * 2) % 4]),
        -5.25 + i * 0.2,
        0.36 + r * 0.62,
        -2.42,
      );
  put(box(0.7, 0.5, 0.5), lit('black'), 4.95, 0.25, -2.4);
  put(box(0.5, 0.3, 0.06), flat('aurora', 3), 4.95, 0.3, -2.12);
}
