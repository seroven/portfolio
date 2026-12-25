import { box, cylinder, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import type { ProjectScene } from '../types';

export const seima: ProjectScene = {
  /** Casa en corte, con los acabados a medio hacer. */
  shore({ put, group, animate, penguin }) {
    put(box(6.4, 0.24, 3.6), lit('white'), -0.4, 0.12, -1.4);
    put(box(6.4, 0.2, 3.6), lit('white'), -0.4, 2.4, -1.4);
    for (const x of [-3.5, -0.5, 2.7])
      put(box(0.2, 2.2, 3.4), lit('ice'), x, 1.3, -1.4);
    put(box(6.4, 2.2, 0.16), flat('orange', 2), -0.4, 1.3, -3.1);
    put(box(3.2, 2, 0.16), flat('warm', 3), -2, 3.5, -3.1);
    put(box(0.2, 2, 3.4), lit('ice'), -3.5, 3.5, -1.4);
    put(box(0.2, 2, 3.4), lit('ice'), -0.4, 3.5, -1.4);
    for (const d of [-1, 1]) {
      const piece = put(
        box(2.7, 0.22, 4.2),
        lit('black'),
        -1.95 + d * 1.12,
        5.1,
        -1.4,
      );
      piece.rotation.z = -d * 0.55;
    }
    put(box(1.5, 0.5, 1), lit('orange'), -2.4, 0.5, -1.8);
    put(box(1.5, 0.5, 0.3), lit('orange'), -2.4, 0.9, -2.2);
    put(box(1.9, 0.8, 0.7), lit('white'), 1.2, 0.64, -2.4);
    put(box(0.7, 1.5, 0.6), lit('black'), 2.2, 1, -2.5);
    put(box(1.7, 0.4, 1.3), lit('warm'), -2.1, 2.75, -1.8);
    const spotlight = put(box(0.3, 0.2, 0.3), flat('warm', 4), 1, 2.1, -1.2);
    animate(
      (t) =>
        (spotlight.material = flat('warm', Math.sin(t * 2) > -0.8 ? 4 : 2)),
    );
    const ladder = group(4.3, 0, 0.2, -0.3);
    ladder.rotation.z = 0.16;
    for (const x of [-0.35, 0.35])
      ladder.add(mesh(box(0.1, 3.4, 0.1), lit('warm'), [x, 1.7, 0]));
    for (let i = 0; i < 7; i++)
      ladder.add(
        mesh(box(0.7, 0.09, 0.1), lit('warm'), [0, 0.3 + i * 0.46, 0]),
      );
    for (const [x, color] of [
      [1.6, 'orange'],
      [2.3, 'warm'],
      [3, 'ice'],
    ] as const) {
      put(cylinder(0.26, 0.5), lit('white'), x, 0.25, 2.6);
      put(cylinder(0.22, 0.06), flat(color, 2), x, 0.52, 2.6);
    }
    const sampler = group(-3.6, 0, 2.6, 0.3);
    sampler.rotation.x = -0.35;
    sampler.add(
      mesh(box(1.1, 2, 0.2), lit('black'), [0, 1, 0]),
      mesh(box(0.94, 1.7, 0.05), flat('white', 3), [0, 1, 0.11]),
      mesh(box(0.94, 0.8, 0.06), flat('orange', 2), [0, 1.4, 0.12]),
    );
    penguin(0.2, 0, 1.9, 0.95, 'work', 2.8, { beanie: true });
    penguin(-1.6, 0, 3.1, 0.8, 'carry', 0, {
      cargo: 'white',
      route: [-2.4, 3.6],
    });
  },

  /** Latas de pintura y muestras de color. */
  trail({ put, points, z }) {
    points.forEach((x, i) => {
      put(cylinder(0.3, 0.55, 0.3, 12), lit('white'), x, 0.28, z);
      const painting = (['orange', 'ice', 'warm'] as const)[i % 3];
      put(cylinder(0.26, 0.05, 0.26, 12), flat(painting, 2), x, 0.57, z);
      put(box(1.7, 0.05, 0.5), flat(painting, 2), x + 1.5, 0.03, z);
      put(box(0.5, 0.16, 0.2), lit('black'), x + 2.45, 0.12, z);
    });
  },

  /** Escalera y latas de pintura. */
  cinema({ put, group, edge }) {
    const ladder = group(edge + 0.5, 0, 0.4, -0.35);
    ladder.rotation.x = -0.22;
    for (const x of [-0.45, 0.45])
      ladder.add(mesh(box(0.12, 5, 0.12), lit('warm'), [x, 2.5, 0]));
    for (let i = 0; i < 9; i++)
      ladder.add(
        mesh(box(0.9, 0.1, 0.12), lit('warm'), [0, 0.4 + i * 0.54, 0]),
      );
    for (const [x, z, color] of [
      [-edge, 2.4, 'orange'],
      [-edge + 0.8, 3.2, 'warm'],
      [-edge - 0.1, 4, 'ice'],
      [edge, 4.4, 'orange'],
    ] as const) {
      put(cylinder(0.36, 0.66), lit('white'), x, 0.33, z);
      put(cylinder(0.31, 0.06), flat(color, 2), x, 0.68, z);
    }
  },
};
