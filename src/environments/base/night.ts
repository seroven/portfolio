import { Group } from 'three';
import { Seal } from '../../engine/elements/animals';
import { Walker, spreadWalkers } from '../../engine/elements/walker';
import { box, mesh, triangles, type Trio } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { noise, ease } from '../../engine/core/math';
import type { BaseEnvironment } from '../types';
import { coast, openShore } from './common';

/** Carpa de campamento con la puerta encendida. */
function createTent() {
  // Esquinas del suelo y cumbrera, delante (1) y detrás (2).
  const left1: Trio = [-1, 0, 1];
  const right1: Trio = [1, 0, 1];
  const height1: Trio = [0, 1.55, 0.95];
  const left2: Trio = [-1, 0, -1];
  const right2: Trio = [1, 0, -1];
  const height2: Trio = [0, 1.55, -0.95];
  // La puerta.
  const p1: Trio = [-0.36, 0, 1.01];
  const p2: Trio = [0.36, 0, 1.01];
  const p3: Trio = [0, 1, 0.99];

  const tent = new Group();
  const front = [
    left1,
    p1,
    height1,
    p1,
    p3,
    height1,
    p3,
    p2,
    height1,
    p2,
    right1,
    height1,
  ];
  const sides = [
    ...[left1, height1, height2, left1, height2, left2],
    ...[right1, right2, height2, right1, height2, height1],
  ];
  tent.add(
    mesh(triangles(...front, ...sides, left2, height2, right2), lit('orange')),
    mesh(triangles(p1, p2, p3), flat('warm', 3)),
    mesh(box(0.1, 0.08, 2.1), lit('white'), [0, 1.56, 0]),
  );
  return tent;
}

/** Noche con aurora y un campamento donde todos duermen. */
export const night: BaseEnvironment = {
  backdrop: 'sea',
  panel: () =>
    coast({
      palette: 'night',
      lamps: [[15.2, 5.6]],
      edge: (x) => 0.6 - ease(-4, -20, x) * 4 + noise(x * 0.4, 5) * 1.8,
      islands: [
        [18, -18, 4, 6, 4],
        [11, -27, 3, 4.6, 3],
        [-27, -14, 3.4, 5, 3.4],
      ],
      populate(world) {
        spreadWalkers(world, 4, [-16, 2.6, 8, 8]);
        const tent = createTent();
        tent.position.set(15, world.terrain.ground(14, 4), 4);
        tent.rotation.y = -0.5;
        tent.scale.setScalar(1.15);
        world.add(tent);
        const around = [
          [13.6, 6.4, 0.6],
          [14.5, 6.9, 0.2],
          [16.4, 6.7, -0.5],
        ];
        around.forEach(([x, z, turn], i) => {
          const o = { scale: 0.62 + i * 0.05, turn, asleep: i < 2 };
          world.actors.push(new Walker(world, x, z, o));
        });
        world.actors.push(new Seal(world, 17.6, -17.4, 1.1, 0.4));
      },
    }),
  shore: (phone) => openShore(phone, { palette: 'night' }),
};
