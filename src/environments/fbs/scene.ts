import { SphereGeometry } from 'three';
import { box, cylinder, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { lerp, scramble, ease } from '../../engine/core/math';
import type { ProjectScene } from '../types';

export const fbs: ProjectScene = {
  /** Módulos que encajan en una misma base; uno siempre está saliendo. */
  shore({ put, group, animate, penguin }) {
    put(box(8.4, 0.3, 5), lit('black'), 0, 0.15, -0.6);
    put(box(8, 0.08, 4.6), flat('ice', 1), 0, 0.33, -0.6);
    const colors = ['ice', 'white', 'orange', 'white', 'ice', 'warm'] as const;
    for (let i = 0; i < 6; i++) {
      const x = -2.7 + (i % 3) * 2.7;
      const z = -2 + Math.floor(i / 3) * 2.6;
      const height = [2.6, 3.4, 1.8, 1.5, 1.2, 1.7][i];
      const piece = group(x, 0.36, z);
      piece.add(
        mesh(box(2, height, 1.8), lit(colors[i]), [0, height / 2, 0]),
        mesh(box(2.14, 0.16, 1.94), lit('black'), [0, height, 0]),
      );
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < Math.floor(height / 0.62); b++) {
          const win = mesh(box(0.32, 0.26, 0.06), flat('warm', 4), [
            -0.6 + a * 0.6,
            0.4 + b * 0.6,
            0.92,
          ]);
          piece.add(win);
          animate(
            (t) =>
              (win.visible =
                scramble(Math.floor(t * 0.6 + i + a) + b * 7, a + i) > 0.3),
          );
        }
      if (i === 2)
        animate((t) => {
          const q = (t * 0.12) % 1;
          const y =
            q < 0.18
              ? ease(0, 0.18, q)
              : q < 0.5
                ? 1
                : q < 0.68
                  ? 1 - ease(0.5, 0.68, q)
                  : 0;
          piece.position.y = 0.36 + y * 2.6;
          piece.rotation.y = y * 0.5;
        });
    }
    for (let i = 0; i < 3; i++) {
      const parcel = put(box(0.3, 0.16, 0.3), flat('orange', 3), 0, 0.42, 0.6);
      animate((t) => {
        const q = (t * 0.22 + i / 3) % 1;
        parcel.position.set(lerp(-4, 4, q), 0.44, 0.62);
      });
    }
    put(cylinder(0.08, 3), lit('black'), 4.6, 1.5, -2.6);
    const antenna = put(
      new SphereGeometry(0.8, 12, 6, 0, 6.3, 0, 1.1),
      lit('white'),
      4.6,
      3,
      -2.6,
      [1, 0, 0.6],
    );
    animate((t) => (antenna.rotation.y = t * 0.4));
    penguin(-3.4, 0, 3, 0.9, 'work', 2.6);
    penguin(1.2, 0, 3.1, 0.85, 'carry', 0, {
      cargo: 'orange',
      route: [-1.4, 4.2],
    });
  },

  /** Una línea de datos que une bloques. */
  trail({ put, animate, points, total, z, phone }) {
    points.forEach((x, i) => {
      put(box(0.8, 0.5, 0.8), lit(i % 2 ? 'white' : 'ice'), x, 0.25, z);
      const spotlight = put(
        box(0.34, 0.2, 0.06),
        flat('warm', 4),
        x,
        0.28,
        z + 0.42,
      );
      animate(
        (t) =>
          (spotlight.material = flat(
            'warm',
            (Math.floor(t * 2) - i) % 4 ? 2 : 4,
          )),
      );
      if (i < total - 1) {
        put(
          box(phone ? 3.3 : 3.4, 0.1, 0.16),
          lit('black'),
          x + (phone ? 2 : 2.05),
          0.1,
          z,
        );
        const parcel = put(
          box(0.28, 0.28, 0.28),
          flat('orange', 3),
          x,
          0.25,
          z,
        );
        animate(
          (t) =>
            (parcel.position.x = x + 0.4 + ((t * 0.5 + i * 0.37) % 1) * 3.2),
        );
      }
    });
  },

  /** Módulos que se acomodan solos. */
  cinema({ group, animate, edge }) {
    (
      [
        ['ice', 0],
        ['white', 1],
        ['orange', 2],
      ] as const
    ).forEach(([color, i]) => {
      const piece = group(edge, 0, 3);
      piece.add(mesh(box(1.5, 1, 1.3), lit(color), [0, 0.5, 0]));
      for (let a = 0; a < 2; a++)
        piece.add(
          mesh(box(0.34, 0.3, 0.06), flat('warm', 4), [
            -0.32 + a * 0.64,
            0.52,
            0.67,
          ]),
        );
      animate((t) => {
        const q = (t * 0.22) % 1;
        piece.position.y =
          i * 1.04 +
          (i === 2
            ? (q < 0.25
                ? ease(0, 0.25, q)
                : q < 0.6
                  ? 1
                  : 1 - ease(0.6, 0.8, q)) * 1.3
            : 0);
        piece.rotation.y =
          i === 2
            ? (q < 0.6 ? ease(0, 0.4, q) : 1 - ease(0.6, 0.85, q)) * 1.57
            : 0;
      });
    });
    const loose = group(-edge, 0, 3.4, 0.3);
    loose.add(
      mesh(box(1.5, 1, 1.3), lit('white'), [0, 0.5, 0]),
      mesh(box(0.34, 0.3, 0.06), flat('warm', 4), [0, 0.52, 0.67]),
    );
  },
};
