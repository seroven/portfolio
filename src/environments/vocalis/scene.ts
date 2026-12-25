import type { Mesh } from 'three';
import { ball, box, cylinder, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { createNote } from '../../engine/elements/note';
import type { ProjectScene } from '../types';

export const vocalis: ProjectScene = {
  /** Escenario donde la letra avanza sílaba a sílaba. */
  shore({ put, group, animate, penguin }) {
    put(box(8, 0.6, 4.4), lit('black'), 0, 0.3, -0.8);
    put(box(7.7, 0.08, 4.1), flat('warm', 1), 0, 0.64, -0.8);
    for (let i = 0; i < 9; i++) {
      const spotlight = put(
        box(0.22, 0.2, 0.1),
        flat('warm', 4),
        -3.6 + i * 0.9,
        0.3,
        1.44,
      );
      animate(
        (t) =>
          (spotlight.material = flat(
            'warm',
            (Math.floor(t * 3) + i) % 3 ? 4 : 2,
          )),
      );
    }
    put(box(7, 3, 0.2), lit('black'), 0, 2.6, -2.8);
    put(box(6.7, 2.7, 0.06), flat('sea', 0), 0, 2.6, -2.68);
    const linesOfText = [
      [0.7, 0.5, 0.9, 0.4],
      [0.5, 1.1, 0.6],
      [0.9, 0.4, 0.7],
    ];
    const words: Mesh[] = [];
    linesOfText.forEach((lineOfText, j) => {
      let x = -2.7;
      lineOfText.forEach((width) => {
        const piece = put(
          box(width, 0.34, 0.05),
          flat('ice', 3),
          x + width / 2,
          3.4 - j * 0.75,
          -2.62,
        );
        x += width + 0.2;
        words.push(piece);
      });
    });
    animate((t) => {
      const q = Math.floor(t * 2.2) % (words.length + 3);
      words.forEach(
        (piece, i) =>
          (piece.material = i < q ? flat('orange', 3) : flat('ice', 3)),
      );
    });
    const bars = [0, 1, 2, 3, 4, 5].map((i) =>
      put(box(0.24, 1, 0.05), flat('warm', 3), 1.4 + i * 0.34, 2, -2.62),
    );
    animate((t) =>
      bars.forEach((piece, i) => {
        const h = 0.3 + Math.abs(Math.sin(t * 3 + i * 1.3)) * 1.3;
        piece.scale.y = h;
        piece.position.y = 1.5 + h / 2;
      }),
    );
    for (const x of [-3.4, 3.4]) {
      put(box(1.3, 2.5, 1.1), lit('rock'), x, 1.9, -1.4);
      for (const y of [1.35, 2.4]) {
        const cone = put(
          cylinder(y < 2 ? 0.46 : 0.32, 0.12),
          lit('black'),
          x,
          y,
          -0.82,
          [1.57, 0, 0],
        );
        animate((t) =>
          cone.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.1),
        );
      }
    }
    put(cylinder(0.07, 2), lit('white'), 0.75, 1.6, 0.35);
    put(cylinder(0.42, 0.1), lit('white'), 0.75, 0.72, 0.35);
    put(ball, lit('orange'), 0.72, 2.7, 0.4, [0, 0, 0]).scale.set(
      0.32,
      0.36,
      0.32,
    );
    penguin(0, 0.66, 0.3, 1.15, 'work', 0.55, { beanie: true });
    const musicNotes = [0, 1, 2, 3].map((i) => {
      const piece = group(0, 0, 0);
      piece.add(
        mesh(
          ball,
          lit(i % 2 ? 'orange' : 'warm'),
          [0, 0, 0],
          [0, 0, 0],
          [0.26, 0.2, 0.2],
        ),
        mesh(
          box(0.09, 0.8, 0.09),
          lit(i % 2 ? 'orange' : 'warm'),
          [0.2, 0.42, 0],
        ),
        mesh(
          box(0.36, 0.12, 0.09),
          lit(i % 2 ? 'orange' : 'warm'),
          [0.36, 0.78, 0],
        ),
      );
      return piece;
    });
    animate((t) =>
      musicNotes.forEach((piece, i) => {
        const q = (t * 0.2 + i / 4) % 1;
        piece.position.set(
          1 + Math.sin(q * 7 + i) * 0.7 + q * 2.2,
          2.8 + q * 3.6,
          0.6,
        );
        piece.scale.setScalar(Math.min(1, q * 6, (1 - q) * 4) + 0.001);
      }),
    );
    penguin(-1.8, 0, 3, 0.72, 'still', 2.9);
    penguin(1.9, 0, 3.2, 0.72, 'still', 3.3);
  },

  /** Luces de escenario y notas que suben. */
  trail({ put, animate, points, z, float }) {
    points.forEach((x, i) => {
      put(box(0.5, 0.34, 0.44), lit('black'), x, 0.17, z);
      const spotlight = put(box(0.34, 0.2, 0.3), flat('warm', 4), x, 0.42, z);
      animate(
        (t) =>
          (spotlight.material = flat(
            (['warm', 'orange', 'warm'] as const)[i % 3],
            (Math.floor(t * 3) + i) % 3 ? 4 : 2,
          )),
      );
    });
    float(4, (i) => createNote(lit(i % 2 ? 'orange' : 'warm')));
  },

  /** Parlantes, notas y público que se mece. */
  cinema({ put, group, animate, edge }) {
    for (const x of [-edge, edge]) {
      put(box(1.4, 2.3, 1.1), lit('rock'), x, 1.15, 1.6);
      for (const y of [0.7, 1.7]) {
        const cone = put(
          cylinder(y < 1 ? 0.5 : 0.32, 0.12),
          lit('ice'),
          x,
          y,
          2.2,
          [1.57, 0, 0],
        );
        animate((t) =>
          cone.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.12),
        );
      }
    }
    for (let i = 0; i < 6; i++) {
      const piece = group(0, 0, 0);
      const color = lit(i % 2 ? 'orange' : 'warm');
      const side = i % 2 ? 1 : -1;
      piece.add(
        mesh(ball, color, [0, 0, 0], [0, 0, 0], [0.28, 0.22, 0.2]),
        mesh(box(0.1, 0.85, 0.1), color, [0.22, 0.44, 0]),
        mesh(box(0.38, 0.13, 0.1), color, [0.38, 0.82, 0]),
      );
      animate((t) => {
        const q = (t * 0.17 + i / 6) % 1;
        piece.position.set(
          side * (edge + Math.sin(q * 7 + i) * 0.6),
          2.4 + q * 5,
          2,
        );
        piece.scale.setScalar(Math.min(1, q * 6, (1 - q) * 4) + 0.001);
      });
    }
  },
  audienceSways: true,
};
