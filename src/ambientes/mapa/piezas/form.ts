import { caja } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import { suavizar } from '../../../motor/nucleo/matematicas';
import type { Taller } from '../../../motor/elementos/taller';

/** Formulario con campos que encajan. */
export function ponerForm({ animar, poner }: Taller) {
  poner(caja(3.5, 3, 0.26), con('blanco'), 0, 1.7, -0.6);
  const colores = ['naranja', 'hielo', 'calido'] as const;
  colores.forEach((color, i) => {
    poner(
      caja(0.9, 0.16, 0.06),
      liso('negro', 1),
      -0.95,
      2.9 - i * 0.85,
      -0.44,
    );
    const pieza = poner(
      caja(2.7, 0.44, 0.16),
      con(color),
      0,
      2.55 - i * 0.85,
      -0.4,
    );
    animar((t) => {
      const u = (t * 0.3 + i * 0.33) % 1;
      const sale =
        u < 0.2 ? 1 - suavizar(0, 0.2, u) : u > 0.85 ? suavizar(0.85, 1, u) : 0;
      pieza.position.x = sale * 2.6;
      pieza.position.y = 2.55 - i * 0.85 + sale * 0.7;
      pieza.rotation.z = -sale * 0.3;
      pieza.scale.setScalar(1 - sale * 0.4);
    });
  });
}
