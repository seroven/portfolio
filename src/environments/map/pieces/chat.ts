import { box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Globo de conversación. */
export function putChat({ group, animate }: Workshop) {
  const balloon = group(0, 0, -0.4);
  balloon.add(
    mesh(box(0.3, 1.6, 0.3), lit('black'), [-0.8, 0.7, 0]),
    mesh(box(3.5, 1.9, 0.5), lit('white'), [0, 2.4, 0]),
    mesh(box(0.7, 0.6, 0.5), lit('white'), [-0.8, 1.25, 0]),
  );
  const points = [0, 1, 2].map((i) => {
    const piece = mesh(box(0.42, 0.42, 0.12), flat('orange', 2), [
      -0.9 + i * 0.9,
      2.4,
      0.28,
    ]);
    balloon.add(piece);
    return piece;
  });
  animate((t) =>
    points.forEach(
      (piece, i) =>
        (piece.position.y =
          2.4 + Math.max(0, Math.sin(t * 5 - i * 0.9)) * 0.35),
    ),
  );
}
