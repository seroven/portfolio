import { Group } from 'three';
import { box, cylinder, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { ease, lerp } from '../../engine/core/math';
import type { MaterialName } from '../../engine/core/palettes';
import { createRobot } from '../../engine/elements/robot';
import type { ProjectScene } from '../types';

const COLORS = ['orange', 'warm', 'ice', 'sea'] as const;

/** Escalones de la maqueta: ancho, fondo, x. Falta el último, que se coloca. */
const STEPS = [
  [4.4, 2.3, 0],
  [2.9, 1.7, -0.3],
  [1.6, 1.1, -0.55],
] as const;

/** Atril con el plano del iceberg, en trazos sobre azul. */
function createPlan() {
  const plan = new Group();
  for (const x of [-0.7, 0.7])
    plan.add(mesh(box(0.14, 2.4, 0.14), lit('warm'), [x, 1.2, -0.12]));
  const sheet = new Group();
  sheet.position.set(0, 1.9, 0);
  sheet.rotation.x = -0.16;
  sheet.add(
    mesh(box(2.3, 1.9, 0.12), lit('white')),
    mesh(box(2.06, 1.66, 0.06), flat('ice', 1), [0, 0, 0.06]),
    mesh(box(1.7, 0.08, 0.05), flat('white', 4), [0, -0.12, 0.11]),
  );
  [1.1, 0.74, 0.38].forEach((width, i) =>
    sheet.add(
      mesh(box(width, 0.14, 0.05), flat('white', 3), [
        -0.1,
        0.04 + i * 0.18,
        0.11,
      ]),
    ),
  );
  for (let i = 0; i < 3; i++)
    sheet.add(
      mesh(box(0.28, 0.22, 0.05), flat(COLORS[i === 1 ? 0 : 1], 3), [
        -0.44 + i * 0.44,
        -0.44,
        0.11,
      ]),
    );
  plan.add(sheet);
  return plan;
}

export const seroven: ProjectScene = {
  /** Taller donde se arma, en maqueta, el iceberg de la portada. */
  shore({ put, group, animate, penguin }) {
    // Bajo el agua, los pisos encendidos.
    put(box(5.2, 1.7, 2.3), lit('ice'), -0.6, 0.85, -2);
    put(box(4.7, 1.36, 0.08), flat('black', 0), -0.6, 0.82, -0.83);
    put(box(4.7, 0.1, 0.1), lit('ice'), -0.6, 0.82, -0.8);
    const rooms = Array.from({ length: 8 }, (_, i) =>
      put(
        box(0.78, 0.38, 0.06),
        flat('warm', 3),
        -2.35 + (i % 4) * 1.16,
        i < 4 ? 1.18 : 0.46,
        -0.77,
      ),
    );
    animate((t) =>
      rooms.forEach((room, i) => {
        const color: MaterialName = i % 3 ? 'warm' : 'orange';
        room.material = flat(color, (Math.floor(t * 1.4) + i * 3) % 7 ? 3 : 1);
      }),
    );
    put(box(6.6, 0.16, 3.1), lit('sea'), -0.6, 1.78, -2);
    // Sobre el agua, el hielo por escalones y el sol detrás.
    put(
      cylinder(1.35, 0.14, 1.35, 20),
      flat('orange', 3),
      1.1,
      3,
      -3.2,
      [1.57, 0, 0],
    );
    STEPS.forEach(([width, depth, x], i) => {
      const y = 2.16 + i * 0.6;
      put(box(width, 0.6, depth), lit('white'), x - 0.6, y, -2.2);
      // La sombra del escalón: sin ella, de lejos se funden en un bloque.
      put(
        box(width + 0.06, 0.2, depth + 0.06),
        lit('ice'),
        x - 0.6,
        y - 0.2,
        -2.2,
      );
    });

    // La punta sale de la pila, vuela y se coloca, una y otra vez.
    const tip = put(box(0.8, 0.8, 0.8), lit('orange'), 0, 0, 0);
    animate((t) => {
      const q = (t * 0.2 + 0.72) % 1;
      const go = ease(0.12, 0.52, q);
      tip.position.set(
        lerp(3.7, -1.25, go),
        lerp(1.6, 4.06, go) + Math.sin(go * Math.PI) * 1.5,
        lerp(-1.4, -2.2, go),
      );
      tip.rotation.z = Math.sin(go * Math.PI) * 0.4;
      tip.material = go < 1 ? lit('orange') : lit('white');
      tip.visible = q < 0.95;
    });
    put(box(1.1, 0.6, 1), lit('white'), 3.7, 0.3, -1.4);
    put(box(1.05, 0.6, 1), lit('ice'), 3.74, 0.9, -1.4, [0, 0.12, 0]);

    const plan = createPlan();
    plan.position.set(-4.7, 0, -0.5);
    plan.rotation.y = 0.35;
    group(0, 0, 0).add(plan);

    // El robot trae y lleva bloques: ayuda, no dirige.
    const robot = group(0, 0, 1.1);
    robot.scale.setScalar(0.95);
    robot.add(
      createRobot(),
      mesh(box(0.7, 0.5, 0.5), lit('warm'), [0, 0.72, 0.6]),
    );
    animate((t) => {
      const q = (t * 0.11 + 0.3) % 1;
      const goes = q < 0.5;
      robot.position.x = goes
        ? lerp(3.6, 0.4, ease(0, 0.5, q))
        : lerp(0.4, 3.6, ease(0.5, 1, q));
      robot.position.y = Math.abs(Math.sin(t * 6)) * 0.08;
      robot.rotation.y = goes ? -1.1 : 1.1;
    });

    penguin(-3.1, 0, 1.2, 0.95, 'work', 2.6, { beanie: true });
    penguin(1.6, 1.86, -1.1, 0.72, 'work', -1.9);
    penguin(-1.4, 0, 2.3, 0.8, 'still', 2.9);
  },

  /** Píxeles sueltos, como los que faltan por colocar. */
  trail({ put, points, z, float }) {
    points.forEach((x, i) => {
      for (let k = 0; k < 5; k++) {
        if ((i + k) % 5 === 3) continue;
        const color = COLORS[(i + k) % 4]!;
        const height = k === i % 5 ? 0.62 : 0.3;
        put(
          box(0.42, height, 0.42),
          lit(color),
          x - 0.46 + (k % 3) * 0.46,
          height / 2,
          z - 0.23 + Math.floor(k / 3) * 0.46,
        );
      }
    });
    float(4, (i) => {
      const pixel = new Group();
      pixel.add(mesh(box(0.6, 0.6, 0.6), lit(COLORS[i % 4]!)));
      return pixel;
    });
  },

  /** El plano a un lado y, al otro, el robot junto a su pila de bloques. */
  cinema({ put, group, animate, edge }) {
    const plan = createPlan();
    plan.scale.setScalar(1.15);
    plan.position.set(-edge, 0, 2.4);
    plan.rotation.y = 0.25;
    group(0, 0, 0).add(plan);

    const blocks = Array.from({ length: 6 }, (_, i) =>
      put(
        box(0.72, 0.6, 0.72),
        lit(COLORS[i % 4]!),
        edge - 0.4 + (i % 2) * 0.76,
        0.3 + Math.floor(i / 2) * 0.6,
        1.4,
      ),
    );
    animate((t) =>
      blocks.forEach((block, i) => {
        // Se apilan de a uno, esperan completos y vuelven a empezar.
        const q = (t * 0.16 + 0.6) % 1;
        const placed = ease(i * 0.08, i * 0.08 + 0.1, q);
        block.position.y = 0.3 + Math.floor(i / 2) * 0.6 + (1 - placed) * 2.2;
        block.scale.setScalar(Math.max(0.001, placed * (1 - ease(0.94, 1, q))));
      }),
    );
    const robot = group(edge + 0.2, 0, 3.3, -0.5);
    robot.add(createRobot());
    animate((t) => {
      robot.position.y = Math.abs(Math.sin(t * 2.2)) * 0.12;
      robot.rotation.y = -0.5 + Math.sin(t * 0.7) * 0.3;
    });
  },
};
