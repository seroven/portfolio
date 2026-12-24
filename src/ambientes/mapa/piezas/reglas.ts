import { Group } from 'three';
import { caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import { suavizar } from '../../../motor/nucleo/matematicas';
import type { Taller } from '../../../motor/elementos/taller';

/** Libros apilados: las reglas. */
export function ponerReglas({ agrupar, animar, poner }: Taller) {
  (
    [
      ['naranja', 2.6],
      ['hielo', 2.3],
      ['calido', 2.5],
    ] as const
  ).forEach(([color, ancho], i) => {
    poner(caja(ancho, 0.46, 1.7), con(color), 0, 0.25 + i * 0.5, -0.6, [
      0,
      (i - 1) * 0.12,
      0,
    ]);
    poner(
      caja(ancho - 0.1, 0.26, 0.08),
      liso('blanco', 3),
      0,
      0.25 + i * 0.5,
      0.28,
      [0, (i - 1) * 0.12, 0],
    );
  });
  const libro = agrupar(0, 1.65, -0.5);
  libro.rotation.x = 0.42;
  for (const s of [-1, 1]) {
    libro.add(
      malla(
        caja(1.35, 0.12, 1.7),
        con('blanco'),
        [s * 0.68, 0.12, 0],
        [0, 0, s * 0.14],
      ),
    );
    for (let i = 0; i < 4; i++)
      libro.add(
        malla(
          caja(0.95, 0.04, 0.1),
          liso(i ? 'hielo' : 'naranja', 2),
          [s * 0.68, 0.22, -0.5 + i * 0.34],
          [0, 0, s * 0.14],
        ),
      );
  }
  const hoja = malla(caja(1.2, 0.05, 1.6), liso('blanco', 3), [0.6, 0.25, 0]);
  const bisagra = new Group();
  bisagra.add(hoja);
  libro.add(bisagra);
  animar((t) => {
    const u = (t * 0.3) % 1;
    bisagra.rotation.z = suavizar(0.6, 1, u) * 2.9;
  });
}
