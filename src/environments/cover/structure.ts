import {
  ExtrudeGeometry,
  Group,
  PlaneGeometry,
  Shape,
  Vector2,
  type Mesh,
  type ShaderMaterial,
} from 'three';
import type { Workshop } from '../../engine/elements/workshop';
import { box, cylinder, mesh, withoutShadow } from '../../engine/core/shapes';
import { lit, createMaterial, flat } from '../../engine/core/materials';
import { approach, lerp, noise, ease } from '../../engine/core/math';
import type { Journey } from '../journey';

/** Paredes izquierda y derecha de cada sala, de arriba hacia abajo. */
export const ROOMS = [
  [-6.3, 6],
  [-5.7, 5.6],
  [-5.1, 4.8],
  [-4.1, 3.9],
] as const;
const ROOM_HEIGHT = 2.94;

/** Altura del piso de cada sala; la 0 es la primera bajo el agua. */
export const roomFloor = (room: number) => -0.42 - (room + 1) * 3.36;
/** Altura donde se trabaja en la punta. */
export const TIP_FLOOR = 1.68;

interface Slab {
  y: number;
  left: number;
  right: number;
  /** Cara de adelante. */
  z: number;
  material: ShaderMaterial;
  /** Cambia la irregularidad del borde. */
  shape: number;
  /** Hueco de la sala, si lleva. */
  gap?: readonly [number, number];
}

/** Una capa de hielo, plana al frente y redondeada atrás. */
function createSlab({ y, left, right, z, material, shape, gap }: Slab) {
  const irregular = (a: number, b: number) =>
    (noise(a * 1.7 + shape * 0.35, b + 3) - 0.5) * 1.1;
  const points: [number, number][] = [[left + irregular(shape, 1), z]];
  if (gap) {
    const [a, b] = gap;
    points.push([a, z], [a, -3.2], [b, -3.2], [b, z]);
  }
  points.push([right + irregular(shape, 2), z]);
  for (let i = 0; i <= 6; i++) {
    points.push([
      lerp(right + 0.3, left - 0.3, i / 6) + irregular(shape + i * 3, 4),
      -3.9 -
        Math.sin((i / 6) * Math.PI) * 1.1 +
        irregular(shape + i * 5, 6) * 0.3,
    ]);
  }
  const outline = new Shape(points.map(([px, pz]) => new Vector2(px, -pz)));
  const block = new ExtrudeGeometry(outline, {
    depth: 0.42,
    bevelEnabled: false,
  });
  block.rotateX(-Math.PI / 2);
  return mesh(block, material, [0, y, 0]);
}

