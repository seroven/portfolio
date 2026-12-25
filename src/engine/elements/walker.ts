import { STEP, flat } from '../core/materials';
import { approach, clamp, lerp } from '../core/math';
import type { Actor, World } from '../core/world';
import { applyPose, createPenguin, type Penguin } from './penguin';

/** Zona de paseo: [x0, z0, x1, z1]. */
export type Zone = readonly [number, number, number, number];

interface Options {
  scale?: number;
  /** Sin zona se queda en su sitio. */
  zone?: Zone;
  /** También puede elegir puntos en el agua. */
  nothing?: boolean;
  turn?: number;
  asleep?: boolean;
  beanie?: boolean;
}

interface Leap {
  progress: number;
  duration: number;
  from: number;
  until: number;
  height: number;
  vx: number;
  vz: number;
}

type Mode = 'still' | 'walk' | 'slide' | 'swim' | 'jump';

/** Pingüino que pasea sin rumbo: camina, se desliza, nada y descansa. */
export class Walker implements Actor {
  private readonly p: Penguin;
  private readonly scale: number;
  private readonly phase: number;
  private y: number;
  private turn: number;
  private wait: number;
  private speed = 0;
  private joy = 0;
  private goal: [number, number] | null = null;
  private leap: Leap | null = null;
  private slides = false;

  constructor(
    private readonly world: World,
    public x: number,
    public z: number,
    private readonly o: Options = {},
  ) {
    const { random, terrain } = world;
    this.scale = o.scale ?? 0.8;
    const turn = random() * 6;
    this.turn = o.turn ?? turn;
    this.wait = random() * 5;
    this.phase = random() * 9;
    this.p = createPenguin({ beanie: o.beanie });
    this.p.group.scale.setScalar(this.scale);
    world.add(this.p.group);
    this.y = terrain.ground(x, z);
  }

  /** Si tocan cerca, se detiene y salta de gusto un momento. */
  tap(x: number, z: number) {
    if (Math.hypot(this.x - x, this.z - z - 1.6) >= 3) return;
    this.joy = 1.6;
    this.goal = null;
  }

  private get swimHeight() {
    return -0.36 * this.scale;
  }

  private chooseGoal([x0, z0, x1, z1]: Zone) {
    const { random, terrain } = this.world;
    for (let i = 0; i < 14; i++) {
      const x = x0 + random() * (x1 - x0);
      const z = z0 + random() * (z1 - z0);
      if (terrain.level(x, z) || (this.o.nothing && random() < 0.4)) {
        this.goal = [x, z];
        const far = Math.hypot(x - this.x, z - this.z) > 4;
        this.slides = far && random() < 0.6;
        return;
      }
    }
  }

  private splash(droplets: number) {
    this.world.rippleAt(this.x, this.z);
    this.world.splashAt(this.x, 0, this.z, droplets, 0.9, flat('sea', 4));
  }

  update(dt: number, t: number) {
    this.joy = Math.max(0, this.joy - dt);
    const level = this.world.terrain.level(this.x, this.z);
    let mode: Mode = level ? 'still' : 'swim';
    if (this.leap) {
      this.jump(this.leap, dt);
      mode = 'jump';
    } else if (!this.goal) {
      this.y = level ? level * STEP : this.swimHeight;
      if ((this.wait -= dt) < 0 && this.o.zone) {
        this.chooseGoal(this.o.zone);
        this.wait = 3 + this.world.random() * 8;
      }
    } else {
      mode = this.advance(this.goal, level, dt);
    }
    this.move(mode, t + this.phase);
  }

  private jump(s: Leap, dt: number) {
    s.progress += dt / s.duration;
    const q = clamp(s.progress);
    this.y = lerp(s.from, s.until, q) + Math.sin(q * Math.PI) * s.height;
    this.x += s.vx * dt;
    this.z += s.vz * dt;
    if (q < 1) return;
    this.leap = null;
    this.y = s.until;
    if (!this.world.terrain.level(this.x, this.z)) this.splash(6);
  }

  private advance([mx, mz]: [number, number], level: number, dt: number): Mode {
    const { world } = this;
    const dx = mx - this.x;
    const dz = mz - this.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.2) {
      this.goal = null;
      if (!level) this.wait = 0.1;
      return level ? 'still' : 'swim';
    }

