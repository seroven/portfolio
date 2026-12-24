import { caja, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { crearRobot } from '../../motor/elementos/robot';
import type { EscenaProyecto } from '../tipos';

export const taskia: EscenaProyecto = {
  /** Clase al aire libre con el robot tutor. */
  orilla({ azar, poner, agrupar, animar, pinguino }) {
    const pizarra = agrupar(-0.6, 0, -2.8);
    pizarra.add(
      malla(caja(5.4, 3, 0.22), con('negro'), [0, 2.3, 0]),
      malla(caja(5.1, 2.7, 0.06), liso('mar', 2), [0, 2.3, 0.12]),
    );
    for (const x of [-2.2, 2.2])
      pizarra.add(malla(caja(0.18, 1.2, 0.18), con('calido'), [x, 0.5, 0]));
    [
      [-1.7, 2.9, 0.9],
      [-1.7, 2.3, 0.6],
    ].forEach(([x, y, w]) =>
      pizarra.add(malla(caja(w, 0.12, 0.05), liso('blanco', 3), [x, y, 0.17])),
    );
    const fichas = [0, 1, 2, 3].map((i) => {
      const pieza = malla(
        caja(0.55, 0.55, 0.05),
        liso(i === 3 ? 'calido' : 'naranja', i === 3 ? 3 : 2),
        [-0.1 + i * 0.68, 2.6, 0.17],
      );
      pizarra.add(pieza);
      return pieza;
    });
    animar((t) =>
      fichas.forEach((pieza, i) => {
        const q = Math.floor(t * 1.2) % 6;
        pieza.visible = q > i || i < 1;
      }),
    );
    const robot = agrupar(3.2, 0, -0.9, -0.5);
    robot.scale.setScalar(1.5);
    robot.add(crearRobot());
    animar((t) => {
      robot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.14;
      robot.rotation.y = -0.5 + Math.sin(t * 0.7) * 0.3;
    });
    const globo = agrupar(1.9, 3.4, 0.2);
    globo.add(
      malla(caja(1.7, 0.9, 0.14), con('blanco')),
      malla(caja(0.3, 0.3, 0.14), con('blanco'), [0.5, -0.5, 0]),
    );
    const puntos = [0, 1, 2].map((i) => {
      const pieza = malla(caja(0.2, 0.2, 0.08), liso('naranja', 2), [
        -0.45 + i * 0.45,
        0,
        0.1,
      ]);
      globo.add(pieza);
      return pieza;
    });
    animar((t) => {
      const q = t % 4.5;
      globo.visible = q < 3;
      puntos.forEach(
        (pieza, i) =>
          (pieza.position.y = Math.max(0, Math.sin(t * 6 - i * 0.9)) * 0.14),
      );
    });
    for (const [x, z] of [
      [-3, 1.4],
      [-0.8, 2],
      [1.4, 2.4],
    ]) {
      poner(caja(1.3, 0.12, 0.8), con('calido'), x, 0.7, z);
      for (const a of [-0.5, 0.5])
        poner(caja(0.1, 0.65, 0.6), con('negro'), x + a, 0.35, z);
      poner(caja(0.6, 0.06, 0.45), con('blanco'), x, 0.8, z);
      pinguino(x, 0, z + 0.95, 0.72, 'quieto', 2.9 + azar() * 0.4);
    }
    for (let i = 0; i < 4; i++)
      poner(
        caja(1 - i * 0.08, 0.24, 0.7),
        con((['naranja', 'hielo', 'calido', 'blanco'] as const)[i]),
        4.6,
        0.12 + i * 0.25,
        2,
        [0, i * 0.25, 0],
      );
  },

  /** Libros y bloques que saltan. */
  rastro({ poner, animar, puntos, z }) {
    puntos.forEach((x, i) => {
      for (let a = 0; a < 2 + (i % 2); a++)
        poner(
          caja(0.9 - a * 0.07, 0.18, 0.66),
          con((['naranja', 'hielo', 'calido'] as const)[(i + a) % 3]),
          x,
          0.1 + a * 0.19,
          z,
          [0, a * 0.3 + i, 0],
        );
      const bloque = poner(
        caja(0.55, 0.55, 0.55),
        con((['calido', 'blanco', 'naranja'] as const)[i % 3]),
        x + 1.6,
        0.28,
        z,
        [0, 0.4, 0],
      );
      animar(
        (t) =>
          (bloque.position.y =
            0.28 + Math.max(0, Math.sin(t * 2.6 - i * 0.9)) * 0.35),
      );
    });
  },

  /** El robot tutor y una pila de libros. */
  cine({ poner, agrupar, animar, borde }) {
    const robot = agrupar(borde, 0, 2.6, -0.7);
    robot.scale.setScalar(1.35);
    robot.add(crearRobot());
    animar((t) => {
      robot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.14;
      robot.rotation.y = -0.6 + Math.sin(t * 0.7) * 0.35;
    });
    for (let i = 0; i < 5; i++)
      poner(
        caja(1.3 - i * 0.08, 0.26, 0.95),
        con((['naranja', 'hielo', 'calido', 'blanco', 'naranja'] as const)[i]),
        -borde,
        0.14 + i * 0.27,
        3,
        [0, i * 0.22, 0],
      );
  },
};
