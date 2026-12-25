import { box } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Ventana de escritorio. */
export function putWeb({ animate, put }: Workshop) {
  put(box(3.7, 2.7, 0.3), lit('black'), 0, 1.75, -0.5);
  put(box(3.4, 2, 0.06), flat('ice', 4), 0, 1.6, -0.33);
  for (let i = 0; i < 3; i++)
    put(
      box(0.2, 0.2, 0.06),
      flat((['orange', 'warm', 'ice'] as const)[i], 3),
      -1.5 + i * 0.32,
      2.84,
      -0.33,
    );
  put(box(0.8, 1.6, 0.06), flat('ice', 2), -1.2, 1.6, -0.29);
  const blocks = [0, 1, 2, 3].map((i) =>
    put(
      box(0.8, 0.62, 0.06),
      flat(i === 1 ? 'orange' : 'white', i === 1 ? 3 : 4),
      i % 2 ? 1.1 : 0.15,
      2 - (i >> 1) * 0.82,
      -0.28,
    ),
  );
  animate((t) =>
    blocks.forEach(
      (piece, i) =>
        (piece.material = flat(
          Math.floor(t * 0.7) % 4 === i ? 'orange' : 'ice',
          Math.floor(t * 0.7) % 4 === i ? 3 : 3,
        )),
    ),
  );
  for (const x of [-1.2, 1.2])
    put(box(0.3, 0.6, 0.5), lit('black'), x, 0.25, -0.5);
}
