import { CylinderGeometry } from 'three';
import { bola, caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Micrófono en su tarima. */
export function ponerMicro({ agrupar, animar, poner }: Taller) {
  poner(new CylinderGeometry(1.5, 1.7, 0.4, 16), con('negro'), 0, 0.2, -0.4);
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * 3.14;
    const foco = poner(
      caja(0.24, 0.2, 0.12),
      liso('calido', 4),
      Math.cos(a) * 1.62,
      0.22,
      -0.4 + Math.sin(a) * 1.62,
      [0, 1.57 - a, 0],
    );
    animar(
      (t) =>
        (foco.material = liso('calido', (Math.floor(t * 3) + i) % 3 ? 4 : 2)),
    );
  }
  poner(new CylinderGeometry(0.09, 0.09, 2.1), con('blanco'), 0, 1.4, -0.2);
  const microfono = agrupar(0, 2.65, -0.2);
  microfono.rotation.z = 0.3;
  microfono.add(
    malla(bola, con('hielo'), [0, 0.3, 0], [0, 0, 0], [0.5, 0.56, 0.5]),
    malla(
      new CylinderGeometry(0.36, 0.22, 0.9, 10),
      con('naranja'),
      [0, -0.4, 0],
    ),
  );
  animar((t) => (microfono.rotation.z = 0.3 + Math.sin(t * 2) * 0.12));
}
