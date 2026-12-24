import { caja } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Ventana de escritorio. */
export function ponerWeb({ animar, poner }: Taller) {
  poner(caja(3.7, 2.7, 0.3), con('negro'), 0, 1.75, -0.5);
  poner(caja(3.4, 2, 0.06), liso('hielo', 4), 0, 1.6, -0.33);
  for (let i = 0; i < 3; i++)
    poner(
      caja(0.2, 0.2, 0.06),
      liso((['naranja', 'calido', 'hielo'] as const)[i], 3),
      -1.5 + i * 0.32,
      2.84,
      -0.33,
    );
  poner(caja(0.8, 1.6, 0.06), liso('hielo', 2), -1.2, 1.6, -0.29);
  const bloques = [0, 1, 2, 3].map((i) =>
    poner(
      caja(0.8, 0.62, 0.06),
      liso(i === 1 ? 'naranja' : 'blanco', i === 1 ? 3 : 4),
      i % 2 ? 1.1 : 0.15,
      2 - (i >> 1) * 0.82,
      -0.28,
    ),
  );
  animar((t) =>
    bloques.forEach(
      (pieza, i) =>
        (pieza.material = liso(
          Math.floor(t * 0.7) % 4 === i ? 'naranja' : 'hielo',
          Math.floor(t * 0.7) % 4 === i ? 3 : 3,
        )),
    ),
  );
  for (const x of [-1.2, 1.2])
    poner(caja(0.3, 0.6, 0.5), con('negro'), x, 0.25, -0.5);
}
