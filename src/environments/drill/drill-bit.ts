import { ConeGeometry, Group, PlaneGeometry } from 'three';
import { createPenguin, strikePose } from '../../engine/elements/penguin';
import type { Actor, World } from '../../engine/core/world';
import { box, cylinder, mesh, withoutShadow } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { clamp, lerp, scramble, ease } from '../../engine/core/math';
import type { Journey } from '../journey';
import { STAGES, RADIO_FLOOR } from './dimensions';

/** Altura de la broca en cada parada. */
const HEIGHTS = [-1.6, ...STAGES, RADIO_FLOOR + 2.7];

/** La broca con su piloto, el pozo que deja y la nieve que salta. */
export class DrillBit implements Actor {
  private readonly bundle = new Group();
  private readonly tip = new Group();
  private readonly pilotLight = createPenguin({ beanie: true });
  private readonly shaft;
  private readonly rope;
  private readonly splinters;
  private elevation: number | null = null;

  constructor(
    private readonly world: World,
    root: Group,
    private readonly travelled: Journey,
  ) {
    const pulls = (
      width: number,
      x: number,
      z: number,
      material = lit('sea'),
    ) => withoutShadow(mesh(new PlaneGeometry(width, 1), material, [x, 0, z]));
    this.shaft = [
      pulls(1.7, 0, -3.3, flat('sea', 0)),
      pulls(0.12, -0.85, -3.28, flat('snow', 1)),
      pulls(0.12, 0.85, -3.28, flat('ice', 3)),
    ];
    this.rope = mesh(box(0.12, 1, 0.12), lit('white'));
    root.add(...this.shaft, this.rope, this.bundle);

    const { bundle, tip, pilotLight } = this;
    tip.add(
      mesh(cylinder(0.62, 1.7), lit('white')),
      mesh(cylinder(0.7, 0.22), lit('orange'), [0, 0.55, 0]),
      mesh(cylinder(0.7, 0.22), lit('orange'), [0, -0.1, 0]),
      mesh(
        new ConeGeometry(0.66, 1.1, 6),
        lit('orange'),
        [0, -1.4, 0],
        [Math.PI, 0, 0],
      ),
    );
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57;
      tip.add(
        mesh(box(0.16, 1.5, 0.16), lit('black'), [
          Math.cos(a) * 0.6,
          -0.1,
          Math.sin(a) * 0.6,
        ]),
      );
    }
    pilotLight.group.scale.setScalar(0.86);
    pilotLight.group.position.set(0, 1.1, 0.12);
    bundle.add(
      tip,
      mesh(cylinder(0.36, 0.3), lit('black'), [0, 0.98, 0]),
      pilotLight.group,
    );

    this.splinters = Array.from({ length: 9 }, (_, i) =>
      withoutShadow(mesh(box(0.16, 0.16, 0.16), flat('snow', 3 + (i % 2)))),
    );
    root.add(...this.splinters);
  }

  update(dt: number, t: number) {
    const step = clamp(this.travelled.step, 0, 4);
    const i = Math.min(3, Math.floor(step));
    const q = ease(0.12, 0.88, step - i);
    const y = lerp(HEIGHTS[i], HEIGHTS[i + 1], q);
    // De 0 (quieta) a 1 (bajando rápido).
    const progress = Math.abs(y - (this.elevation ?? y));
    const strength = Math.min(1, progress / (dt || 0.05) / 3);
    this.elevation = y;

    const { bundle, tip, pilotLight, rope } = this;
    bundle.position.set(Math.sin(t * 31) * 0.03 * strength, y, -2.3);
    tip.rotation.y += dt * (1.2 + strength * 9);
    pilotLight.group.rotation.y = 0.35 + Math.sin(t * 0.7) * 0.3;
    strikePose(pilotLight, t, strength > 0.2 ? 'work' : 'still');

    const deep = -Math.max(y - 0.6, RADIO_FLOOR + 4.6);
    for (const pulls of this.shaft) {
      pulls.scale.y = deep;
      pulls.position.y = -deep / 2;
    }
    rope.scale.y = 5.4 - y;
    rope.position.set(0, (5.4 + y) / 2 + 0.5, -2.3);
    this.splinters.forEach((splinter, n) => {
      const u = (t * 1.6 + n / 9) % 1;
      splinter.visible = strength > 0.12 && y > RADIO_FLOOR + 5;
      splinter.position.set(
        (scramble(n, 1) - 0.5) * 3.4 * u,
        y - 1.6 + u * 2.2 - u * u * 2.6,
        -1.6,
      );
    });

    // El brillo de la broca alumbra el hielo y se apaga al llegar a la sala.
    const arrival = clamp((i + q - 3.5) * 2);
    this.world.sun.set(0, y, lerp(4.4, 0, arrival));
  }
}
