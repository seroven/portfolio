import { caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Globo de conversación. */
export function ponerChat({ agrupar, animar }: Taller) {
  const globo = agrupar(0, 0, -0.4);
  globo.add(
    malla(caja(0.3, 1.6, 0.3), con('negro'), [-0.8, 0.7, 0]),
    malla(caja(3.5, 1.9, 0.5), con('blanco'), [0, 2.4, 0]),
    malla(caja(0.7, 0.6, 0.5), con('blanco'), [-0.8, 1.25, 0]),
  );
  const puntos = [0, 1, 2].map((i) => {
    const pieza = malla(caja(0.42, 0.42, 0.12), liso('naranja', 2), [
      -0.9 + i * 0.9,
      2.4,
      0.28,
    ]);
    globo.add(pieza);
    return pieza;
  });
  animar((t) =>
    puntos.forEach(
      (pieza, i) =>
        (pieza.position.y =
          2.4 + Math.max(0, Math.sin(t * 5 - i * 0.9)) * 0.35),
    ),
  );
}
