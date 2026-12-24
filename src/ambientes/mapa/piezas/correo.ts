import { bola, caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Sobre que late: correos y avisos. */
export function ponerCorreo({ agrupar, animar, poner }: Taller) {
  const sobre = agrupar(0, 1.9, -0.4);
  sobre.add(
    malla(caja(3.2, 2.1, 0.4), con('blanco')),
    malla(caja(0.3, 0.3, 0.1), liso('naranja', 2), [0, -0.1, 0.24]),
  );
  for (const s of [-1, 1])
    sobre.add(
      malla(
        caja(1.9, 0.14, 0.1),
        liso('hielo', 2),
        [s * 0.78, 0.42, 0.22],
        [0, 0, s * 0.62],
      ),
    );
  const aviso = malla(
    bola,
    con('naranja'),
    [1.5, 1, 0.2],
    [0, 0, 0],
    [0.42, 0.42, 0.42],
  );
  sobre.add(aviso);
  animar((t) => {
    sobre.position.y = 1.9 + Math.sin(t * 1.6) * 0.18;
    aviso.scale.setScalar(0.42 * (1 + Math.max(0, Math.sin(t * 4)) * 0.18));
  });
  poner(caja(0.24, 1, 0.24), con('negro'), 0, 0.45, -0.5);
}
