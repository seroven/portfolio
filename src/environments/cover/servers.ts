import { box, cylinder, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { lerp, scramble } from '../../engine/core/math';
import type { Workshop } from '../../engine/elements/workshop';

/** Primer piso: engranajes, consola y servidores. */
export function putServers(workshop: Workshop) {
  const { put, group, animate, penguin } = workshop;

  const gear = (x: number, y: number, radio: number, direction: number) => {
    const piece = group(x, y, -2.8);
    piece.add(
      mesh(
        cylinder(radio * 0.8, 0.2),
        lit('orange'),
        [0, 0, 0],
        [Math.PI / 2, 0, 0],
      ),
      mesh(
        cylinder(radio * 0.3, 0.26),
        flat('black', 0),
        [0, 0, 0.02],
        [Math.PI / 2, 0, 0],
      ),
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      piece.add(
        mesh(
          box(radio * 0.34, radio * 0.34, 0.2),
          lit('orange'),
          [Math.cos(a) * radio * 0.86, Math.sin(a) * radio * 0.86, 0],
          [0, 0, a],
        ),
      );
    }
    animate((t) => (piece.rotation.z = (t * direction) / radio));
  };
  gear(0.2, 1.15, 0.8, 0.7);
  gear(1.62, 0.85, 0.55, -0.7);
  gear(2.5, 1.4, 0.42, 0.7);
  put(box(2, 0.75, 0.7), lit('rock'), -2.6, 0.38, -2.1);
  put(box(1.8, 0.08, 0.6), flat('ice', 3), -2.6, 0.79, -2.05, [0.25, 0, 0]);
  const lights = [0, 1, 2, 3].map((i) =>
    put(box(0.2, 0.12, 0.1), flat('orange', 3), -3.2 + i * 0.4, 0.5, -1.72),
  );
  animate((t) =>
    lights.forEach(
      (piece, i) => (piece.visible = Math.floor(t * 3 + i * 1.7) % 3 > 0),
    ),
  );
  penguin(-2.6, 0, -1.15, 0.82, 'work', 2.9);
  penguin(3.4, 0, -1.1, 0.78, 'walk', 0, { route: [-0.8, 4.9] });
  for (const [x, h] of [
    [-5.45, 2],
    [-4.45, 1.6],
    [4.3, 1.75],
    [5.25, 2.05],
  ]) {
    put(box(0.86, h, 0.8), lit('black'), x, h / 2, -2.55);
    for (let i = 0; i < Math.floor(h / 0.36); i++) {
      put(box(0.7, 0.05, 0.05), flat('black', 4), x, 0.28 + i * 0.36, -2.12);
      for (let j = 0; j < 3; j++) {
        const piece = put(
          box(0.09, 0.09, 0.05),
          flat(j === 1 ? 'orange' : 'warm', j === 1 ? 3 : 4),
          x - 0.24 + j * 0.17,
          0.42 + i * 0.36,
          -2.12,
        );
        const z = i * 7 + j * 3 + x;
        animate(
          (t) => (piece.visible = scramble(Math.floor(t * 3 + z), z) > 0.4),
        );
      }
    }
  }
  put(box(9, 0.13, 0.13), lit('rock'), -0.1, 2.02, -3);
  const parcel = put(box(0.26, 0.26, 0.2), flat('warm', 4), 0, 2.02, -2.9);
  animate((t) => (parcel.position.x = lerp(-4.4, 4.2, (t * 0.22) % 1)));
}
