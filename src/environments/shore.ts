import { Group } from 'three';
import { Workshop } from '../engine/elements/workshop';
import { clamp, bounce } from '../engine/core/math';
import type { Actor, WorldDefinition, World } from '../engine/core/world';
import type { BaseEnvironment, ProjectScene, TrailWorkshop } from './types';

/** Alto del hielo donde se apoyan las escenas: tres escalones. */
export const FLOOR = 1.26;
/** Segundos que tarda la escena en brotar del hielo. */
const SPROUT = 0.5;

class Shore implements Actor {
  private readonly scene = new Group();
  private readonly trail = new Group();
  private readonly workshops: Workshop[];
  private progress = 0;

  constructor(
    private readonly world: World,
    project: ProjectScene,
    private readonly phone: boolean,
  ) {
    this.scene.position.set(0, FLOOR, phone ? -0.9 : -1.3);
    this.trail.position.y = FLOOR;
    world.add(this.scene, this.trail);

    const workshop = new Workshop(this.scene, world.random);
    project.shore(workshop);
    const trailWorkshop = this.createTrailWorkshop();
    project.trail(trailWorkshop);
    this.workshops = [workshop, trailWorkshop];
  }

  private createTrailWorkshop(): TrailWorkshop {
    const { phone, trail, world } = this;
    const workshop = new Workshop(trail, world.random);
    const total = phone ? 3 : 7;
    return Object.assign(workshop, {
      total,
      phone,
      points: Array.from({ length: total }, (_, i) =>
        phone ? -1 + i * 4 : -4 + i * 4.1,
      ),
      z: phone ? 2 : 2.5,
      float(amount: number, create: (i: number) => Group, somersaults = false) {
        for (let i = 0; i < amount; i++) {
          const piece = create(i);
          trail.add(piece);
          workshop.animate((t) => {
            const q = (t * 0.11 + i / amount) % 1;
            piece.position.set(
              world.anchor +
                Math.sin(q * 7 + i * 2) * 1.3 +
                (i % 2 ? 2.6 : -2.2),
              1.6 + q * 4,
              -1,
            );
            piece.rotation.z = Math.sin(q * 9 + i) * 0.4;
            if (somersaults) piece.rotation.x = 0.9 + Math.sin(q * 8) * 0.4;
            piece.scale.setScalar(
              Math.min(1, q * 6, (1 - q) * 4) * 0.62 + 0.001,
            );
          });
        }
      },
    });
  }

  update(dt: number, t: number) {
    for (const workshop of this.workshops) workshop.update(dt, t);
    this.progress = dt ? clamp(this.progress + dt / SPROUT) : 1;
    const q = Math.max(0.001, bounce(this.progress));
    const side = this.phone ? 0.4 : 0.52;
    this.scene.position.x = this.world.anchor;
    this.scene.scale.set(side, side * q, side);
    this.trail.scale.y = q;
  }
}

/** La orilla de una ficha: cualquier proyecto sobre cualquier ambiente. */
export function createShore(
  environment: BaseEnvironment,
  project: ProjectScene,
  phone: boolean,
): WorldDefinition {
  const def = environment.shore(phone);
  return {
    ...def,
    populate(world) {
      world.actors.push(new Shore(world, project, phone));
      def.populate?.(world);
    },
  };
}
