import { SphereGeometry } from 'three';
import { bola, caja, malla } from '../../../motor/nucleo/formas';
import { con } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Antena que busca señal. */
export function ponerAntena({ agrupar, animar, poner }: Taller) {
  poner(caja(1.8, 0.4, 1.4), con('negro'), 0, 0.2, -0.5);
  poner(caja(0.26, 2.6, 0.26), con('hielo'), 0, 1.6, -0.5);
  const plato = agrupar(0, 3, -0.4);
  plato.add(
    malla(
      new SphereGeometry(1.25, 14, 7, 0, 6.3, 0, 1.1),
      con('blanco'),
      [0, 0, 0],
      [-1.9, 0, 0],
    ),
    malla(caja(0.12, 0.12, 1), con('negro'), [0, 0, 0.3]),
    malla(bola, con('naranja'), [0, 0, 0.85], [0, 0, 0], [0.18, 0.18, 0.18]),
  );
  animar((t) => (plato.rotation.y = Math.sin(t * 0.5) * 0.8));
}
