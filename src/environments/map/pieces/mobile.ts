import { box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Teléfono con una lista que se llena. */
export function putMobile({ group, animate }: Workshop) {
  const handset = group(0, 0, -0.4, -0.12);
  handset.add(
    mesh(box(2, 3.7, 0.34), lit('black'), [0, 1.9, 0]),
    mesh(box(1.7, 3, 0.06), flat('ice', 4), [0, 1.95, 0.19]),
    mesh(box(1.7, 0.55, 0.07), flat('orange', 2), [0, 3.18, 0.2]),
    mesh(box(0.6, 0.1, 0.07), flat('white', 3), [0, 0.3, 0.19]),
  );
  const rows = [0, 1, 2].map((i) => {
    const piece = mesh(box(1.35, 0.42, 0.07), flat('ice', 2), [
      0,
      2.55 - i * 0.6,
      0.21,
    ]);
    handset.add(piece);
    return piece;
  });
  const button = mesh(box(1.1, 0.36, 0.08), flat('orange', 3), [0, 0.78, 0.22]);
  handset.add(button);
  animate((t) => {
    const u = Math.floor(t * 1.2) % 5;
    rows.forEach((piece, i) => (piece.visible = u > i));
    button.scale.setScalar(u === 4 ? 0.86 : 1);
  });
}
