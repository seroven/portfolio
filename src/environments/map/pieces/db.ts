import { CylinderGeometry } from 'three';
import { box } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import { scramble } from '../../../engine/core/math';
import type { Workshop } from '../../../engine/elements/workshop';

/** Discos apilados: la base de datos. */
export function putDb({ animate, put }: Workshop) {
  for (let i = 0; i < 3; i++) {
    put(
      new CylinderGeometry(1.5, 1.5, 0.86, 16),
      lit('ice'),
      0,
      0.45 + i * 1.08,
      -0.5,
    );
    put(
      new CylinderGeometry(1.56, 1.56, 0.2, 16),
      lit(i === 2 ? 'white' : 'black'),
      0,
      0.98 + i * 1.08,
      -0.5,
    );
    for (let j = 0; j < 3; j++) {
      const light = put(
        box(0.22, 0.2, 0.1),
        flat('warm', 4),
        -0.5 + j * 0.42,
        0.5 + i * 1.08,
        0.99,
      );
      animate(
        (t) =>
          (light.material = flat(
            'warm',
            scramble(Math.floor(t * 2.2) + j * 5, i + j) > 0.45 ? 4 : 1,
          )),
      );
    }
  }
}
