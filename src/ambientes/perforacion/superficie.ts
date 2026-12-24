import { caja, cilindro, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { ruido } from '../../motor/nucleo/matematicas';
import type { Taller } from '../../motor/elementos/taller';
import type { Recorrido } from '../recorrido';

/** Arriba: la nieve, la torre de perforación y el equipo. */
export function ponerSuperficie(taller: Taller, recorrido: Recorrido) {
  const { poner, animar, pinguino } = taller;

  for (let i = 0; i < 34; i++) {
    const x = -34 + i * 2;
    poner(
      caja(2.02, 0.5 + ruido(i * 0.8, 3) * 0.5, 6.4 - ruido(i, 7) * 1.2),
      con('nieve'),
      x,
      -0.3 + ruido(i * 0.8, 3) * 0.2,
      -0.3,
    );
  }
  for (const [x, z] of [
    [-1.7, 0.9],
    [1.7, 0.9],
    [-1.7, -1.7],
    [1.7, -1.7],
  ]) {
    const pieza = poner(
      caja(0.22, 6.6, 0.22),
      con('naranja'),
      x * 0.62,
      3.1,
      z * 0.62 - 0.2,
    );
    pieza.rotation.set(z > 0 ? -0.12 : 0.12, 0, x > 0 ? 0.16 : -0.16);
  }
  poner(caja(3, 0.2, 2.2), con('negro'), 0, 1.5, -0.4);
  poner(caja(1.6, 0.24, 1.3), con('negro'), 0, 6.3, -0.4);
  const polea = poner(cilindro(0.55, 0.22), con('blanco'), 0, 5.6, -0.3, [
    Math.PI / 2,
    0,
    0,
  ]);
  polea.add(malla(caja(0.9, 0.26, 0.16), con('naranja')));
  animar(() => (polea.rotation.y = -recorrido.paso * 9));
  poner(caja(2.2, 1.2, 1.3), con('hielo'), 5.1, 0.75, -1.1);
  poner(caja(1.5, 0.5, 0.1), liso('negro', 0), 5.1, 0.95, -0.42);
  const luz1 = poner(caja(0.2, 0.2, 0.1), liso('calido', 4), 4.7, 0.95, -0.36);
  const luz2 = poner(caja(0.2, 0.2, 0.1), liso('naranja', 3), 5.3, 0.95, -0.36);
  animar((t) => {
    luz1.visible = t % 1 < 0.6;
    luz2.visible = t % 1.4 < 0.9;
  });
  poner(caja(0.1, 3.4, 0.1), con('negro'), 7.6, 1.8, -1);
  const bandera = poner(caja(1.3, 0.7, 0.06), con('naranja'), 8.3, 3, -1);
  animar((t) => {
    bandera.rotation.y = Math.sin(t * 2.4) * 0.35;
    bandera.scale.y = 1 + Math.sin(t * 5) * 0.06;
  });
  pinguino(3.3, 0.12, 0.5, 0.85, 'trabajar', -1.2);
  pinguino(-4.6, 0.12, 0.9, 0.8, 'cargar', 0, {
    ruta: [-8, -2.6],
    carga: 'naranja',
  });
  pinguino(9.4, 0.12, 0.4, 0.72, 'quieto', -0.5);
}
