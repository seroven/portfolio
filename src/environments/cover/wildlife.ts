import { Group, SphereGeometry } from 'three';
import { createPenguin, strikePose } from '../../engine/elements/penguin';
import type { Workshop } from '../../engine/elements/workshop';
import {
  ball,
  box,
  cylinder,
  mesh,
  withoutShadow,
  triangles,
} from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { lerp } from '../../engine/core/math';
import { pointer } from '../../engine/core/pointer';
import type { MaterialName } from '../../engine/core/palettes';
import type { Journey } from '../journey';

function createFish(color: MaterialName) {
  const fish = new Group();
  fish.add(
    mesh(ball, lit(color), [0, 0, 0], [0, 0, 0], [0.34, 0.17, 0.1]),
    mesh(
      triangles([-0.28, 0, 0], [-0.62, 0.2, 0], [-0.62, -0.2, 0]),
      lit(color),
    ),
  );
  return fish;
}

const createBubble = (tone: number) =>
  withoutShadow(mesh(box(1, 1, 1), flat('sea', tone)));

/** Bajo el iceberg: la bandada que guía hacia los proyectos. */
export function putFlock(
  { root, random, animate }: Workshop,
  travelled: Journey,
) {
  const flock = new Group();
  root.add(flock);

  const penguins = Array.from({ length: 7 }, (_, i) => {
    const p = createPenguin({ beanie: i === 0 });
    p.group.scale.setScalar(i ? 0.72 + random() * 0.2 : 1);
    flock.add(p.group);
    return p;
  });
  const bubbles = Array.from({ length: 26 }, (_, i) => {
    const piece = createBubble(i % 3 ? 4 : 3);
    flock.add(piece);
    const writer = Math.floor(random() * 7);
    return { piece, writer, phase: random(), side: 0.09 + random() * 0.13 };
  });
  const school = Array.from({ length: 16 }, (_, i) => {
    const piece = createFish(i % 4 ? 'ice' : 'orange');
    flock.add(piece);
    return { piece, x: random() * 4, y: random() * 2.4, phase: random() * 6 };
  });

  animate((t) => {
    flock.visible = travelled.step > 4.4;
    if (!flock.visible) return;

    penguins.forEach((p, i) => {
      const row = Math.ceil(i / 2);
      const side = i % 2 ? -1 : 1;
      const q = (t * 0.055 + 0.1) % 1;
      p.group.position.set(
        lerp(-19, 21, q) - row * 1.7,
        -27.2 -
          Math.sin(q * Math.PI) * 2.2 +
          side * row * 0.85 +
          Math.sin(t * 1.3 + i) * 0.2,
        -1.5 + row * 0.2,
      );
      p.group.rotation.set(0, 1.57, -Math.cos(q * Math.PI) * 0.22);
      strikePose(p, t + i * 0.4, 'swim');
    });
    bubbles.forEach(({ piece, writer, phase, side }, i) => {
      const q = (t * 0.32 + phase) % 1;
      const { x, y } = penguins[writer].group.position;
      piece.position.set(
        x - 1 - q * 3.4 + Math.sin(t * 3 + i) * 0.12,
        y + 0.2 + q * q * 3.4,
        -1,
      );
      piece.scale.setScalar(side * (0.5 + q));
    });
    for (const { piece, x, y, phase } of school) {
      const q = (t * 0.03 + 0.55) % 1;
      piece.position.set(
        lerp(22, -24, q) + x * 1.3 - 2,
        -20.4 + y + Math.sin(t * 0.8 + phase) * 0.3,
        -3,
      );
      piece.scale.set(-1, 1, 1);
      piece.rotation.y = Math.sin(t * 9 + phase) * 0.3;
    }
  });
}

/** Un globo que deriva a lo lejos. */
export function putBalloon({ root, animate }: Workshop) {
  const balloon = new Group();
  const wedge = (Math.PI * 2) / 7;
  for (let i = 0; i < 7; i++) {
    balloon.add(
      mesh(
        new SphereGeometry(1.25, 4, 12, i * wedge, wedge),
        lit(i % 2 ? 'white' : 'orange'),
        [0, 0, 0],
        [0, 0, 0],
        [1, 1.12, 1],
      ),
    );
  }
  balloon.add(
    mesh(cylinder(0.62, 0.62, 0.26, 10), lit('orange'), [0, -1.28, 0]),
    mesh(box(0.46, 0.36, 0.46), lit('black'), [0, -2.05, 0]),
    mesh(box(0.05, 0.5, 0.05), flat('black', 1), [-0.2, -1.7, 0.2]),
    mesh(box(0.05, 0.5, 0.05), flat('black', 1), [0.2, -1.7, 0.2]),
  );
  root.add(balloon);
  animate((t) =>
    balloon.position.set(
      -17.5 + Math.sin(t * 0.11) * 1.6 - pointer.x * 0.6,
      10.4 + Math.sin(t * 0.4) * 0.35,
      -9,
    ),
  );
}

/** Burbujas, peces y un buceador alrededor del iceberg. */
export function putSeaLife({ root, random, animate }: Workshop) {
  const bubbles = Array.from({ length: 14 }, (_, i) => {
    const piece = createBubble(i % 3 ? 3 : 4);
    root.add(piece);
    const x = (random() - 0.5) * 46;
    const progress = random();
    const side = 0.06 + random() * 0.1;
    return { piece, x, progress, side, phase: random() * 6 };
  });
  const fishes = Array.from({ length: 6 }, (_, i) => {
    const piece = createFish(i % 3 ? 'ice' : 'orange');
    root.add(piece);
    return { piece, returns: i >= 4, y: random() * 0.8 };
  });
  const diver = createPenguin();
  diver.group.scale.setScalar(0.8);
  root.add(diver.group);

  animate((t) => {
    for (const { piece, x, progress, side, phase } of bubbles) {
      const q = (t * 0.05 + progress) % 1;
      piece.position.set(x + Math.sin(t + phase) * 0.3, -19 + q * 18.4, 1);
      piece.scale.setScalar(side * 1.6);
    }
    fishes.forEach(({ piece, returns, y }, i) => {
      const q = returns ? (t * 0.028 + 0.45) % 1 : (t * 0.035) % 1;
      const d = returns ? -1 : 1;
      piece.position.set(
        d * lerp(-34, 24, q) - (i % 3) * 1.1 * d,
        (returns ? -12.6 : -11.4) +
          Math.sin(t * 0.7 + i) * 0.35 +
          ((i % 3) - 1) * 0.8 +
          y,
        -4.6,
      );
      piece.scale.set(d, 1, 1);
      piece.rotation.y = Math.sin(t * 9 + i) * 0.3;
    });

    const q = (t * 0.045 + 0.35) % 1;
    const u = q / 0.62;
    const { group } = diver;
    group.visible = q < 0.62;
    group.position.set(
      lerp(-26, -10.5, u),
      -0.6 - Math.sin(u * Math.PI) * 5.5,
      -2.5,
    );
    group.rotation.set(0, 1.57, -Math.cos(u * Math.PI) * 0.7);
    strikePose(diver, t, 'swim');
  });
}
