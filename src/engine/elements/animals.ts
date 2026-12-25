import { ConeGeometry, Group, Mesh, TorusGeometry } from 'three';
import { ball, mesh, triangles, type Trio } from '../core/shapes';
import { lit, flat } from '../core/materials';
import { lerp } from '../core/math';
import type { Actor, World } from '../core/world';

const STRAIGHT: Trio = [0, 0, 0];

/** Foca echada que levanta la cabeza y mueve la cola. */
export class Seal implements Actor {
  private readonly group = new Group();
  private readonly head = new Group();
  private readonly tail: Mesh;
  private readonly phase: number;

  constructor(world: World, x: number, z: number, scale = 1, turn = 0.6) {
    const { group, head } = this;
    group.position.set(x, world.terrain.ground(x, z), z);
    group.rotation.y = turn;
    group.scale.setScalar(scale);
    world.add(group);
    this.phase = world.random() * 9;

    const rock = lit('rock');
    this.tail = mesh(ball, rock, [0, 0.24, -1.05], STRAIGHT, [0.22, 0.16, 0.4]);
    group.add(
      mesh(ball, rock, [0, 0.36, -0.1], STRAIGHT, [0.46, 0.38, 1.05]),
      this.tail,
      head,
    );
    head.position.set(0, 0.55, 0.72);
    head.add(
      mesh(ball, rock, [0, 0.12, 0.1], STRAIGHT, [0.31, 0.3, 0.36]),
      mesh(
        ball,
        flat('rock', 4),
        [0, 0.05, 0.38],
        STRAIGHT,
        [0.17, 0.12, 0.12],
      ),
      mesh(
        ball,
        flat('black', 0),
        [0, 0.1, 0.49],
        STRAIGHT,
        [0.06, 0.05, 0.04],
      ),
    );
    for (const s of [-1, 1]) {
      group.add(
        mesh(
          ball,
          rock,
          [s * 0.16, 0.18, -1.42],
          [0, s * 0.5, 0],
          [0.12, 0.06, 0.26],
        ),
        mesh(
          ball,
          rock,
          [s * 0.46, 0.12, 0.3],
          [0, s * 0.9, 0],
          [0.12, 0.06, 0.32],
        ),
      );
      head.add(
        mesh(
          ball,
          flat('black', 0),
          [s * 0.15, 0.2, 0.36],
          STRAIGHT,
          [0.05, 0.06, 0.04],
        ),
      );
    }
  }

  update(_dt: number, t: number) {
    const T = t + this.phase;
    const s = T % 11;
    this.head.rotation.set(
      s < 4 ? -0.45 * Math.sin((s / 4) * Math.PI) : 0.1,
      s > 5 && s < 8 ? 0.6 : Math.sin(T * 0.5) * 0.2,
      0,
    );
    this.tail.rotation.x = s > 8.4 && s < 10 ? Math.sin(T * 9) * 0.25 : 0;
    this.group.scale.y = this.group.scale.x * (1 + Math.sin(T * 1.8) * 0.025);
  }
}

interface Route {
  from: readonly [number, number];
  until: readonly [number, number];
  height: number;
  /** Segundos que tarda en cruzar. */
  duration: number;
}

/** Bandada que cruza la escena una y otra vez. */
export class Birds implements Actor {
  private readonly birds: { group: Group; leftSide: Mesh; rightSide: Mesh }[];

  constructor(
    world: World,
    amount: number,
    private readonly route: Route,
  ) {
    const white = lit('white');
    this.birds = Array.from({ length: amount }, () => {
      const group = new Group();
      const leftSide = mesh(
        triangles([0, 0, 0.16], [0, 0, -0.16], [-0.95, 0.05, -0.12]),
        white,
      );
      const rightSide = mesh(
        triangles([0, 0, 0.16], [0.95, 0.05, -0.12], [0, 0, -0.16]),
        white,
      );
      const body = mesh(ball, white, STRAIGHT, STRAIGHT, [0.09, 0.08, 0.3]);
      group.add(leftSide, rightSide, body);
      world.add(group);
      return { group, leftSide, rightSide };
    });
  }

  update(_dt: number, t: number) {
    const { from, until, height, duration } = this.route;
    const [x0, z0] = from;
    const [x1, z1] = until;
    this.birds.forEach(({ group, leftSide, rightSide }, i) => {
      const q = ((t + i * 1.1 + (i % 2) * 0.4) / duration) % 1;
      const flapping = Math.sin(t * 9 + i * 2) * 0.6;
      group.position.set(
        lerp(x0, x1, q),
        height + Math.sin(t * 0.8 + i) * 0.5 + (i % 3) * 0.4,
        lerp(z0, z1, q) + ((i % 3) - 1) * 1.3 + Math.sin(t * 0.4 + i) * 0.6,
      );
      group.rotation.y = Math.atan2(x1 - x0, z1 - z0);
      leftSide.rotation.z = -flapping - 0.1;
      rightSide.rotation.z = flapping + 0.1;
    });
  }
}

/** Ballena que asoma el lomo cada cierto tiempo. */
export class Whale implements Actor {
  private readonly group = new Group();

  constructor(
    private readonly world: World,
    private readonly x: number,
    private readonly z: number,
    address: 1 | -1 = 1,
    /** Segundos entre una salida y otra. */
    private readonly pause = 17,
  ) {
    this.group.add(
      mesh(new TorusGeometry(1.35, 0.34, 6, 16, 1.9), lit('black')),
      mesh(
        new ConeGeometry(0.2, 0.5, 4),
        lit('black'),
        [-0.55, 1.62, 0],
        [0, 0, 0.7],
      ),
    );
    this.group.position.set(x, -0.95, z);
    this.group.rotation.y = address > 0 ? 0.2 : Math.PI - 0.2;
    world.add(this.group);
  }

  update(dt: number, t: number) {
    const { world, x, z } = this;
    const q = (t + 5) % this.pause;
    this.group.visible = q < 4.2;
    this.group.rotation.z = 1.5 - q * 0.95;
    if (q > 1 && q < 3.4 && world.random() < dt * 2) {
      world.rippleAt(x + (world.random() - 0.5) * 2, z);
    }
    if (q > 1.6 && q < 1.6 + dt) world.splashAt(x, 0.7, z, 9, 1.3);
  }
}
