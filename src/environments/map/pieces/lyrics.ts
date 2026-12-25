import type { Mesh } from 'three';
import { box } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Pantalla donde avanza la letra. */
export function putLyrics({ animate, put }: Workshop) {
  put(box(3.5, 2.7, 0.26), lit('black'), 0, 1.85, -0.5);
  for (const x of [-1.2, 1.2])
    put(box(0.26, 0.7, 0.3), lit('warm'), x, 0.3, -0.5);
  const words: Mesh[] = [];
  [
    [0.7, 0.5, 0.9],
    [0.5, 1.1, 0.5],
    [0.9, 0.6, 0.4],
  ].forEach((lineOfText, j) => {
    let x = -1.4;
    lineOfText.forEach((width) => {
      words.push(
        put(
          box(width, 0.34, 0.06),
          flat('ice', 3),
          x + width / 2,
          2.65 - j * 0.72,
          -0.34,
        ),
      );
      x += width + 0.18;
    });
  });
  animate((t) => {
    const u = Math.floor(t * 2.2) % 12;
    words.forEach(
      (piece, i) =>
        (piece.material = i < u ? flat('orange', 3) : flat('ice', 3)),
    );
  });
}
