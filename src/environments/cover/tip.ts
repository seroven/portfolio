import {
  ExtrudeGeometry,
  Group,
  Shape,
  Vector2,
  type Mesh,
  type Object3D,
} from 'three';
import { box, cylinder, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { clamp, lerp, bounce, ease } from '../../engine/core/math';
import type { Workshop } from '../../engine/elements/workshop';
import type { Journey } from '../journey';

/** Hace aparecer una pieza con un rebote cuando la cámara llega a `from`. */
type Sprout = <T extends Object3D>(piece: T, from: number, scale?: number) => T;

/** El teléfono gigante: lista, gráfico y conversación. */
function putHandset({ group, animate }: Workshop, travelled: Journey) {
  const handset = group(2.5, 1.75, -1.6);
  handset.rotation.set(-0.1, -0.12, 0.04);
  handset.add(
    mesh(box(2.2, 3.5, 0.3), lit('black')),
    mesh(box(1.92, 3, 0.05), flat('white', 3), [0, 0, 0.16]),
    mesh(box(1.92, 0.55, 0.06), flat('ice', 1), [0, 1.22, 0.17]),
  );
  for (let i = 0; i < 3; i++) {
    handset.add(
      mesh(box(0.34, 0.34, 0.06), flat('ice', 2), [
        -0.68,
        0.55 - i * 0.55,
        0.18,
      ]),
      mesh(box(0.95, 0.13, 0.06), flat('ice', 3), [0.1, 0.62 - i * 0.55, 0.18]),
      mesh(box(0.65, 0.1, 0.06), flat('snow', 2), [
        -0.05,
        0.42 - i * 0.55,
        0.18,
      ]),
    );
  }
  const button = mesh(
    box(1.5, 0.36, 0.07),
    flat('orange', 2),
    [0, -1.16, 0.19],
  );
  handset.add(button);
  const list = handset.children.slice(3, -1);
  const screens = [new Group(), new Group()];
  screens.forEach((piece) => handset.add(piece));
  [0.5, 0.95, 0.7, 1.25, 1].forEach((h, i) => {
    const piece = mesh(
      box(0.22, h, 0.06),
      flat(i === 3 ? 'orange' : 'ice', 2),
      [-0.66 + i * 0.33, -0.75 + h / 2, 0.19],
    );
    screens[0].add(piece);
  });
  screens[0].add(
    mesh(box(1.1, 0.13, 0.06), flat('ice', 3), [-0.2, 0.72, 0.19]),
    mesh(box(1.6, 0.05, 0.06), flat('ice', 1), [0, -0.8, 0.19]),
  );
  (
    [
      [-0.3, 0.5, 'ice', 1],
      [0.32, 0.05, 'orange', 0.9],
      [-0.3, -0.4, 'ice', 1.1],
    ] as const
  ).forEach(([x, y, color, w]) =>
    screens[1].add(
      mesh(box(w, 0.3, 0.06), flat(color, color === 'orange' ? 2 : 3), [
        x,
        y,
        0.19,
      ]),
    ),
  );
  animate((t) => {
    const k = travelled.step > 0.45 ? Math.floor(t / 2.4) % 3 : 0;
    list.forEach((piece) => (piece.visible = k === 0));
    screens.forEach((piece, i) => (piece.visible = k === i + 1));
  });
  animate((t) => {
    button.material = flat('orange', Math.sin(t * 2.5) > 0 ? 3 : 2);
  });
}

/** Ventana de escritorio con tarjetas. */
function putWindow({ group, animate }: Workshop, sprout: Sprout) {
  const win = sprout(group(4.75, 0, -2.5, -0.22), 0.42);
  win.add(
    mesh(box(2.1, 2.5, 0.22), lit('black'), [0, 1.45, 0]),
    mesh(box(1.9, 2.06, 0.06), flat('white', 3), [0, 1.35, 0.11]),
    mesh(box(0.46, 2.06, 0.06), flat('ice', 1), [-0.72, 1.35, 0.13]),
    mesh(box(0.3, 0.5, 0.3), lit('black'), [0, 0.1, 0]),
    mesh(box(1.1, 0.1, 0.6), lit('black'), [0, 0.05, 0]),
  );
  for (let i = 0; i < 3; i++)
    win.add(
      mesh(box(0.12, 0.12, 0.05), flat(i ? 'warm' : 'orange', 3), [
        -0.85 + i * 0.2,
        2.54,
        0.12,
      ]),
      mesh(box(0.28, 0.08, 0.05), flat('ice', 3), [
        -0.72,
        2.05 - i * 0.28,
        0.17,
      ]),
    );
  const cards = [0, 1, 2, 3].map((i) => {
    const piece = mesh(
      box(0.5, 0.62, 0.05),
      flat(i === 1 ? 'orange' : 'ice', 3),
      [-0.12 + (i % 2) * 0.6, 1.82 - Math.floor(i / 2) * 0.78, 0.15],
    );
    win.add(piece);
    return piece;
  });
  animate((t) =>
    cards.forEach((piece, i) => {
      const u = (t * 0.55 - i * 0.12) % 2.4;
      piece.scale.setScalar(
        u > 0 && u < 0.3 ? 1 - 0.3 * Math.sin((u / 0.3) * Math.PI) : 1,
      );
    }),
  );
}

/** Botón, interruptor, colores, control y cursor, flotando alrededor. */
function putLoosePieces({ group, animate }: Workshop, sprout: Sprout) {
  const float = (piece: Group, phase: number) => {
    const y = piece.position.y;
    animate((t) => {
      piece.position.y = y + Math.sin(t * 1.2 + phase) * 0.12;
      piece.rotation.z = Math.sin(t * 0.8 + phase) * 0.05;
    });
  };
  const button = sprout(group(0.2, 3.95, -1.7), 0.5);
  button.add(
    mesh(box(1.5, 0.52, 0.18), lit('black')),
    mesh(box(1.36, 0.38, 0.06), flat('orange', 2), [0, 0, 0.09]),
    mesh(box(0.8, 0.1, 0.05), flat('white', 4), [0, 0, 0.14]),
  );
  float(button, 0);
  const toggle = sprout(group(4.5, 3.55, -1.7), 0.56);
  toggle.add(
    mesh(box(1.05, 0.54, 0.18), lit('black')),
    mesh(box(0.92, 0.4, 0.06), flat('ice', 1), [0, 0, 0.09]),
  );
  const knob = mesh(box(0.32, 0.32, 0.1), flat('white', 4), [0, 0, 0.15]);
  toggle.add(knob);
  float(toggle, 2);
  animate(
    (t) =>
      (knob.position.x = lerp(
        -0.24,
        0.24,
        ease(0.35, 0.65, Math.abs(((t * 0.4) % 2) - 1)),
      )),
  );
  const colors = sprout(group(2.5, 4.35, -1.7), 0.62);
  (['orange', 'warm', 'ice', 'sea'] as const).forEach((color, i) =>
    colors.add(mesh(box(0.4, 0.4, 0.16), lit(color), [-0.69 + i * 0.46, 0, 0])),
  );
  colors.add(mesh(box(1.95, 0.52, 0.08), lit('white'), [0, 0, -0.08]));
  float(colors, 4);
  const control = sprout(group(-0.1, 3, -1.2), 0.68);
  control.add(mesh(box(1.25, 0.1, 0.1), lit('black')));
  const handle = mesh(box(0.2, 0.34, 0.2), lit('orange'));
  control.add(handle);
  float(control, 1);
  animate((t) => (handle.position.x = Math.sin(t * 0.9) * 0.48));
  const cursor = sprout(group(3.2, 1.2, -0.9), 0.74);
  const outline = new Shape(
    [
      [0, 0],
      [0, -0.82],
      [0.2, -0.64],
      [0.34, -0.94],
      [0.48, -0.87],
      [0.35, -0.58],
      [0.6, -0.56],
    ].map((p) => new Vector2(...p)),
  );
  const arrow = new ExtrudeGeometry(outline, {
    depth: 0.1,
    bevelEnabled: false,
  });
  cursor.add(
    mesh(arrow, lit('white')),
    mesh(
      arrow,
      flat('black', 0),
      [-0.07, 0.1, -0.06],
      [0, 0, 0],
      [1.22, 1.22, 1],
    ),
  );
  animate((t) => {
    const u = (t * 0.32) % 1;
    const stops = [
      [3.05, 0.85],
      [0.45, 3.8],
      [4.55, 3.4],
      [3.05, 0.85],
    ];
    const k = Math.min(2, Math.floor(u * 3));
    const f = ease(0.25, 0.85, u * 3 - k);
    cursor.position.set(
      lerp(stops[k][0], stops[k + 1][0], f),
      lerp(stops[k][1], stops[k + 1][1], f),
      -0.85,
    );
  });
}

/** Latas de pintura, andamio, trabajadores y ventanas en el hielo. */
function putBuildingSite(workshop: Workshop, sprout: Sprout) {
  const { group, animate, penguin } = workshop;
  (
    [
      ['orange', 4.35],
      ['warm', 4.78],
      ['ice', 5.2],
    ] as const
  ).forEach(([color, x], i) => {
    const piece = sprout(group(x, 0, -0.55 + (i % 2) * 0.2), 0.52 + i * 0.05);
    piece.add(
      mesh(cylinder(0.19, 0.34), lit('white'), [0, 0.17, 0]),
      mesh(cylinder(0.17, 0.05), flat(color, 2), [0, 0.36, 0]),
    );
  });
  const scaffold = sprout(group(1.05, 0, -1.75), 0.46);
  for (const x of [-0.42, 0.42])
    scaffold.add(mesh(box(0.09, 2.35, 0.09), lit('rock'), [x, 1.17, 0]));
  for (let i = 0; i < 6; i++)
    scaffold.add(
      mesh(box(0.84, 0.07, 0.09), lit('rock'), [0, 0.3 + i * 0.38, 0]),
    );
  scaffold.add(mesh(box(1.25, 0.12, 0.8), lit('warm'), [0, 2.35, 0.1]));
  const painter = penguin(1.02, 0, -1.6, 0.66, 'work', 0.95);
  painter.group.position.y = 2.42;
  sprout(painter.group, 0.6, 0.66);
  sprout(
    penguin(-3, 0, -0.12, 0.7, 'carry', 0, {
      route: [-5.4, -0.6],
      cargo: 'orange',
    }).group,
    0.4,
    0.7,
  );
  sprout(penguin(5.35, 0, -1.05, 0.62, 'still', -1).group, 0.66, 0.62);
  for (const [x, k] of [
    [-4.3, 5],
    [-2.2, 5],
    [-3.2, 7],
    [-1.4, 8],
    [-3.9, 9],
    [-2.6, 11],
  ]) {
    const q = (k - 4) / 13;
    const piece = group(x, k * 0.42 + 0.2 - 1.68, lerp(-0.5, -2.2, q) + 0.06);
    sprout(piece, 0.3 + k * 0.035);
    const glass = mesh(box(0.4, 0.24, 0.06), flat('warm', 4), [0, 0, 0.04]);
    piece.add(mesh(box(0.52, 0.36, 0.08), lit('black')), glass);

    animate(
      (t) =>
        (glass.material = flat(
          'warm',
          Math.floor(t * 0.35 + x * 3) % 5 ? 4 : 3,
        )),
    );
  }
}

/** Guirnalda de luces hasta la cima. */
function putLights(workshop: Workshop, sprout: Sprout) {
  const { group, animate } = workshop;
  const spotlights: Mesh[] = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const x = lerp(-2.4, 2.2, u);
    const y = lerp(5.47, 3.67, u) - Math.sin(u * Math.PI) * 1.15;
    const piece = group(x, y, -2);
    sprout(piece, 0.36 + u * 0.3);
    const spotlight = mesh(
      box(0.2, 0.24, 0.2),
      flat(i % 2 ? 'warm' : 'orange', i % 2 ? 4 : 3),
    );
    piece.add(
      spotlight,
      mesh(
        box(0.5, 0.05, 0.05),
        flat('black', 1),
        [0.02, 0.16, 0],
        [0, 0, (u - 0.72) * 1.1],
      ),
    );
    spotlights.push(spotlight);
  }
  animate((t) =>
    spotlights.forEach(
      (piece, i) =>
        (piece.material = flat(
          i % 2 ? 'warm' : 'orange',
          (Math.floor(t * 1.6) + i) % 3 ? 4 : 3,
        )),
    ),
  );
}

/** La punta del iceberg: un taller de interfaces que se arma al acercarse. */
export function putTip(workshop: Workshop, travelled: Journey) {
  const { animate, penguin } = workshop;
  const sprout: Sprout = (piece, from, scale = 1) => {
    animate(() => {
      const q = clamp((travelled.step - from) / 0.2);
      piece.visible = q > 0;
      piece.scale.setScalar(Math.max(0.001, bounce(q) * scale));
    });
    return piece;
  };
  putHandset(workshop, travelled);
  putWindow(workshop, sprout);
  putLoosePieces(workshop, sprout);
  putBuildingSite(workshop, sprout);
  putLights(workshop, sprout);
  penguin(0.8, 0, -0.6, 0.95, 'work', 0.9);
  const lookout = penguin(-2.9, 0, -2.9, 0.85, 'still', 0.5, { beanie: true });
  lookout.group.position.y = 17 * 0.42 - 1.68;
}
