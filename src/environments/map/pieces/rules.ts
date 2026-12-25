import { Group } from 'three';
import { box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import { ease } from '../../../engine/core/math';
import type { Workshop } from '../../../engine/elements/workshop';

/** Libros apilados: las reglas. */
export function putRules({ group, animate, put }: Workshop) {
  (
    [
      ['orange', 2.6],
      ['ice', 2.3],
      ['warm', 2.5],
    ] as const
  ).forEach(([color, width], i) => {
    put(box(width, 0.46, 1.7), lit(color), 0, 0.25 + i * 0.5, -0.6, [
      0,
      (i - 1) * 0.12,
      0,
    ]);
    put(
      box(width - 0.1, 0.26, 0.08),
      flat('white', 3),
      0,
      0.25 + i * 0.5,
      0.28,
      [0, (i - 1) * 0.12, 0],
    );
  });
  const book = group(0, 1.65, -0.5);
  book.rotation.x = 0.42;
  for (const s of [-1, 1]) {
    book.add(
      mesh(
        box(1.35, 0.12, 1.7),
        lit('white'),
        [s * 0.68, 0.12, 0],
        [0, 0, s * 0.14],
      ),
    );
    for (let i = 0; i < 4; i++)
      book.add(
        mesh(
          box(0.95, 0.04, 0.1),
          flat(i ? 'ice' : 'orange', 2),
          [s * 0.68, 0.22, -0.5 + i * 0.34],
          [0, 0, s * 0.14],
        ),
      );
  }
  const paper = mesh(box(1.2, 0.05, 1.6), flat('white', 3), [0.6, 0.25, 0]);
  const hinge = new Group();
  hinge.add(paper);
  book.add(hinge);
  animate((t) => {
    const u = (t * 0.3) % 1;
    hinge.rotation.z = ease(0.6, 1, u) * 2.9;
  });
}
