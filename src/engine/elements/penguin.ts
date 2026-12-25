import {
  ConeGeometry,
  CylinderGeometry,
  Group,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
} from 'three';
import { ball, box, mesh, winch } from '../core/shapes';
import { lit, flat } from '../core/materials';

const share = <T extends BufferGeometry>(shape: T) => {
  shape.userData.compartida = true;
  return shape;
};

const shapes = {
  body: share(
    winch(
      [
        [0, 0],
        [0.33, 0.05],
        [0.46, 0.36],
        [0.41, 0.74],
        [0.27, 1.02],
        [0, 1.12],
      ],
      18,
      1,
      0.92,
    ),
  ),
  belly: share(
    winch(
      [
        [0, 0.02],
        [0.27, 0.06],
        [0.38, 0.38],
        [0.33, 0.74],
        [0.18, 0.98],
        [0, 1.04],
      ],
      18,
      0.9,
      0.82,
    ),
  ),
  head: share(
    winch(
      [
        [0, 0],
        [0.28, 0.05],
        [0.4, 0.27],
        [0.31, 0.51],
        [0, 0.62],
      ],
      16,
      1,
      0.95,
    ),
  ),
  pico: share(new ConeGeometry(0.11, 0.36, 6)),
  tail: share(new ConeGeometry(0.13, 0.42, 5)),
  finger: share(box(0.085, 0.07, 0.26)),
  beanie: share(new SphereGeometry(0.39, 14, 6, 0, 6.3, 0, 1.35)),
  edge: share(new TorusGeometry(0.375, 0.055, 6, 18)),
  helmet: share(new SphereGeometry(0.44, 12, 7, 0, 6.3, 0, 1.6)),
  visor: share(new CylinderGeometry(0.56, 0.56, 0.07, 14)),
};

export interface Penguin {
  group: Group;
  body: Group;
  head: Group;
  wings: Group[];
  feet: Group[];
}

export function createPenguin({ beanie = false } = {}): Penguin {
  const group = new Group();
  const body = new Group();
  const head = new Group();
  group.add(body);
  body.add(
    mesh(shapes.body, lit('black')),
    mesh(shapes.belly, lit('white'), [0, 0.02, 0.13]),
    mesh(shapes.tail, lit('black'), [0, 0.12, -0.46], [-1.9, 0, 0]),
    head,
  );

  head.position.set(0, 0.99, 0.04);
  head.add(mesh(shapes.head, lit('black')));
  for (const s of [-1, 1]) {
    const turn = [0, s * 0.35, 0] as const;
    head.add(
      mesh(
        ball,
        flat('white', 3),
        [s * 0.165, 0.25, 0.235],
        turn,
        [0.15, 0.17, 0.13],
      ),
      mesh(
        ball,
        flat('black', 0),
        [s * 0.17, 0.265, 0.36],
        turn,
        [0.052, 0.08, 0.03],
      ),
    );
  }
  const toFront = [Math.PI / 2, 0, 0] as const;
  head.add(
    mesh(ball, flat('white', 3), [0, 0.11, 0.22], [0, 0, 0], [0.2, 0.1, 0.16]),
    mesh(
      shapes.pico,
      flat('orange', 3),
      [0, 0.19, 0.49],
      toFront,
      [1.05, 1, 0.62],
    ),
    mesh(
      shapes.pico,
      flat('orange', 1),
      [0, 0.125, 0.43],
      toFront,
      [0.8, 0.85, 0.4],
    ),
  );
  if (beanie) {
    head.add(
      mesh(shapes.beanie, lit('orange'), [0, 0.3, -0.02]),
      mesh(
        ball,
        flat('white', 3),
        [0, 0.72, -0.02],
        [0, 0, 0],
        [0.09, 0.09, 0.09],
      ),
      mesh(shapes.edge, lit('white'), [0, 0.4, -0.02], toFront),
    );
  }

  const wings = [-1, 1].map((s) => {
    const wing = new Group();
    wing.position.set(s * 0.38, 0.9, 0);
    wing.add(
      mesh(
        ball,
        lit('black'),
        [s * 0.05, -0.33, 0],
        [0, 0, 0],
        [0.075, 0.38, 0.17],
      ),
    );
    body.add(wing);
    return wing;
  });
  const feet = [-1, 1].map((s) => {
    const foot = new Group();
    foot.position.set(s * 0.18, 0.04, 0.16);
    for (const a of [-0.5, 0, 0.5]) {
      foot.add(
        mesh(
          shapes.finger,
          lit('orange'),
          [Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12],
          [0, a, 0],
        ),
      );
    }
    group.add(foot);
    return foot;
  });
  return { group, body, head, wings, feet };
}

