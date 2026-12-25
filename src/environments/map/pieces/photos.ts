import { ConeGeometry } from 'three';
import { box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Fotos apoyadas en la nieve. */
export function putPhotos({ group, animate }: Workshop) {
  (
    [
      [-0.8, -1, 0.12, 'ice', 2.6],
      [0.9, -0.6, -0.1, 'warm', 2.1],
      [-0.2, 0.2, 0.02, 'orange', 1.7],
    ] as const
  ).forEach(([x, z, turn, color, height], i) => {
    const photo = group(x, 0, z, turn);
    photo.rotation.x = -0.12;
    photo.add(
      mesh(box(2, height * 0.86, 0.14), lit('white'), [0, height / 2 + 0.1, 0]),
      mesh(box(1.7, height * 0.6, 0.06), flat(color, 2), [
        0,
        height / 2 + 0.2,
        0.1,
      ]),
      mesh(new ConeGeometry(0.5, 0.8, 4), flat('white', 3), [
        -0.25,
        height / 2 + 0.05,
        0.14,
      ]),
      mesh(box(0.28, 0.28, 0.06), flat('warm', 4), [
        0.5,
        height / 2 + 0.4,
        0.15,
      ]),
    );
    if (i === 2)
      animate(
        (t) => (photo.position.y = Math.max(0, Math.sin(t * 1.8)) * 0.25),
      );
  });
}
