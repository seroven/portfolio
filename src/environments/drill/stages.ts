import { ConeGeometry, Mesh, SphereGeometry } from 'three';
import { box, cylinder, mesh, withoutShadow } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { lerp } from '../../engine/core/math';
import type { Workshop } from '../../engine/elements/workshop';

/** Hielo donde se apoya cada etapa. */
function putGround({ put, random }: Workshop) {
  for (let i = 0; i < 7; i++) {
    const x = 1.7 + i * 0.95 + random() * 0.3;
    put(
      box(1.05, 0.35 + random() * 0.3, 1.8),
      lit('ice'),
      x,
      -0.15,
      -2.3 + random() * 0.3,
    );
  }
}

/** Etapa 1: un edificio con grúa. */
export function putBuildingSite(workshop: Workshop) {
  const { put, group, animate } = workshop;

  for (let i = 0; i < 4; i++) {
    put(box(2.6, 0.16, 1.5), lit('white'), 4.3, i * 0.92, -2.3);
    if (i < 3)
      for (const x of [-1.1, 0, 1.1])
        put(box(0.16, 0.8, 0.9), lit('ice'), 4.3 + x, 0.45 + i * 0.92, -2.4);
  }
  put(box(0.22, 5, 0.22), lit('orange'), 6.5, 2.4, -2.4);
  const crane = group(6.5, 4.9, -2.4);
  crane.add(
    mesh(box(4.4, 0.2, 0.2), lit('orange'), [-1.1, 0, 0]),
    mesh(box(0.6, 0.5, 0.4), lit('black'), [0.9, -0.1, 0]),
    mesh(box(0.06, 1, 0.06), flat('white', 3), [-2.4, -0.55, 0]),
    mesh(box(0.7, 0.3, 0.5), lit('warm'), [-2.4, -1.15, 0]),
  );
  animate((t) => (crane.rotation.y = Math.sin(t * 0.5) * 0.22));
  putGround(workshop);
}

/** Etapa 2: casco, monedas y un teléfono. */
export function putErp(workshop: Workshop) {
  const { put, group, animate } = workshop;

  const helmet = group(3.5, 3.1, -2.2);
  helmet.rotation.set(0.12, 0.5, 0.1);
  helmet.add(
    mesh(new SphereGeometry(1.05, 14, 8, 0, 6.3, 0, 1.57), lit('orange')),
    mesh(cylinder(1.35, 0.14, 1.35, 16), lit('orange')),
    mesh(box(0.26, 0.3, 2), lit('warm'), [0, 0.92, 0]),
  );
  animate((t) => {
    helmet.position.y = 3.1 + Math.sin(t * 0.9) * 0.12;
    helmet.rotation.y = 0.5 + Math.sin(t * 0.4) * 0.3;
  });
  for (const [x, coins] of [
    [2.6, 3],
    [3.7, 5],
    [4.8, 2],
  ])
    for (let i = 0; i < coins; i++)
      put(
        cylinder(0.46, 0.2),
        lit(i % 2 ? 'warm' : 'orange'),
        x,
        0.1 + i * 0.24,
        -2.1,
      );
  const handset = group(6.6, 1.8, -2.4);
  handset.rotation.set(-0.06, -0.25, 0.06);
  handset.add(
    mesh(box(1.7, 3.2, 0.25), lit('black')),
    mesh(box(1.45, 2.8, 0.05), flat('white', 3), [0, 0, 0.13]),
    mesh(box(1.45, 0.5, 0.06), flat('ice', 2), [0, 1.15, 0.14]),
  );
  for (let i = 0; i < 3; i++)
    handset.add(
      mesh(box(1.05, 0.3, 0.06), flat(i === 1 ? 'orange' : 'snow', 2), [
        0,
        0.45 - i * 0.55,
        0.15,
      ]),
    );
  putGround(workshop);
}

/** Etapa 3: tanque de agua y una casa. */
export function putServices(workshop: Workshop) {
  const { root, put, animate } = workshop;

  put(cylinder(1.05, 1.7), lit('white'), 3.4, 2.4, -2.3);
  put(cylinder(0.1, 0.5, 1.15), lit('ice'), 3.4, 3.5, -2.3);
  put(cylinder(1.08, 0.16), lit('orange'), 3.4, 2.3, -2.3);
  for (const x of [-0.75, 0.75])
    put(box(0.18, 1.6, 0.18), lit('black'), 3.4 + x, 0.8, -2.1);
  put(box(0.16, 0.16, 0.9), lit('black'), 3.4, 1.5, -1.6);
  const droplets = [0, 1].map(() => {
    const piece = withoutShadow(mesh(box(0.2, 0.26, 0.2), flat('ice', 4)));
    root.add(piece);
    return piece;
  });
  animate((t) =>
    droplets.forEach((piece, i) => {
      const q = (t * 0.9 + i * 0.5) % 1;
      piece.position.set(3.4, lerp(1.4, 0.1, q * q), -1.2);
    }),
  );
  put(box(2.2, 1.6, 1.6), lit('white'), 6.7, 0.8, -2.3);
  const ceiling = new Mesh(new ConeGeometry(1.95, 1.2, 4), lit('orange'));
  ceiling.rotation.y = 0.785;
  ceiling.position.set(6.7, 2.2, -2.3);
  root.add(ceiling);
  put(box(0.5, 0.9, 0.1), flat('black', 0), 6.4, 0.45, -1.46);
  put(box(0.5, 0.45, 0.1), flat('warm', 4), 7.2, 0.95, -1.46);
  putGround(workshop);
}
