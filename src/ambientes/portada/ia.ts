import { Vector3, type ShaderMaterial } from 'three';
import { crearRobot } from '../../motor/elementos/robot';
import { bola, caja, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { limitar } from '../../motor/nucleo/matematicas';
import type { Taller } from '../../motor/elementos/taller';

/** Segundo piso: el robot tutor, su red y una conversación. */
export function ponerIA(taller: Taller) {
  const { raiz, poner, agrupar, animar, pinguino } = taller;

  const robot = agrupar(1.2, 0, -1.8);
  robot.scale.setScalar(0.92);
  robot.add(crearRobot({ antena: false }));
  animar((t) => {
    robot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.09;
    robot.rotation.y = Math.sin(t * 0.7) * 0.5;
  });
  const nodos = [
    [-3.6, 0.9],
    [-2.7, 1.6],
    [-2.7, 0.5],
    [-1.7, 1.15],
  ].map(([x, y]) => poner(bola, con('calido'), x, y, -2.6));
  nodos.forEach((pieza) => pieza.scale.setScalar(0.2));
  for (const [i0, i1] of [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
  ]) {
    const a = nodos[i0].position;
    const b = nodos[i1].position;
    const pieza = malla(caja(0.06, a.distanceTo(b), 0.06), liso('hielo', 2));
    pieza.position.copy(a).add(b).multiplyScalar(0.5);
    pieza.quaternion.setFromUnitVectors(
      new Vector3(0, 1, 0),
      b.clone().sub(a).normalize(),
    );
    raiz.add(pieza);
  }
  animar((t) =>
    nodos.forEach((pieza, i) =>
      pieza.scale.setScalar(
        0.2 + 0.07 * Math.max(0, Math.sin(t * 3 - i * 1.1)),
      ),
    ),
  );
  poner(caja(0.9, 0.1, 0.6), liso('blanco', 3), 2.75, 0.5, -1.4);
  poner(caja(0.7, 0.45, 0.45), con('roca'), 2.75, 0.23, -1.4);
  pinguino(3.9, 0, -1.3, 0.68, 'quieto', -1.2);
  const globo = (
    x: number,
    y: number,
    color: ShaderMaterial,
    lado: number,
    desfase: number,
  ) => {
    const pieza = agrupar(x, y, -1.9);
    pieza.add(
      malla(caja(1.05, 0.5, 0.1), color),
      malla(caja(0.2, 0.2, 0.1), color, [lado * 0.3, -0.3, 0]),
    );
    const puntos = [0, 1, 2].map((i) => {
      const c = malla(caja(0.13, 0.13, 0.08), liso('negro', 1), [
        -0.26 + i * 0.26,
        0,
        0.07,
      ]);
      pieza.add(c);
      return c;
    });
    animar((t) => {
      const u = (t + desfase) % 5;
      pieza.visible = u < 2.6;
      pieza.scale.setScalar(limitar(u * 6, 0.2) * limitar((2.6 - u) * 8, 0.2));
      puntos.forEach(
        (c, i) =>
          (c.position.y = Math.max(0, Math.sin(t * 6 - i * 0.9)) * 0.08),
      );
    });
  };
  globo(1.95, 2.02, con('blanco'), -1, 0);
  globo(3.75, 1.62, con('hielo'), 1, 2.5);
  poner(caja(1.25, 2, 0.55), con('roca'), -4.85, 1, -2.75);
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 5; i++)
      poner(
        caja(0.14, 0.34 + 0.1 * ((i * 3 + r) % 3), 0.3),
        con(
          (['naranja', 'blanco', 'hielo', 'calido'] as const)[(i + r * 2) % 4],
        ),
        -5.25 + i * 0.2,
        0.36 + r * 0.62,
        -2.42,
      );
  poner(caja(0.7, 0.5, 0.5), con('negro'), 4.95, 0.25, -2.4);
  poner(caja(0.5, 0.3, 0.06), liso('aurora', 3), 4.95, 0.3, -2.12);
}
