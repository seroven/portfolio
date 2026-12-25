import { ConeGeometry, SphereGeometry } from 'three';
import { box, cylinder, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { putHelmet } from '../../engine/elements/penguin';
import type { ProjectScene } from '../types';

export const epla: ProjectScene = {
  /** Obra: estructura, grúa y un casco enorme. */
  shore({ put, group, animate, penguin }) {
    for (let i = 0; i < 3; i++) {
      put(box(4, 0.2, 2.6), lit('white'), -1.6, 0.1 + i * 1.35, -2.2);
      if (i < 2)
        for (const x of [-1.8, 0, 1.8])
          for (const z of [-1.1, 1.1])
            put(
              box(0.22, 1.2, 0.22),
              lit('ice'),
              -1.6 + x,
              0.75 + i * 1.35,
              -2.2 + z,
            );
    }
    put(box(0.34, 6.4, 0.34), lit('orange'), 1.5, 3.2, -2.6);
    for (let i = 0; i < 6; i++)
      put(box(0.4, 0.1, 0.4), lit('black'), 1.5, 0.6 + i, -2.6);
    const crane = group(1.5, 6.3, -2.6);
    crane.add(
      mesh(box(6, 0.28, 0.3), lit('orange'), [-1.7, 0, 0]),
      mesh(box(0.9, 0.7, 0.7), lit('black'), [1.4, -0.1, 0]),
      mesh(box(0.07, 1.7, 0.07), flat('black', 1), [-3.6, -0.9, 0]),
      mesh(box(1, 0.45, 0.8), lit('warm'), [-3.6, -1.9, 0]),
    );
    animate((t) => (crane.rotation.y = Math.sin(t * 0.4) * 0.5));
    const helmet = group(2.9, 0, 1.7, -0.5);
    helmet.add(
      mesh(
        new SphereGeometry(1.35, 16, 9, 0, 6.3, 0, 1.57),
        lit('orange'),
        [0, 0.16, 0],
      ),
      mesh(cylinder(1.75, 0.16, 1.75, 18), lit('orange'), [0, 0.1, 0.12]),
      mesh(box(0.34, 0.4, 2.5), lit('warm'), [0, 1.36, 0]),
    );
    const panel = group(-2.4, 0, 2.2, 0.35);
    panel.rotation.x = -0.35;
    panel.add(
      mesh(box(1.5, 2.6, 0.22), lit('black'), [0, 1.35, 0]),
      mesh(box(1.3, 2.25, 0.05), flat('white', 3), [0, 1.35, 0.12]),
      mesh(box(1.3, 0.4, 0.06), flat('ice', 1), [0, 2.25, 0.13]),
      mesh(box(1, 0.3, 0.06), flat('orange', 2), [0, 0.5, 0.14]),
    );
    for (let i = 0; i < 2; i++)
      panel.add(
        mesh(box(1, 0.14, 0.06), flat('ice', 3), [0, 1.7 - i * 0.4, 0.14]),
      );
    for (const [x, z] of [
      [0.2, 3.2],
      [1, 3.5],
      [4.4, -0.4],
    ])
      put(new ConeGeometry(0.3, 0.75, 8), lit('orange'), x, 0.38, z);
    penguin(0.3, 0, 1, 0.95, 'work', 0.5, { beanie: true });
    penguin(-4, 0, 0.4, 0.8, 'carry', 0.5, {
      cargo: 'warm',
      route: [-4.6, -0.6],
    });
  },

  /** Conos unidos por cinta de seguridad. */
  trail({ put, points, total, z }) {
    points.forEach((x, i) => {
      put(new ConeGeometry(0.3, 0.8, 8), lit('orange'), x, 0.42, z);
      put(box(0.66, 0.08, 0.66), lit('black'), x, 0.04, z);
      if (i < total - 1)
        for (let a = 0; a < 6; a++)
          put(
            box(0.62, 0.12, 0.06),
            flat(a % 2 ? 'white' : 'orange', 3),
            x + 0.55 + a * 0.6,
            0.5 - Math.sin(((a + 0.5) / 6) * 3.14) * 0.14,
            z,
          );
    });
  },

  /** Conos, valla y cascos para todo el público. */
  cinema({ put, group, edge, audience }) {
    for (const [x, z] of [
      [-edge, 2.6],
      [-edge + 0.9, 4.2],
      [edge, 4.4],
    ]) {
      put(new ConeGeometry(0.42, 1.05, 8), lit('orange'), x, 0.55, z);
      put(box(0.95, 0.1, 0.95), lit('black'), x, 0.05, z);
    }
    const fence = group(edge, 0, 2.2, -0.25);
    for (const x of [-0.8, 0.8])
      fence.add(mesh(box(0.14, 1.2, 0.14), lit('black'), [x, 0.6, 0]));
    for (let i = 0; i < 4; i++)
      fence.add(
        mesh(box(0.52, 0.42, 0.12), lit(i % 2 ? 'white' : 'orange'), [
          -0.78 + i * 0.52,
          1,
          0,
        ]),
      );
    audience.forEach(putHelmet);
  },
};
