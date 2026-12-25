import { Group, type BufferGeometry, type ShaderMaterial } from 'three';
import { box, mesh, type Trio } from '../core/shapes';
import { lit } from '../core/materials';
import type { Random } from '../core/math';
import type { Actor } from '../core/world';
import type { MaterialName } from '../core/palettes';
import {
  createPenguin,
  strikePose,
  type Gesture,
  type Penguin,
} from './penguin';

type Motion = (t: number, dt: number) => void;

export interface PenguinOptions {
  beanie?: boolean;
  /** Caja que lleva en las alas. */
  cargo?: MaterialName;
  /** Va y vuelve entre estas dos x. */
  route?: readonly [number, number];
}

interface Member {
  p: Penguin;
  gesture: Gesture;
  phase: number;
  route?: readonly [number, number];
}

/**
 * Ayuda a armar una escena pieza por pieza. Sus funciones se pueden sacar por
 * separado: `const { put, animate } = workshop`.
 */
export class Workshop implements Actor {
  private readonly motions: Motion[] = [];
  private readonly cast: Member[] = [];

  constructor(
    readonly root: Group,
    readonly random: Random,
    /** Segundos de adelanto, para que dos piezas iguales no vayan a la par. */
    private readonly offset = 0,
  ) {}

  /** Agrega una pieza en su lugar. */
  put = (
    shape: BufferGeometry,
    material: ShaderMaterial,
    x: number,
    y: number,
    z: number,
    turn?: Trio,
  ) => {
    const piece = mesh(shape, material, [x, y, z], turn);
    this.root.add(piece);
    return piece;
  };

  /** Crea un grupo vacío para mover varias piezas juntas. */
  group = (x: number, y: number, z: number, turn = 0) => {
    const group = new Group();
    group.position.set(x, y, z);
    group.rotation.y = turn;
    this.root.add(group);
    return group;
  };

  /** Repite algo en cada cuadro. `t` es el tiempo del mundo y `dt` lo que avanzó. */
  animate = (motion: Motion) => {
    this.motions.push(motion);
  };

  /** Pingüino con un papel fijo. */
  penguin = (
    x: number,
    y: number,
    z: number,
    scale: number,
    gesture: Gesture,
    turn: number,
    { beanie, cargo, route }: PenguinOptions = {},
  ) => {
    const p = createPenguin({ beanie });
    p.group.scale.setScalar(scale);
    p.group.position.set(x, y, z);
    p.group.rotation.y = turn;
    this.root.add(p.group);
    if (cargo) {
      p.body.add(mesh(box(0.62, 0.5, 0.5), lit(cargo), [0, 0.55, 0.62]));
    }
    this.cast.push({ p, gesture, route, phase: this.random() * 9 });
    return p;
  };

  update(dt: number, t: number) {
    for (const motion of this.motions) {
      motion(t + this.offset, dt);
    }
    for (const { p, gesture, phase, route } of this.cast) {
      if (route) {
        const [a, b] = route;
        const len = b - a;
        const q = ((t * 0.9 + phase * 2) / len) % 2;
        p.group.position.x = q < 1 ? a + q * len : b - (q - 1) * len;
        p.group.rotation.y = q < 1 ? 1.35 : -1.35;
      }
      strikePose(p, t, gesture, phase);
    }
  }
}
