import { Group } from 'three';
import { ball, box, cylinder, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { lerp, ease } from '../../engine/core/math';
import type { ProjectScene } from '../types';

export const profy: ProjectScene = {
  /** Imprenta: entran piezas del formulario y sale la proforma. */
  shore({ put, group, animate, penguin }) {
    put(box(4.4, 2.2, 2.6), lit('ice'), -0.6, 1.1, -1.6);
    put(box(4.6, 0.2, 2.8), lit('black'), -0.6, 2.25, -1.6);
    put(box(2.4, 0.9, 1.8), lit('white'), -0.6, 2.8, -1.7);
    put(box(3, 0.24, 0.1), flat('black', 0), -0.6, 1.1, -0.27);
    put(box(0.5, 0.5, 0.08), flat('orange', 3), 1.1, 1.7, -0.27);
    const spotlights = [0, 1, 2].map((i) =>
      put(box(0.22, 0.22, 0.08), flat('warm', 4), -2.4 + i * 0.4, 1.75, -0.27),
    );
    animate((t) =>
      spotlights.forEach(
        (piece, i) => (piece.visible = (Math.floor(t * 3) + i) % 3 > 0),
      ),
    );
    const createPaper = () => {
      const piece = new Group();
      piece.add(
        mesh(box(2.1, 0.06, 2.7), lit('white')),
        mesh(box(1.1, 0.03, 0.3), flat('orange', 2), [-0.35, 0.05, -1]),
      );
      for (let i = 0; i < 4; i++)
        piece.add(
          mesh(box(1.6, 0.03, 0.12), flat('ice', 2), [
            0,
            0.05,
            -0.45 + i * 0.36,
          ]),
        );
      piece.add(mesh(box(0.6, 0.03, 0.24), flat('warm', 3), [0.5, 0.05, 1.05]));
      return piece;
    };
    const paper = createPaper();
    group(0, 0, 0).add(paper);
    animate((t) => {
      const q = (t * 0.22) % 1;
      paper.position.set(
        -0.6,
        1 - ease(0.62, 0.85, q) * 0.8,
        lerp(-1.5, 1.5, ease(0, 0.6, q)),
      );
      paper.rotation.x = ease(0.6, 0.8, q) * 0.1;
      paper.visible = q < 0.97;
    });
    for (let i = 0; i < 4; i++) {
      const piece = createPaper();
      piece.position.set(-0.6 + (i % 2) * 0.1, 0.04 + i * 0.07, 1.7);
      piece.rotation.y = (i - 1.5) * 0.05;
      group(0, 0, 0).add(piece);
    }
    for (const [color, offset] of [
      ['orange', 0],
      ['warm', 0.34],
      ['white', 0.67],
    ] as const) {
      const piece = group(0, 0, 0);
      piece.add(
        mesh(box(1.1, 0.42, 0.42), lit(color)),
        mesh(box(0.5, 0.12, 0.04), flat('black', 1), [0, 0, 0.23]),
      );
      animate((t) => {
        const q = (t * 0.16 + offset) % 1;
        piece.position.set(
          lerp(4.8, -0.4, q),
          q < 0.75 ? 1.5 + Math.sin(q * 4.2) * 3 : lerp(4.4, 3, (q - 0.75) * 4),
          -1.7,
        );
        piece.rotation.z = Math.sin(t * 2 + offset * 9) * 0.12;
        piece.visible = q < 0.97;
      });
    }
    const stamp = group(3.4, 0, 1.4);
    stamp.add(
      mesh(cylinder(0.5, 0.35), lit('black'), [0, 0.18, 0]),
      mesh(cylinder(0.2, 0.9), lit('orange'), [0, 0.75, 0]),
      mesh(ball, lit('orange'), [0, 1.35, 0], [0, 0, 0], [0.36, 0.36, 0.36]),
    );
    animate((t) => (stamp.position.y = Math.max(0, Math.sin(t * 2.4)) * 0.8));
    penguin(2.2, 0, 0.6, 0.95, 'work', -2.3);
    penguin(-3.9, 0, 1.6, 0.85, 'carry', 0, {
      cargo: 'white',
      route: [-4.6, -2.4],
    });
  },

  /** El papel continuo de las proformas y hojas al viento. */
  trail({ put, points, z, float }) {
    points.forEach((x, i) => {
      put(box(1.5, 0.05, 1), lit('white'), x, 0.04 + (i % 2) * 0.03, z, [
        0,
        ((i % 3) - 1) * 0.2,
        0,
      ]);
      put(box(0.7, 0.03, 0.12), flat('orange', 2), x - 0.2, 0.1, z - 0.26, [
        0,
        ((i % 3) - 1) * 0.2,
        0,
      ]);
      for (let a = 0; a < 2; a++)
        put(box(1.1, 0.03, 0.08), flat('ice', 2), x, 0.1, z + a * 0.24, [
          0,
          ((i % 3) - 1) * 0.2,
          0,
        ]);
    });
    float(
      3,
      () => {
        const paper = new Group();
        paper.add(
          mesh(box(0.9, 0.05, 1.2), lit('white')),
          mesh(box(0.6, 0.03, 0.12), flat('orange', 2), [0, 0.04, -0.3]),
          mesh(box(0.6, 0.03, 0.1), flat('ice', 2), [0, 0.04, 0.1]),
        );
        return paper;
      },
      true,
    );
  },

  /** Hojas que vuelan y un sello que golpea. */
  cinema({ root, group, animate, edge }) {
    const createPaper = () => {
      const piece = new Group();
      piece.add(
        mesh(box(1.05, 0.05, 1.4), lit('white')),
        mesh(box(0.5, 0.03, 0.16), flat('orange', 2), [-0.2, 0.04, -0.5]),
      );
      for (let i = 0; i < 3; i++)
        piece.add(
          mesh(box(0.8, 0.03, 0.08), flat('ice', 2), [
            0,
            0.04,
            -0.18 + i * 0.26,
          ]),
        );
      return piece;
    };
    for (let i = 0; i < 6; i++) {
      const piece = createPaper();
      piece.position.set(-edge, 0.05 + i * 0.07, 3.1);
      piece.rotation.y = ((i % 3) - 1) * 0.12;
      root.add(piece);
    }
    for (let i = 0; i < 4; i++) {
      const piece = createPaper();
      root.add(piece);
      animate((t) => {
        const q = (t * 0.13 + i / 4) % 1;
        piece.position.set(
          -edge + Math.sin(q * 8 + i) * 0.8 + q * 1.2,
          0.5 + q * 5.4,
          3.1 - q * 1.5,
        );
        piece.rotation.set(
          0.7 + Math.sin(q * 9 + i) * 0.6,
          q * 5,
          Math.sin(q * 11) * 0.5,
        );
        piece.scale.setScalar(Math.min(1, q * 7, (1 - q) * 4) + 0.001);
      });
    }
    const stamp = group(edge, 0, 3.2);
    stamp.add(
      mesh(cylinder(0.6, 0.4), lit('black'), [0, 0.2, 0]),
      mesh(cylinder(0.22, 1), lit('orange'), [0, 0.85, 0]),
      mesh(ball, lit('orange'), [0, 1.5, 0], [0, 0, 0], [0.42, 0.42, 0.42]),
    );
    animate((t) => (stamp.position.y = Math.max(0, Math.sin(t * 2.4)) * 0.7));
  },
};
