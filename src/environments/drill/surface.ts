import { box, cylinder, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { noise } from '../../engine/core/math';
import type { Workshop } from '../../engine/elements/workshop';
import type { Journey } from '../journey';

/** Arriba: la nieve, la torre de perforación y el equipo. */
export function putSurface(workshop: Workshop, travelled: Journey) {
  const { put, animate, penguin } = workshop;

  for (let i = 0; i < 34; i++) {
    const x = -34 + i * 2;
    put(
      box(2.02, 0.5 + noise(i * 0.8, 3) * 0.5, 6.4 - noise(i, 7) * 1.2),
      lit('snow'),
      x,
      -0.3 + noise(i * 0.8, 3) * 0.2,
      -0.3,
    );
  }
  for (const [x, z] of [
    [-1.7, 0.9],
    [1.7, 0.9],
    [-1.7, -1.7],
    [1.7, -1.7],
  ]) {
    const piece = put(
      box(0.22, 6.6, 0.22),
      lit('orange'),
      x * 0.62,
      3.1,
      z * 0.62 - 0.2,
    );
    piece.rotation.set(z > 0 ? -0.12 : 0.12, 0, x > 0 ? 0.16 : -0.16);
  }
  put(box(3, 0.2, 2.2), lit('black'), 0, 1.5, -0.4);
  put(box(1.6, 0.24, 1.3), lit('black'), 0, 6.3, -0.4);
  const pulley = put(cylinder(0.55, 0.22), lit('white'), 0, 5.6, -0.3, [
    Math.PI / 2,
    0,
    0,
  ]);
  pulley.add(mesh(box(0.9, 0.26, 0.16), lit('orange')));
  animate(() => (pulley.rotation.y = -travelled.step * 9));
  put(box(2.2, 1.2, 1.3), lit('ice'), 5.1, 0.75, -1.1);
  put(box(1.5, 0.5, 0.1), flat('black', 0), 5.1, 0.95, -0.42);
  const light1 = put(box(0.2, 0.2, 0.1), flat('warm', 4), 4.7, 0.95, -0.36);
  const light2 = put(box(0.2, 0.2, 0.1), flat('orange', 3), 5.3, 0.95, -0.36);
  animate((t) => {
    light1.visible = t % 1 < 0.6;
    light2.visible = t % 1.4 < 0.9;
  });
  put(box(0.1, 3.4, 0.1), lit('black'), 7.6, 1.8, -1);
  const flag = put(box(1.3, 0.7, 0.06), lit('orange'), 8.3, 3, -1);
  animate((t) => {
    flag.rotation.y = Math.sin(t * 2.4) * 0.35;
    flag.scale.y = 1 + Math.sin(t * 5) * 0.06;
  });
  penguin(3.3, 0.12, 0.5, 0.85, 'work', -1.2);
  penguin(-4.6, 0.12, 0.9, 0.8, 'carry', 0, {
    route: [-8, -2.6],
    cargo: 'orange',
  });
  penguin(9.4, 0.12, 0.4, 0.72, 'still', -0.5);
}
