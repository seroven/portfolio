import { Group } from 'three';
import { caja, malla } from '../nucleo/formas';
import { con, liso } from '../nucleo/materiales';

/** El robot tutor. Mide cerca de 1,9 de alto y mira hacia el frente. */
export function crearRobot({ antena = true } = {}) {
  const robot = new Group();
  robot.add(
    malla(caja(0.72, 0.62, 0.5), con('blanco'), [0, 0.55, 0]),
    malla(caja(0.3, 0.16, 0.05), liso('naranja', 2), [0, 0.6, 0.27]),
    malla(caja(0.86, 0.6, 0.6), con('hielo'), [0, 1.22, 0]),
    malla(caja(0.68, 0.38, 0.05), liso('negro', 0), [0, 1.22, 0.31]),
  );
  for (const s of [-1, 1]) {
    robot.add(
      malla(caja(0.12, 0.16, 0.06), liso('calido', 4), [s * 0.17, 1.24, 0.33]),
      malla(caja(0.24, 0.24, 0.3), con('negro'), [s * 0.2, 0.12, 0]),
    );
  }
  robot.add(
    ...(antena
      ? [
          malla(caja(0.06, 0.3, 0.06), con('negro'), [0, 1.6, 0]),
          malla(caja(0.18, 0.18, 0.18), liso('naranja', 3), [0, 1.78, 0]),
        ]
      : [malla(caja(0.15, 0.15, 0.15), liso('naranja', 3), [0, 1.72, 0])]),
  );
  return robot;
}
