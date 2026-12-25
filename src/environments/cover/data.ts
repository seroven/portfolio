import { box, cylinder } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { scramble } from '../../engine/core/math';
import type { Workshop } from '../../engine/elements/workshop';

/** Tercer piso: discos apilados, tablero y estantes. */
export function putData(workshop: Workshop) {
  const { put, animate, penguin } = workshop;

  for (const [x, amount] of [
    [-2.7, 3],
    [-1.35, 2],
    [0, 3],
    [1.35, 2],
  ])
    for (let i = 0; i < amount; i++) {
      put(
        cylinder(0.56, 0.46, 0.56, 16),
        lit(i % 2 ? 'white' : 'ice'),
        x,
        0.26 + i * 0.55,
        -2.2,
      );
      const piece = put(
        box(0.14, 0.12, 0.08),
        flat('orange', 2),
        x + 0.2,
        0.26 + i * 0.55,
        -1.65,
      );
      animate(
        (t) => (piece.visible = scramble(Math.floor(t * 2.5) + i, x) > 0.35),
      );
    }
  penguin(3, 0, -1.1, 0.8, 'carry', 0, { route: [-2.8, 4], cargo: 'orange' });
  put(box(1.7, 1.15, 0.12), lit('black'), 3.45, 1.62, -2.9);
  put(box(1.52, 0.97, 0.05), flat('white', 3), 3.45, 1.62, -2.82);
  [0.35, 0.6, 0.45, 0.8].forEach((h, i) => {
    const piece = put(
      box(0.24, 1, 0.05),
      flat(i === 3 ? 'orange' : 'ice', i === 3 ? 2 : 1),
      2.92 + i * 0.35,
      1.4,
      -2.77,
    );
    const height = piece.position.y;
    animate((t) => {
      const u = h * (0.8 + 0.2 * Math.sin(t * 1.1 + i * 1.7));
      piece.scale.y = u;
      piece.position.y = height - 0.2 + u / 2;
    });
  });
  put(box(1.05, 0.09, 0.7), lit('rock'), -4.3, 0.95, -2.6);
  put(box(1.05, 0.09, 0.7), lit('rock'), -4.3, 1.75, -2.6);
  for (const x of [-0.5, 0.5])
    put(box(0.08, 1.8, 0.6), lit('black'), -4.3 + x, 0.9, -2.6);
  for (const [x, y, color] of [
    [-4.5, 1.18, 'orange'],
    [-4.08, 1.12, 'ice'],
    [-4.35, 1.98, 'warm'],
    [-4.45, 0.25, 'white'],
  ] as const)
    put(box(0.38, 0.36, 0.4), lit(color), x, y, -2.5);
}
