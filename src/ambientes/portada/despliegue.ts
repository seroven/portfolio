import { ConeGeometry } from 'three';
import {
  bola,
  caja,
  cilindro,
  malla,
  sinSombra,
} from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { mezclar } from '../../motor/nucleo/matematicas';
import type { Taller } from '../../motor/elementos/taller';

/** Cuarto piso: una cinta que no se detiene y un cohete listo. */
export function ponerDespliegue(taller: Taller) {
  const { raiz, poner, agrupar, animar, pinguino } = taller;

  poner(caja(6.2, 0.3, 1), con('roca'), -0.3, 0.42, -1.9);
  for (let i = 0; i < 5; i++)
    poner(caja(0.16, 0.3, 0.7), con('negro'), -2.9 + i * 1.3, 0.15, -1.9);
  const cajas = [0, 1, 2].map((i) =>
    poner(
      caja(0.6, 0.55, 0.6),
      con(i === 1 ? 'blanco' : 'naranja'),
      0,
      0.86,
      -1.9,
    ),
  );
  animar((t) =>
    cajas.forEach((pieza, i) => {
      const q = (t * 0.16 + i / 3) % 1;
      pieza.position.x = mezclar(-3.3, 2.7, q);
      pieza.scale.setScalar(Math.min(1, q * 12, (1 - q) * 12) + 0.001);
    }),
  );
  poner(caja(0.95, 1.7, 1.3), con('hielo'), 3.05, 0.85, -2.1);
  const aviso = poner(caja(0.3, 0.3, 0.1), liso('calido', 4), 3.05, 1.35, -1.4);
  animar((t) => (aviso.visible = t % 1.6 < 1));
  pinguino(-1.4, 0, -0.75, 0.72, 'trabajar', 2.6);
  poner(caja(1.35, 0.95, 0.12), con('negro'), -2.75, 1.72, -2.9);
  poner(caja(1.17, 0.77, 0.05), liso('hielo', 0), -2.75, 1.72, -2.82);
  const visto = agrupar(-2.8, 1.7, -2.76);
  visto.add(
    malla(
      caja(0.14, 0.34, 0.05),
      liso('aurora', 4),
      [-0.18, -0.06, 0],
      [0, 0, 0.78],
    ),
    malla(
      caja(0.14, 0.62, 0.05),
      liso('aurora', 4),
      [0.12, 0.05, 0],
      [0, 0, -0.78],
    ),
  );
  animar((t) => {
    const u = (t * 0.6) % 1;
    visto.scale.setScalar(u < 0.12 ? 0.6 + u * 4 : 1);
  });
  const cohete = agrupar(1.15, 0.62, -2.75);
  cohete.scale.setScalar(0.8);
  cohete.add(
    malla(cilindro(0.36, 1.35), con('blanco'), [0, 0.75, 0]),
    malla(new ConeGeometry(0.36, 0.6, 12), con('naranja'), [0, 1.72, 0]),
    malla(
      cilindro(0.14, 0.1),
      liso('hielo', 0),
      [0, 1, 0.33],
      [Math.PI / 2, 0, 0],
    ),
    malla(caja(0.12, 0.5, 0.5), con('naranja'), [-0.42, 0.3, 0]),
    malla(caja(0.12, 0.5, 0.5), con('naranja'), [0.42, 0.3, 0]),
  );
  const humo = [0, 1, 2, 3].map((i) => {
    const pieza = sinSombra(malla(bola, liso('nieve', 3 + (i % 2))));
    raiz.add(pieza);
    return pieza;
  });
  animar((t) => {
    cohete.position.x = 1.15 + Math.sin(t * 40) * 0.012;
    humo.forEach((pieza, i) => {
      const u = (t * 0.7 + i / 4) % 1;
      pieza.position.set(
        1.15 + (i % 2 ? 1 : -1) * u * 0.75,
        0.78 + u * 0.12,
        -2.45,
      );
      pieza.scale.setScalar(0.2 * (1 - u) + 0.02);
    });
  });
}
