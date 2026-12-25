import type { Mesh } from 'three';
import { box, mesh, withoutShadow } from '../core/shapes';
import { flat } from '../core/materials';
import { lerp } from '../core/math';
import type { Actor, World } from '../core/world';

const lap = (x: number, len: number) => ((x % len) + len) % len;

interface Flake {
  mesh: Mesh;
  x: number;
  y: number;
  z: number;
  speed: number;
}

/** Ráfagas de nieve que cruzan la lámina de lado, más fuertes por momentos. */
export class Blizzard implements Actor {
  private readonly flakes: Flake[];
  private travelled = 0;

  constructor(
    world: World,
    amount: number,
    /** [x0, z0, x1, z1] */
    private readonly zone: readonly [number, number, number, number],
  ) {
    const { random } = world;
    const [x0, z0, x1, z1] = zone;
    const shape = box(1, 1, 1);
    this.flakes = Array.from({ length: amount }, (_, i) => {
      const f = random();
      const m = withoutShadow(mesh(shape, flat('ice', i % 4 ? 1 : 3)));
      m.scale.set(0.5 + f * 1.7, 0.05 + f * 0.05, 0.07);
      m.rotation.z = -0.2;
      world.add(m);
      return {
        mesh: m,
        x: lerp(x0, x1, random()),
        z: lerp(z0, z1, random()),
        y: random() * 9,
        speed: 0.7 + f * 0.9,
      };
    });
  }

  update(dt: number, t: number) {
    const [x0, , x1] = this.zone;
    const strength = 1 + 0.45 * Math.sin(t * 0.5) + 0.2 * Math.sin(t * 1.3);
    this.travelled += dt * 13 * strength;
    for (const { mesh: m, x, y, z, speed } of this.flakes) {
      const q = lap(x - x0 + this.travelled * speed, x1 - x0);
      const falls = lap(y - this.travelled * speed * 0.2, 9);
      m.position.set(x0 + q, falls + 0.3, z + q * 0.16);
    }
  }
}

/** Viento parejo para la orilla de una ficha. */
export class Wind implements Actor {
  private readonly flakes: Flake[];

  constructor(world: World, amount: number) {
    const { random } = world;
    const shape = box(1, 1, 1);
    this.flakes = Array.from({ length: amount }, (_, i) => {
      const f = random();
      const m = withoutShadow(mesh(shape, flat('ice', i % 4 ? 1 : 3)));
      m.scale.set(0.5 + f * 1.5, 0.05 + f * 0.04, 0.07);
      world.add(m);
      return {
        mesh: m,
        x: random() * 60,
        z: -24 + random() * 30,
        y: 1.26 + random() * 8,
        speed: 0.7 + f * 0.8,
      };
    });
  }

  update(_dt: number, t: number) {
    for (const { mesh: m, x, y, z, speed } of this.flakes) {
      m.position.set(
        ((x + t * 11 * speed) % 60) - 30,
        lap(y - 1.26 - t * 2 * speed, 8) + 1.56,
        z,
      );
    }
  }
}
