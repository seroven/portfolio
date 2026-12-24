import { caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Teléfono con una lista que se llena. */
export function ponerMovil({ agrupar, animar }: Taller) {
  const telefono = agrupar(0, 0, -0.4, -0.12);
  telefono.add(
    malla(caja(2, 3.7, 0.34), con('negro'), [0, 1.9, 0]),
    malla(caja(1.7, 3, 0.06), liso('hielo', 4), [0, 1.95, 0.19]),
    malla(caja(1.7, 0.55, 0.07), liso('naranja', 2), [0, 3.18, 0.2]),
    malla(caja(0.6, 0.1, 0.07), liso('blanco', 3), [0, 0.3, 0.19]),
  );
  const filas = [0, 1, 2].map((i) => {
    const pieza = malla(caja(1.35, 0.42, 0.07), liso('hielo', 2), [
      0,
      2.55 - i * 0.6,
      0.21,
    ]);
    telefono.add(pieza);
    return pieza;
  });
  const boton = malla(
    caja(1.1, 0.36, 0.08),
    liso('naranja', 3),
    [0, 0.78, 0.22],
  );
  telefono.add(boton);
  animar((t) => {
    const u = Math.floor(t * 1.2) % 5;
    filas.forEach((pieza, i) => (pieza.visible = u > i));
    boton.scale.setScalar(u === 4 ? 0.86 : 1);
  });
}
