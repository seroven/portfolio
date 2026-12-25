import type { Actor, World } from '../core/world';
import { putTicket } from './help';
import { createPenguin, strikePose, type Penguin } from './penguin';

interface Journey {
  from: number;
  until: number;
  /** Por dónde pasa la fila en cada x. */
  z: (x: number) => number;
}

/** Fila de pingüinos con ticket: avanza un poco, espera y vuelve a avanzar. */
export class Row implements Actor {
  private readonly penguins: Penguin[];

  constructor(
    private readonly world: World,
    amount: number,
    private readonly travelled: Journey,
  ) {
    this.penguins = Array.from({ length: amount }, (_, i) => {
      const p = createPenguin({ beanie: i % 4 === 2 });
      p.group.scale.setScalar(0.8);
      putTicket(p, i);
      world.add(p.group);
      return p;
    });
  }

  update(_dt: number, t: number) {
    const { from, until, z: lane } = this.travelled;
    const len = until - from;
    const total = this.penguins.length;
    const progress = t * 0.75 - Math.sin(t * 1.1) * 0.5;
    const walks = Math.cos(t * 1.1) * 0.55 < 0.6;
    this.penguins.forEach((p, i) => {
      const q = (((progress + (i * len) / total) % len) + len) % len;
      const x = from + q;
      const z = lane(x);
      p.group.position.set(x, this.world.terrain.ground(x, z), z);
      p.group.rotation.y = 1.45;
      strikePose(p, t, walks ? 'carry' : 'still', i * 0.7);
      p.body.rotation.x += 0.2;
    });
  }
}
