import { Mesh, PlaneGeometry, SphereGeometry, TorusGeometry } from 'three';
import { box, mesh, withoutShadow } from '../../engine/core/shapes';
import { lit, createMaterial, flat } from '../../engine/core/materials';
import { scramble, noise } from '../../engine/core/math';
import type { Workshop } from '../../engine/elements/workshop';

/** Al fondo: la sala de radio, desde donde se escribe. */
export function putRadioRoom(workshop: Workshop) {
  const { root, put, group, animate, penguin } = workshop;

  const left = -4.4;
  const right = 8.4;
  const height = 4.7;
  const center = (left + right) / 2;
  root.add(
    withoutShadow(
      mesh(
        new PlaneGeometry(right - left, height),
        createMaterial('room', 5, 1),
        [center, height / 2, -3.2],
      ),
    ),
  );
  for (let i = 0; i < 5; i++) {
    put(
      box(1.1 + noise(i, 1) * 0.8, 1, 3.6),
      lit('ice'),
      left - 0.6,
      0.5 + i,
      -1.5,
    );
    put(
      box(1.1 + noise(i, 4) * 0.8, 1, 3.6),
      lit('ice'),
      right + 0.6,
      0.5 + i,
      -1.5,
    );
  }
  put(box(right - left + 3, 0.7, 3.8), lit('ice'), center, -0.35, -1.4);
  put(
    box(-left - 0.95 + 1.2, 0.8, 3.7),
    lit('ice'),
    (left - 1.2 - 0.95) / 2,
    height + 0.35,
    -1.5,
  );
  put(
    box(right + 1.2 - 0.95, 0.8, 3.7),
    lit('ice'),
    (right + 1.2 + 0.95) / 2,
    height + 0.35,
    -1.5,
  );
  put(box(3.4, 0.16, 1.2), lit('white'), 4.9, 1.1, -1.9);
  for (const x of [-1.5, 1.5])
    put(box(0.16, 1.1, 1), lit('ice'), 4.9 + x, 0.55, -1.9);
  put(box(1.9, 1.2, 0.8), lit('black'), 4.6, 1.8, -2.2);
  const lights = [0, 1, 2, 3].map((i) =>
    put(
      box(0.2, 0.2, 0.08),
      flat(i % 2 ? 'orange' : 'warm', i % 2 ? 3 : 4),
      3.95 + i * 0.36,
      2.05,
      -1.77,
    ),
  );
  animate((t) =>
    lights.forEach(
      (piece, i) => (piece.visible = scramble(Math.floor(t * 4) + i, 3) > 0.35),
    ),
  );
  put(box(1.3, 0.1, 0.08), flat('ice', 4), 4.6, 1.55, -1.77);
  put(box(0.1, 1.7, 0.1), lit('black'), 5.9, 2, -2.2);
  const dish = new Mesh(
    new SphereGeometry(0.72, 12, 6, 0, 6.3, 0, 1.1),
    lit('white'),
  );
  dish.position.set(6, 3.1, -2);
  dish.rotation.set(1.1, 0, 1.9);
  root.add(dish);
  const ripples = [0, 1, 2].map(() => {
    const piece = withoutShadow(
      new Mesh(new TorusGeometry(1, 0.07, 4, 14, 1.3), flat('warm', 4)),
    );
    root.add(piece);
    return piece;
  });
  animate((t) =>
    ripples.forEach((piece, i) => {
      const q = (t * 0.5 + i / 3) % 1;
      piece.position.set(5.9, 3.2, -1.6);
      piece.rotation.z = 1.9;
      piece.scale.setScalar(0.5 + q * 1.3);
      piece.visible = q < 0.85;
    }),
  );
  penguin(3.4, 0, -0.9, 0.95, 'work', 1.1);
  penguin(-2.6, 0, -1, 0.85, 'still', 0.9);
  penguin(7.2, 0, -0.8, 0.7, 'still', -0.9);
  const envelope = group(-2.6, 3, -2.8);
  envelope.rotation.z = -0.08;
  envelope.add(
    mesh(box(1.9, 1.25, 0.1), lit('white')),
    mesh(box(0.32, 0.32, 0.08), flat('orange', 2), [0, -0.05, 0.09]),
  );
  for (const x of [-1, 1])
    envelope.add(
      mesh(
        box(1.12, 0.08, 0.05),
        flat('ice', 2),
        [x * 0.47, 0.27, 0.08],
        [0, 0, x * 0.6],
      ),
    );
  animate((t) => (envelope.position.y = 2.9 + Math.sin(t * 1.3) * 0.1));
  for (let i = 0; i < 9; i++) {
    const x = left + 0.8 + i * 1.45;
    if (Math.abs(x) < 1.3) continue;
    const piece = put(
      box(0.2, 0.26, 0.2),
      flat('warm', 4),
      x,
      height - 0.35 - Math.sin((i / 8) * Math.PI * 3) * 0.18,
      -1,
    );
    animate(
      (t) =>
        (piece.material = flat('warm', (Math.floor(t * 1.5) + i) % 3 ? 4 : 3)),
    );
  }
}