/** Casco de obra que se pone encima. */
export function putHelmet({ group }: Penguin) {
  const helmet = new Group();
  helmet.add(
    mesh(shapes.helmet, lit('orange')),
    mesh(shapes.visor, lit('orange'), [0, 0, 0.05]),
  );
  helmet.position.set(0, 1.62, 0.03);
  group.add(helmet);
  return helmet;
}

interface Pose {
  /** Inclinación y ladeo del cuerpo. */
  tiltBy?: number;
  lean?: number;
  /** Cabeza: hacia abajo y hacia el lado. */
  nod?: number;
  look?: number;
  /** Apertura de las alas y cuánto aletea. */
  wings?: number;
  flapping?: number;
  /** Momento del paso, si camina. */
  step?: number;
}

export function applyPose(p: Penguin, pose: Pose) {
  const { tiltBy = 0, lean = 0, nod = 0, look = 0 } = pose;
  const { wings = 0.2, flapping = 0, step } = pose;
  const lyingDown = tiltBy > 1;
  p.body.rotation.set(tiltBy, 0, lean);
  p.head.rotation.set(nod, look, 0);
  p.wings.forEach((wing, i) => {
    wing.rotation.z = (i ? 1 : -1) * (wings + flapping);
  });
  p.feet.forEach((foot, i) => {
    const s = step === undefined ? 0 : Math.sin(step + i * Math.PI);
    foot.position.set(
      i ? 0.17 : -0.17,
      0.04 + Math.max(0, s) * 0.1,
      lyingDown ? -0.12 : 0.16 + s * 0.1,
    );
    foot.rotation.x = lyingDown ? 1.4 : 0;
  });
}

export type Gesture = 'still' | 'work' | 'walk' | 'carry' | 'swim';

/** Poses de los pingüinos que tienen un papel fijo en una escena. */
export function strikePose(p: Penguin, t: number, gesture: Gesture, phase = 0) {
  const T = t + phase;
  switch (gesture) {
    case 'walk': {
      const lean = Math.sin(T * 9) * 0.17;
      return applyPose(p, {
        tiltBy: -0.08,
        lean,
        nod: -0.1,
        look: -lean * 0.6,
        wings: 0.4,
        step: T * 9,
      });
    }
    case 'carry':
      return applyPose(p, {
        tiltBy: 0.04,
        lean: Math.sin(T * 9) * 0.14,
        nod: -0.1,
        wings: 0.3,
        step: T * 9,
      });
    case 'work':
      return applyPose(p, {
        tiltBy: -0.08,
        nod: 0.12,
        wings: 0.9,
        flapping: Math.sin(T * 9) * 0.45,
      });
    case 'swim':
      return applyPose(p, {
        tiltBy: 1.42,
        nod: -1.05,
        wings: 0.7,
        flapping: Math.sin(T * 9) * 0.4,
      });
    case 'still': {
      const s = T % 8;
      return applyPose(p, {
        tiltBy: -0.08,
        nod: -0.1,
        look: s < 2 ? 0.6 : s < 4 ? -0.6 : 0,
        wings: s > 6 && s < 7 ? 1.6 + Math.sin(T * 14) * 0.4 : 0.2,
      });
    }
  }
}
