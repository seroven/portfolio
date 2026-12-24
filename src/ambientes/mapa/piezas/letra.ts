import type { Mesh } from 'three';
import { caja } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Pantalla donde avanza la letra. */
export function ponerLetra({ animar, poner }: Taller) {
  poner(caja(3.5, 2.7, 0.26), con('negro'), 0, 1.85, -0.5);
  for (const x of [-1.2, 1.2])
    poner(caja(0.26, 0.7, 0.3), con('calido'), x, 0.3, -0.5);
  const palabras: Mesh[] = [];
  [
    [0.7, 0.5, 0.9],
    [0.5, 1.1, 0.5],
    [0.9, 0.6, 0.4],
  ].forEach((renglon, j) => {
    let x = -1.4;
    renglon.forEach((ancho) => {
      palabras.push(
        poner(
          caja(ancho, 0.34, 0.06),
          liso('hielo', 3),
          x + ancho / 2,
          2.65 - j * 0.72,
          -0.34,
        ),
      );
      x += ancho + 0.18;
    });
  });
  animar((t) => {
    const u = Math.floor(t * 2.2) % 12;
    palabras.forEach(
      (pieza, i) =>
        (pieza.material = i < u ? liso('naranja', 3) : liso('hielo', 3)),
    );
  });
}
