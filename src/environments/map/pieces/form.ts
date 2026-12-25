import { box } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import { ease } from '../../../engine/core/math';
import type { Workshop } from '../../../engine/elements/workshop';

/** Formulario con campos que encajan. */
export function putForm({ animate, put }: Workshop) {
  put(box(3.5, 3, 0.26), lit('white'), 0, 1.7, -0.6);
  const colors = ['orange', 'ice', 'warm'] as const;
  colors.forEach((color, i) => {
    put(box(0.9, 0.16, 0.06), flat('black', 1), -0.95, 2.9 - i * 0.85, -0.44);
    const piece = put(
      box(2.7, 0.44, 0.16),
      lit(color),
      0,
      2.55 - i * 0.85,
      -0.4,
    );
    animate((t) => {
      const u = (t * 0.3 + i * 0.33) % 1;
      const leaves =
        u < 0.2 ? 1 - ease(0, 0.2, u) : u > 0.85 ? ease(0.85, 1, u) : 0;
      piece.position.x = leaves * 2.6;
      piece.position.y = 2.55 - i * 0.85 + leaves * 0.7;
      piece.rotation.z = -leaves * 0.3;
      piece.scale.setScalar(1 - leaves * 0.4);
    });
  });
}
