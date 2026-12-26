import { box, cylinder, mesh } from '../../../engine/core/shapes';
import { lit, flat } from '../../../engine/core/materials';
import { ease } from '../../../engine/core/math';
import type { Workshop } from '../../../engine/elements/workshop';

/** Barrera con su caseta: revisa lo que llega, rechaza un paquete y deja pasar el otro. */
export function putGate({ group, animate, put }: Workshop) {
  put(box(1.3, 2.5, 1.3), lit('white'), 1.5, 1.25, -1);
  put(box(1.6, 0.28, 1.6), lit('orange'), 1.5, 2.62, -1);
  put(box(0.84, 0.8, 0.08), flat('black', 2), 1.5, 1.65, -0.32);
  put(cylinder(0.07, 0.7, 0.07, 6), lit('black'), 1.5, 3.05, -1);
  const pass = put(box(0.5, 0.5, 0.5), flat('ice', 4), 1.5, 3.6, -1);
  const stop = put(box(0.5, 0.5, 0.5), flat('orange', 4), 1.5, 3.6, -1);
  put(box(0.42, 1.2, 0.42), lit('black'), 0.45, 0.6, 0.1);
  put(box(0.24, 0.9, 0.3), lit('black'), -2.35, 0.45, 0.1);
  const arm = group(0.45, 1.15, 0.1);
  for (let i = 0; i < 6; i++)
    arm.add(
      mesh(box(0.49, 0.26, 0.2), lit(i % 2 ? 'white' : 'orange'), [
        -0.25 - i * 0.49,
        0,
        0,
      ]),
    );
  const parcel = group(-1, 0.35, 2);
  parcel.add(
    mesh(box(0.8, 0.7, 0.8), lit('warm')),
    mesh(box(0.84, 0.72, 0.18), lit('white')),
  );
  animate((t) => {
    const u = (t * 0.14) % 1;
    // Primera mitad: se rechaza y vuelve. Segunda: la barrera sube y pasa.
    const accepted = u > 0.5;
    const v = (u * 2) % 1;
    const open = accepted ? ease(0.3, 0.42, v) - ease(0.82, 0.94, v) : 0;
    arm.rotation.z = -open * 1.35;
    pass.visible = accepted && v > 0.26;
    stop.visible = !pass.visible;
    const arrive = ease(0, 0.24, v);
    const leave = accepted ? ease(0.45, 0.78, v) : ease(0.5, 0.8, v);
    parcel.position.z = accepted
      ? 2.4 - arrive * 1.3 - leave * 3
      : 2.4 - arrive * 1.3 + leave * 1.3;
    parcel.scale.setScalar(
      Math.max(0.001, ease(0, 0.1, v) - ease(0.86, 0.98, v)),
    );
  });
}