    const mode = !level ? 'swim' : this.slides && d > 0.9 ? 'slide' : 'walk';
    const cap = { slide: 4.2, swim: 2, walk: 1.15 }[mode];
    this.speed = lerp(this.speed, cap, approach(dt, 4));
    const isMissing = Math.atan2(dx, dz) - this.turn;
    this.turn +=
      Math.atan2(Math.sin(isMissing), Math.cos(isMissing)) * approach(dt, 6);

    const ux = dx / d;
    const uz = dz / d;
    const next = world.terrain.level(this.x + ux * 0.3, this.z + uz * 0.3);
    const drop = next - level;
    if (drop > (level ? 1 : 4)) {
      this.goal = null; // Muy alto para subir.
    } else if (drop) {
      const duration = 0.32 + Math.abs(drop) * 0.06;
      const v = 0.6 / duration;
      this.leap = {
        progress: 0,
        duration,
        from: this.y,
        until: next ? next * STEP : this.swimHeight,
        height: 0.4 + Math.max(0, drop) * 0.12,
        vx: ux * v,
        vz: uz * v,
      };
      if (!level) this.splash(5);
    } else {
      this.x += ux * this.speed * dt;
      this.z += uz * this.speed * dt;
      this.y = level ? level * STEP : this.swimHeight;
      if (mode === 'swim' && world.random() < dt * 1.6) {
        world.rippleAt(this.x, this.z);
      }
      if (mode === 'slide' && world.random() < dt * 7) {
        world.splashAt(this.x, this.y, this.z, 1, 0.7);
      }
    }
    return mode;
  }

  private move(mode: Mode, T: number) {
    const { group } = this.p;
    group.position.set(this.x, this.y, this.z);
    group.rotation.y = this.turn;
    const base = { tiltBy: -0.1, nod: -0.15 };

    switch (mode) {
      case 'slide':
      case 'swim': {
        const nothing = mode === 'swim';
        group.position.y += (nothing ? 0.16 : 0.4) * this.scale;
        return applyPose(this.p, {
          tiltBy: 1.42,
          lean: Math.sin(T * 7) * 0.08,
          nod: -1.05,
          wings: nothing ? 0.7 : 1.1,
          flapping: nothing ? Math.sin(T * 9) * 0.35 : 0,
        });
      }
      case 'jump':
        return applyPose(this.p, {
          ...base,
          tiltBy: 0.2,
          wings: 1.4,
          flapping: Math.sin(T * 30) * 0.3,
        });
      case 'walk': {
        const lean = Math.sin(T * 10) * 0.17;
        return applyPose(this.p, {
          ...base,
          lean,
          look: -lean * 0.6,
          wings: 0.45,
          step: T * 10,
        });
      }
    }

    if (this.joy > 0) {
      group.position.y += Math.abs(Math.sin(T * 8)) * 0.35 * this.scale;
      return applyPose(this.p, {
        ...base,
        nod: -0.4,
        wings: 1.3,
        flapping: Math.sin(T * 16) * 0.4,
      });
    }
    if (this.o.asleep) {
      return applyPose(this.p, {
        tiltBy: 0.05 + Math.sin(T * 1.4) * 0.03,
        nod: 0.5,
      });
    }
    // Mira a un lado y al otro, se sacude y estira las alas.
    const s = T % 9;
    const shakes = s > 6 && s < 6.8;
    const stretches = s > 7.6 && s < 8.4;
    applyPose(this.p, {
      ...base,
      lean: shakes ? Math.sin(T * 42) * 0.12 : 0,
      look: s < 2 ? 0.7 : s < 4 ? -0.6 : 0,
      wings: stretches ? 1.6 + Math.sin(T * 14) * 0.4 : shakes ? 0.7 : 0.2,
    });
  }
}

/** Reparte paseantes por una zona, siempre sobre hielo firme. */
export function spreadWalkers(world: World, amount: number, zone: Zone) {
  const { random, terrain } = world;
  for (let i = 0; i < amount; i++) {
    let x: number;
    let z: number;
    let attempts = 0;
    do {
      x = lerp(zone[0], zone[2], (i + 0.2 + random() * 0.6) / amount);
      z = lerp(zone[1], zone[3], random());
    } while (terrain.level(x, z) < 2 && attempts++ < 20);
    const scale = 0.68 + random() * 0.14;
    world.actors.push(new Walker(world, x, z, { scale, zone }));
  }
}
