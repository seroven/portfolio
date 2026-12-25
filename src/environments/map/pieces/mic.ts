import { CylinderGeometry } from 'three';
import { ball, box, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import type { Workshop } from '../../../engine/elements/workshop';

/** Micrófono en su tarima. */
export function putMic({ group, animate, put }: Workshop) {
  put(new CylinderGeometry(1.5, 1.7, 0.4, 16), lit('black'), 0, 0.2, -0.4);
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * 3.14;
    const spotlight = put(
      box(0.24, 0.2, 0.12),
      flat('warm', 4),
      Math.cos(a) * 1.62,
      0.22,
      -0.4 + Math.sin(a) * 1.62,
      [0, 1.57 - a, 0],
    );
    animate(
      (t) =>
        (spotlight.material = flat(
          'warm',
          (Math.floor(t * 3) + i) % 3 ? 4 : 2,
        )),
    );
  }
  put(new CylinderGeometry(0.09, 0.09, 2.1), lit('white'), 0, 1.4, -0.2);
  const microphone = group(0, 2.65, -0.2);
  microphone.rotation.z = 0.3;
  microphone.add(
    mesh(ball, lit('ice'), [0, 0.3, 0], [0, 0, 0], [0.5, 0.56, 0.5]),
    mesh(
      new CylinderGeometry(0.36, 0.22, 0.9, 10),
      lit('orange'),
      [0, -0.4, 0],
    ),
  );
  animate((t) => (microphone.rotation.z = 0.3 + Math.sin(t * 2) * 0.12));
}
