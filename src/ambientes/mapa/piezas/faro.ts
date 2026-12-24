import { ConeGeometry, CylinderGeometry } from 'three';
import { caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Faro que gira. */
export function ponerFaro({ agrupar, animar, poner }: Taller) {
  for (let i = 0; i < 4; i++)
    poner(
      new CylinderGeometry(0.92 - i * 0.13, 1.05 - i * 0.13, 0.95, 12),
      con(i % 2 ? 'naranja' : 'blanco'),
      0,
      0.48 + i * 0.95,
      -0.5,
    );
  poner(
    new CylinderGeometry(0.85, 0.85, 0.16, 12),
    con('negro'),
    0,
    3.86,
    -0.5,
  );
  poner(caja(0.8, 0.7, 0.8), liso('calido', 4), 0, 4.25, -0.5);
  poner(new ConeGeometry(0.8, 0.6, 10), con('naranja'), 0, 4.9, -0.5);
  const aspas = agrupar(0, 4.25, -0.5);
  for (const s of [-1, 1])
    aspas.add(malla(caja(1.5, 0.2, 0.16), liso('calido', 3), [s * 1.35, 0, 0]));
  animar((t) => (aspas.rotation.y = t * 0.9));
}
