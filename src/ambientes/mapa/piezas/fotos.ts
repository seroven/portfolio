import { ConeGeometry } from 'three';
import { caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Fotos apoyadas en la nieve. */
export function ponerFotos({ agrupar, animar }: Taller) {
  (
    [
      [-0.8, -1, 0.12, 'hielo', 2.6],
      [0.9, -0.6, -0.1, 'calido', 2.1],
      [-0.2, 0.2, 0.02, 'naranja', 1.7],
    ] as const
  ).forEach(([x, z, giro, color, alto], i) => {
    const foto = agrupar(x, 0, z, giro);
    foto.rotation.x = -0.12;
    foto.add(
      malla(caja(2, alto * 0.86, 0.14), con('blanco'), [0, alto / 2 + 0.1, 0]),
      malla(caja(1.7, alto * 0.6, 0.06), liso(color, 2), [
        0,
        alto / 2 + 0.2,
        0.1,
      ]),
      malla(new ConeGeometry(0.5, 0.8, 4), liso('blanco', 3), [
        -0.25,
        alto / 2 + 0.05,
        0.14,
      ]),
      malla(caja(0.28, 0.28, 0.06), liso('calido', 4), [
        0.5,
        alto / 2 + 0.4,
        0.15,
      ]),
    );
    if (i === 2)
      animar((t) => (foto.position.y = Math.max(0, Math.sin(t * 1.8)) * 0.25));
  });
}
