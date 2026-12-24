import { Group } from 'three';
import { caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Grúa que sube y baja carga. */
export function ponerGrua({ agrupar, animar, poner }: Taller) {
  poner(caja(1.6, 0.4, 1.6), con('negro'), 0.9, 0.2, -0.7);
  poner(caja(0.42, 4, 0.42), con('naranja'), 0.9, 2.2, -0.7);
  for (let i = 0; i < 4; i++)
    poner(caja(0.5, 0.12, 0.5), con('negro'), 0.9, 0.9 + i * 0.85, -0.7);
  const brazo = agrupar(0.9, 4.1, -0.7);
  const gancho = new Group();
  brazo.add(
    malla(caja(4, 0.32, 0.34), con('naranja'), [-1, 0, 0]),
    malla(caja(0.7, 0.6, 0.6), con('negro'), [0.8, -0.1, 0]),
    gancho,
  );
  gancho.position.set(-2.3, 0, 0);
  gancho.add(
    malla(caja(0.08, 1.3, 0.08), liso('negro', 1), [0, -0.7, 0]),
    malla(caja(0.95, 0.6, 0.7), con('calido'), [0, -1.55, 0]),
  );
  animar((t) => {
    brazo.rotation.y = Math.sin(t * 0.5) * 0.45;
    gancho.position.y = Math.sin(t * 0.8) * 0.4 - 0.3;
  });
}
