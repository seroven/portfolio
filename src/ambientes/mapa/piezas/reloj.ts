import { CylinderGeometry } from 'three';
import { caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Reloj: tareas programadas. */
export function ponerReloj({ agrupar, animar, poner }: Taller) {
  poner(caja(2.6, 0.5, 1.4), con('negro'), 0, 0.25, -0.5);
  poner(
    new CylinderGeometry(1.55, 1.55, 0.5, 18),
    con('naranja'),
    0,
    2,
    -0.5,
    [1.57, 0, 0],
  );
  poner(
    new CylinderGeometry(1.28, 1.28, 0.56, 18),
    liso('blanco', 3),
    0,
    2,
    -0.5,
    [1.57, 0, 0],
  );
  for (let i = 0; i < 4; i++) {
    const a = i * 1.571;
    poner(
      caja(0.16, 0.16, 0.1),
      liso('negro', 1),
      Math.cos(a) * 1.02,
      2 + Math.sin(a) * 1.02,
      -0.2,
    );
  }
  const horas = agrupar(0, 2, -0.17);
  const minutos = agrupar(0, 2, -0.15);
  horas.add(malla(caja(0.16, 0.7, 0.06), liso('negro', 1), [0, 0.3, 0]));
  minutos.add(malla(caja(0.12, 1.02, 0.06), liso('naranja', 2), [0, 0.42, 0]));
  animar((t) => {
    minutos.rotation.z = -Math.floor(t * 3) * 0.35;
    horas.rotation.z = -Math.floor(t * 3) * 0.029;
  });
}
