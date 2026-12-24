import { caja, cilindro, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { mezclar, revolver } from '../../motor/nucleo/matematicas';
import type { Taller } from '../../motor/elementos/taller';

/** Primer piso: engranajes, consola y servidores. */
export function ponerServidores(taller: Taller) {
  const { poner, agrupar, animar, pinguino } = taller;

  const engranaje = (x: number, y: number, radio: number, sentido: number) => {
    const pieza = agrupar(x, y, -2.8);
    pieza.add(
      malla(
        cilindro(radio * 0.8, 0.2),
        con('naranja'),
        [0, 0, 0],
        [Math.PI / 2, 0, 0],
      ),
      malla(
        cilindro(radio * 0.3, 0.26),
        liso('negro', 0),
        [0, 0, 0.02],
        [Math.PI / 2, 0, 0],
      ),
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      pieza.add(
        malla(
          caja(radio * 0.34, radio * 0.34, 0.2),
          con('naranja'),
          [Math.cos(a) * radio * 0.86, Math.sin(a) * radio * 0.86, 0],
          [0, 0, a],
        ),
      );
    }
    animar((t) => (pieza.rotation.z = (t * sentido) / radio));
  };
  engranaje(0.2, 1.15, 0.8, 0.7);
  engranaje(1.62, 0.85, 0.55, -0.7);
  engranaje(2.5, 1.4, 0.42, 0.7);
  poner(caja(2, 0.75, 0.7), con('roca'), -2.6, 0.38, -2.1);
  poner(
    caja(1.8, 0.08, 0.6),
    liso('hielo', 3),
    -2.6,
    0.79,
    -2.05,
    [0.25, 0, 0],
  );
  const luces = [0, 1, 2, 3].map((i) =>
    poner(caja(0.2, 0.12, 0.1), liso('naranja', 3), -3.2 + i * 0.4, 0.5, -1.72),
  );
  animar((t) =>
    luces.forEach(
      (pieza, i) => (pieza.visible = Math.floor(t * 3 + i * 1.7) % 3 > 0),
    ),
  );
  pinguino(-2.6, 0, -1.15, 0.82, 'trabajar', 2.9);
  pinguino(3.4, 0, -1.1, 0.78, 'caminar', 0, { ruta: [-0.8, 4.9] });
  for (const [x, h] of [
    [-5.45, 2],
    [-4.45, 1.6],
    [4.3, 1.75],
    [5.25, 2.05],
  ]) {
    poner(caja(0.86, h, 0.8), con('negro'), x, h / 2, -2.55);
    for (let i = 0; i < Math.floor(h / 0.36); i++) {
      poner(caja(0.7, 0.05, 0.05), liso('negro', 4), x, 0.28 + i * 0.36, -2.12);
      for (let j = 0; j < 3; j++) {
        const pieza = poner(
          caja(0.09, 0.09, 0.05),
          liso(j === 1 ? 'naranja' : 'calido', j === 1 ? 3 : 4),
          x - 0.24 + j * 0.17,
          0.42 + i * 0.36,
          -2.12,
        );
        const z = i * 7 + j * 3 + x;
        animar(
          (t) => (pieza.visible = revolver(Math.floor(t * 3 + z), z) > 0.4),
        );
      }
    }
  }
  poner(caja(9, 0.13, 0.13), con('roca'), -0.1, 2.02, -3);
  const paquete = poner(
    caja(0.26, 0.26, 0.2),
    liso('calido', 4),
    0,
    2.02,
    -2.9,
  );
  animar((t) => (paquete.position.x = mezclar(-4.4, 4.2, (t * 0.22) % 1)));
}