/** El hielo del iceberg: la punta, las cuatro salas y la base. */
export function putIce({ root, animate }: Workshop, travelled: Journey) {
  const snow = lit('snow');
  const ice = lit('ice');
  const slab = (
    y: number,
    left: number,
    right: number,
    z: number,
    material: ShaderMaterial,
    shape: number,
    gap?: Slab['gap'],
  ) => root.add(createSlab({ y, left, right, z, material, shape, gap }));

  for (let k = 0; k < 4; k++) {
    slab(k * 0.42, -6.9 + k * 0.35, 6.6 - k * 0.3, 0.3 - k * 0.08, snow, k);
  }
  for (let k = 4; k < 17; k++) {
    const q = (k - 4) / 13;
    const left = lerp(-6, -3.5, Math.pow(q, 0.8));
    const right = lerp(0.3, -2.3, Math.pow(q, 0.7));
    slab(k * 0.42, left, right, lerp(-0.5, -2.2, q), snow, k);
  }
  // Espuma en la línea del agua.
  root.add(
    withoutShadow(
      mesh(box(15.6, 0.1, 0.5), flat('sea', 4), [-0.1, 0.02, 0.35]),
    ),
  );

  const lights: Mesh[] = ROOMS.map(([a, b], i) => {
    const k = i + 1;
    const floorLevel = roomFloor(i);
    const left = a - 1.35;
    const right = b + 1.35;
    for (let j = 0; j < 7; j++) {
      slab(floorLevel + j * 0.42, left, right, 0.2, ice, k * 9 + j, [a, b]);
    }
    slab(floorLevel - 0.42, left, right, 0.2, ice, k * 9 + 8);
    // El fondo va dos veces: apagado y, encima, encendido.
    const backdrop = (turnedOn: 0 | 1, z: number) => {
      const plane = new PlaneGeometry(b - a, ROOM_HEIGHT);
      const m = mesh(plane, createMaterial('room', k, turnedOn), [
        (a + b) / 2,
        floorLevel + ROOM_HEIGHT / 2,
        z,
      ]);
      root.add(withoutShadow(m));
      return m;
    };
    backdrop(0, -3.14);
    const light = backdrop(1, -3.1);
    light.scale.x = 0.001;
    return light;
  });

  slab(-0.42, -7.7, 7.4, 0.2, ice, 3);
  for (let i = 1; i < 5; i++) {
    const q = i / 5;
    const y = roomFloor(3) - 0.42 - i * 0.42;
    const right = lerp(4.6, 1, q);
    slab(y, lerp(-4.9, -1.4, q), right, 0.2 - q * 0.6, ice, 60 + i);
  }

  // Al llegar a una sala, su luz se abre desde el centro.
  animate((_t, dt) => {
    lights.forEach((light, i) => {
      const goal = Math.abs(travelled.step - (i + 2)) < 0.5 ? 1 : 0.001;
      const q = dt ? approach(dt, 7) : 1;
      light.scale.x = lerp(light.scale.x, goal, q);
      light.visible = light.scale.x > 0.01;
    });
  });
}

/** Dos lámparas colgadas del techo de una sala. */
export function putLamps({ put }: Workshop, [a, b]: readonly [number, number]) {
  for (const u of [0.27, 0.73]) {
    const x = lerp(a, b, u);
    put(box(0.05, 0.34, 0.05), lit('black'), x, 2.62, -1.9);
    put(cylinder(0.12, 0.22, 0.34, 10), lit('black'), x, 2.38, -1.9);
    put(box(0.3, 0.07, 0.2), flat('warm', 4), x, 2.25, -1.85);
  }
}

/** El ducto de la izquierda y el paquete que baja con el scroll. */
export function putDuct({ root, animate }: Workshop, travelled: Journey) {
  const black = lit('black');
  root.add(mesh(box(0.2, 14.3, 0.2), black, [-8.5, -7.5, 0.1]));
  ROOMS.forEach(([a], i) => {
    const x = (a - 8.5) / 2;
    const y = roomFloor(i) + 1.3;
    root.add(mesh(box(a + 8.5, 0.2, 0.2), black, [x, y, 0.1]));
  });
  root.add(mesh(box(1, 0.2, 0.2), black, [-8.1, -0.4, 0.1]));

  const parcel = new Group();
  root.add(parcel);
  const parts = [0, 1, 2, 3].map((i) => {
    const side = 0.5 - i * 0.1;
    const color = i ? flat('orange', 3 - Math.min(i, 2)) : flat('warm', 4);
    const part = withoutShadow(mesh(box(side, side, side), color));
    parcel.add(part);
    return part;
  });
  // Alturas de los últimos cuadros: la estela sigue al paquete.
  const trailWake: number[] = [];
  animate(() => {
    const q = Math.min(4, Math.max(0, travelled.step - 1));
    const stretch = Math.min(3, Math.floor(q));
    const from = stretch ? roomFloor(stretch - 1) + 1.3 : -0.4;
    const until = roomFloor(stretch) + 1.3;
    trailWake.unshift(lerp(from, until, ease(0.1, 0.9, q - stretch)));
    trailWake.length = Math.min(trailWake.length, 16);
    parts.forEach((part, i) => {
      const y = trailWake[Math.min(i * 4, trailWake.length - 1)];
      part.position.set(-8.5, y, 0.36 - i * 0.02);
    });
  });
}
