import { caja, malla } from '../../../motor/nucleo/formas';
import { con, liso } from '../../../motor/nucleo/materiales';
import type { Taller } from '../../../motor/elementos/taller';

/** Robot: el modelo de IA. */
export function ponerIa({ agrupar, animar }: Taller) {
  const robot = agrupar(0, 0, -0.3);
  robot.scale.setScalar(1.95);
  robot.add(
    malla(caja(0.72, 0.62, 0.5), con('blanco'), [0, 0.55, 0]),
    malla(caja(0.3, 0.16, 0.05), liso('naranja', 2), [0, 0.6, 0.27]),
    malla(caja(0.86, 0.6, 0.6), con('hielo'), [0, 1.22, 0]),
    malla(caja(0.68, 0.38, 0.05), liso('negro', 0), [0, 1.22, 0.31]),
    malla(caja(0.06, 0.3, 0.06), con('negro'), [0, 1.6, 0]),
    malla(caja(0.24, 0.24, 0.3), con('negro'), [-0.2, 0.12, 0]),
    malla(caja(0.24, 0.24, 0.3), con('negro'), [0.2, 0.12, 0]),
  );
  const ojos = [-0.17, 0.17].map((x) => {
    const pieza = malla(caja(0.12, 0.16, 0.06), liso('calido', 4), [
      x,
      1.24,
      0.33,
    ]);
    robot.add(pieza);
    return pieza;
  });
  const luz = malla(caja(0.2, 0.2, 0.2), liso('naranja', 3), [0, 1.78, 0]);
  robot.add(luz);
  const brazos = [-1, 1].map((s) => {
    const pieza = malla(caja(0.14, 0.5, 0.16), con('hielo'), [
      s * 0.45,
      0.6,
      0,
    ]);
    robot.add(pieza);
    return pieza;
  });
  animar((t) => {
    robot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.12;
    robot.rotation.y = Math.sin(t * 0.7) * 0.3;
    ojos.forEach((pieza) => (pieza.scale.y = t % 4 < 0.14 ? 0.15 : 1));
    luz.material = liso(
      Math.floor(t * 2) % 2 ? 'calido' : 'naranja',
      Math.floor(t * 2) % 2 ? 4 : 3,
    );
    brazos.forEach(
      (pieza, i) => (pieza.rotation.x = Math.sin(t * 4 + i * 3) * 0.5),
    );
  });
}
