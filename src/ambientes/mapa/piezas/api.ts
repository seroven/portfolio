import { CylinderGeometry, SphereGeometry } from 'three';
import { caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Molino que mueve los datos: la API. */
export function ponerApi({ agrupar, animar, poner }: Taller) {
  poner(
    new SphereGeometry(1.85, 14, 7, 0, 6.3, 0, 1.57),
    con('blanco'),
    0,
    0,
    -0.7,
  );
  for (const [y, radio] of [
    [0.55, 1.8],
    [1.15, 1.48],
  ])
    poner(
      new CylinderGeometry(radio, radio, 0.09, 14),
      con('hielo'),
      0,
      y,
      -0.7,
    );
  poner(caja(1.3, 1.3, 1), con('hielo'), 0, 0.6, 0.9);
  poner(caja(0.85, 0.95, 0.08), liso('calido', 3), 0, 0.5, 1.41);
  const aspas = agrupar(0, 2.5, -0.7);
  for (let i = 0; i < 4; i++)
    aspas.add(
      malla(
        caja(1.7, 0.34, 0.34),
        con('naranja'),
        [0, 0, 0],
        [0, 0, (i * Math.PI) / 4],
      ),
    );
  aspas.add(
    malla(
      new CylinderGeometry(0.55, 0.55, 0.38, 10),
      con('naranja'),
      [0, 0, 0],
      [1.57, 0, 0],
    ),
    malla(
      new CylinderGeometry(0.24, 0.24, 0.42, 8),
      liso('negro', 1),
      [0, 0, 0],
      [1.57, 0, 0],
    ),
  );
  animar((t) => (aspas.rotation.z = t * 1.1));
}
