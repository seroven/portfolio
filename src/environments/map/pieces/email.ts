import { ball, box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Sobre que late: correos y avisos. */
export function putEmail({ group, animate, put }: Workshop) {
  const envelope = group(0, 1.9, -0.4);
  envelope.add(
    mesh(box(3.2, 2.1, 0.4), lit('white')),
    mesh(box(0.3, 0.3, 0.1), flat('orange', 2), [0, -0.1, 0.24]),
  );
  for (const s of [-1, 1])
    envelope.add(
      mesh(
        box(1.9, 0.14, 0.1),
        flat('ice', 2),
        [s * 0.78, 0.42, 0.22],
        [0, 0, s * 0.62],
      ),
    );
  const notice = mesh(
    ball,
    lit('orange'),
    [1.5, 1, 0.2],
    [0, 0, 0],
    [0.42, 0.42, 0.42],
  );
  envelope.add(notice);
  animate((t) => {
    envelope.position.y = 1.9 + Math.sin(t * 1.6) * 0.18;
    notice.scale.setScalar(0.42 * (1 + Math.max(0, Math.sin(t * 4)) * 0.18));
  });
  put(box(0.24, 1, 0.24), lit('black'), 0, 0.45, -0.5);
}
