import { CylinderGeometry } from 'three';
import { caja } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import { revolver } from '../../../motor/nucleo/matematicas';
import type { Taller } from '../../../motor/elementos/taller';

/** Discos apilados: la base de datos. */
export function ponerDb({ animar, poner }: Taller) {
  for (let i = 0; i < 3; i++) {
    poner(
      new CylinderGeometry(1.5, 1.5, 0.86, 16),
      con('hielo'),
      0,
      0.45 + i * 1.08,
      -0.5,
    );
    poner(
      new CylinderGeometry(1.56, 1.56, 0.2, 16),
      con(i === 2 ? 'blanco' : 'negro'),
      0,
      0.98 + i * 1.08,
      -0.5,
    );
    for (let j = 0; j < 3; j++) {
      const luz = poner(
        caja(0.22, 0.2, 0.1),
        liso('calido', 4),
        -0.5 + j * 0.42,
        0.5 + i * 1.08,
        0.99,
      );
      animar(
        (t) =>
          (luz.material = liso(
            'calido',
            revolver(Math.floor(t * 2.2) + j * 5, i + j) > 0.45 ? 4 : 1,
          )),
      );
    }
  }
}
