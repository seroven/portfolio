import { CylinderGeometry } from 'three';
import { caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Documento terminado, con su sello. */
export function ponerDoc({ agrupar, animar, poner }: Taller) {
  for (let i = 0; i < 4; i++)
    poner(
      caja(2.2, 0.12, 2.6),
      con('blanco'),
      (i % 2) * 0.12,
      0.08 + i * 0.14,
      -0.5,
      [0, (i - 1.5) * 0.06, 0],
    );
  const hoja = agrupar(0, 0.6, -0.7);
  hoja.rotation.x = -0.2;
  hoja.add(
    malla(caja(2.3, 3, 0.12), con('blanco'), [0, 1.5, 0]),
    malla(caja(1.1, 0.36, 0.06), liso('naranja', 2), [-0.4, 2.55, 0.08]),
  );
  for (let i = 0; i < 4; i++)
    hoja.add(
      malla(caja(i === 3 ? 1 : 1.75, 0.14, 0.06), liso('hielo', 2), [
        i === 3 ? -0.37 : 0,
        2 - i * 0.36,
        0.08,
      ]),
    );
  const sello = malla(
    new CylinderGeometry(0.42, 0.42, 0.1, 10),
    liso('calido', 3),
    [0.6, 0.5, 0.1],
    [1.57, 0, 0],
  );
  hoja.add(sello);
  animar((t) =>
    sello.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.4)) * 0.2),
  );
}
