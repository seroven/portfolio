import { CylinderGeometry } from 'three';
import { bola, caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Parlante con notas. */
export function ponerMusica({ agrupar, animar, poner }: Taller) {
  poner(caja(2.1, 3.2, 1.5), con('negro'), -0.3, 1.6, -0.6);
  for (const [y, radio] of [
    [1.05, 0.72],
    [2.4, 0.44],
  ]) {
    const cono = poner(
      new CylinderGeometry(radio, radio, 0.16, 14),
      con('naranja'),
      -0.3,
      y,
      0.18,
      [1.57, 0, 0],
    );
    poner(
      new CylinderGeometry(radio * 0.4, radio * 0.4, 0.22, 10),
      liso('negro', 0),
      -0.3,
      y,
      0.2,
      [1.57, 0, 0],
    );
    animar((t) =>
      cono.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.12),
    );
  }
  for (let i = 0; i < 3; i++) {
    const pieza = agrupar(0, 0, 0);
    const color = con(i % 2 ? 'naranja' : 'calido');
    pieza.add(
      malla(bola, color, [0, 0, 0], [0, 0, 0], [0.3, 0.24, 0.22]),
      malla(caja(0.11, 0.9, 0.11), color, [0.24, 0.46, 0]),
      malla(caja(0.42, 0.14, 0.11), color, [0.4, 0.88, 0]),
    );
    animar((t) => {
      const u = (t * 0.22 + i / 3) % 1;
      pieza.position.set(1.2 + Math.sin(u * 7 + i) * 0.4, 1.4 + u * 3, 0.2);
      pieza.scale.setScalar(Math.min(1, u * 6, (1 - u) * 4) + 0.001);
    });
  }
}
