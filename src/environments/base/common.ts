import { clamp, noise, ease } from '../../engine/core/math';
import type { WorldDefinition, World } from '../../engine/core/world';
import { pointer } from '../../engine/core/pointer';
import type { Elevation } from '../../engine/core/terrain';
import type { View } from '../../engine/core/view';
import { Birds, Whale, Seal } from '../../engine/elements/animals';
import { Walker } from '../../engine/elements/walker';

/** Iceberg o isla: x, z, radio, altura en la cima y tope plano. */
export type Island = readonly [number, number, number, number, number];

/** Altura de un grupo de islas; -9 donde no hay ninguna. */
export function islandsElevation(
  islands: readonly Island[],
  x: number,
  z: number,
  n: number,
) {
  let h = -9;
  for (const [ix, iz, radio, peak, cap] of islands) {
    const dx = (x - ix) * (1 + 0.2 * Math.sin(iz));
    const d = Math.hypot(dx, z - iz) + (n - 0.5) * 2;
    h = Math.max(h, Math.min(peak * (1 - d / radio), cap));
  }
  return h;
}

/** Rugosidad del hielo. `shape` da un contorno distinto. */
export const roughness = (x: number, z: number, shape = 0) =>
  noise(x * 0.55 + 20 + shape * 9, z * 0.55);

/** Montículos sobre una placa: x, z, radio del llano y altura extra. */
export type Mound = readonly [number, number, number, number];

export function moundsElevation(
  mounds: readonly Mound[],
  x: number,
  z: number,
  n: number,
  initial: number,
) {
  let h = initial;
  for (const [mx, mz, radio, peak] of mounds) {
    const angle = Math.atan2(z - mz, x - mx);
    const d =
      Math.hypot(x - mx, z - mz) * (1 + 0.2 * Math.sin(angle * 5 + mx)) +
      (n - 0.5) * 2;
    const plain = d < radio ? 3.45 : 0;
    h = Math.max(h, plain + peak * Math.pow(clamp(1 - d / radio), 1.2));
  }
  return h;
}

/** Cámara quieta de las láminas de la landing. */
const framePanel =
  (raise: (phone: boolean) => number, center = 2, maxHeight = Infinity) =>
  ({ width, height, narrow }: View) => {
    // En una tableta de pie se acerca antes de enseñar el final del terreno.
    const scale = narrow
      ? width / 17
      : Math.max(width / 34, height / maxHeight);
    const visible = height / scale / Math.sin(0.61);
    return { scale, x: 0, z: center - visible * raise(narrow) };
  };

export const frameCenter = framePanel(() => 0, 0, 35);

interface Coast extends Pick<
  WorldDefinition,
  'palette' | 'lighthouse' | 'lamps' | 'populate'
> {
  /** Dónde termina el hielo en cada x. */
  edge: (x: number) => number;
  islands: readonly Island[];
}

/** Lámina con una franja de hielo abajo y mar abierto detrás. */
export function coast({ edge, islands, ...rest }: Coast): WorldDefinition {
  const elevation: Elevation = (x, z) => {
    const n = roughness(x, z);
    const thin = noise(x * 1.3, z * 1.3 + 9);
    const d =
      Math.min(z - edge(x), 10.8 + noise(x * 0.3, 2) * 1.6 - z) +
      (n - 0.5) * 1.3 +
      (thin - 0.5) * 0.4;
    const strip = d > 0 ? Math.min(d * 1.9 + 0.4, 3.45) : d * 0.85;
    return Math.max(-6, strip, islandsElevation(islands, x, z, n));
  };
  return {
    x0: -30,
    z0: -44,
    nx: 120,
    nz: 124,
    iceFloes: 54,
    smoothness: 0.02,
    withoutIceFloes: [-18, -28, 9, -2.5],
    elevation,
    frameView: framePanel((phone) => (phone ? 0.055 : 0.215)),
    ...rest,
  };
}

/** Desde qué x se ve la escena de la ficha, según el espacio libre. */
function frameShore(view: View, world: World, parallax: number) {
  const { width, height, pixel, phone, pageWidth } = view;
  const canvasHeight = height * pixel;
  const scale = phone
    ? width / 21
    : Math.min(width / 43, (canvasHeight * 0.046) / pixel);
  const unit = scale * pixel;
  const foot = phone ? 84 : 92;
  const margin = Math.max(pageWidth * 0.04, 18, pageWidth / 2 - 700);
  const anchor = phone
    ? -4.6
    : (margin + Math.min(pageWidth, 1500) * 0.2 - pageWidth / 2) / unit;
  world.anchor = anchor;
  if (world.def.palette === 'night') {
    // Focos sobre el hielo: solo se notan de noche.
    const spotlights: [number, number][] = phone
      ? [[anchor, 1]]
      : [
          [anchor - 1, 0.5],
          [anchor + 3, 1.5],
          [9, 2.5],
          [18, 2],
        ];
    world.lamps = spotlights.map(lightUp);
  }
  return {
    scale,
    x: parallax * 0.4,
    z: -(canvasHeight / 2 - foot) / (unit * Math.sin(ISLAND_TILT)),
  };
}

export const ISLAND_TILT = 0.66;

/** El charco de luz cae un poco detrás de lo que alumbra. */
export const lightUp = ([x, z]: readonly [number, number]): [
  number,
  number,
] => [x - 0.5, z - 2.4];

const shoreFraming = (phone: boolean) =>
  ({
    x0: phone ? -16 : -36,
    z0: phone ? -62 : -40,
    nx: phone ? 64 : 144,
    nz: phone ? 150 : 110,
    iceFloeScale: 1.2,
    smoothness: 0.03,
    tilt: ISLAND_TILT,
    movingCamera: true,
    frameView: (view: View, world: World) => frameShore(view, world, pointer.x),
  }) satisfies Partial<WorldDefinition>;

/** Pingüinos que pasean por delante de la escena de la ficha. */
function strollers(world: World, phone: boolean) {
  const zone = phone
    ? ([-1, 0.5, 9, 2.4] as const)
    : ([-5, 0.4, 21, 2.5] as const);
  for (const x of phone ? [3, 6] : [-3, 4, 10, 17]) {
    world.actors.push(new Walker(world, x, 1.5, { scale: 0.62, zone }));
  }
}

const flock = (world: World, phone: boolean) =>
  new Birds(world, 4, {
    from: phone ? [-14, -30] : [-34, -14],
    until: phone ? [14, -40] : [36, -22],
    height: 8,
    duration: phone ? 24 : 26,
  });

/** Orilla con mar abierto al fondo: día, ventisca, atardecer y noche. */
export function openShore(
  phone: boolean,
  own: Pick<WorldDefinition, 'palette' | 'populate'>,
): WorldDefinition {
  const islands: Island[] = phone
    ? [[8.5, -40, 2.6, 4, 3]]
    : [
        [-15.5, -23.5, 3.3, 5, 3.2],
        [24.5, -13, 3.4, 5, 3.3],
        [1, -28, 2.6, 4, 2.4],
        [-25, -13, 3, 5, 3],
      ];
  return {
    ...shoreFraming(phone),
    palette: own.palette,
    iceFloes: phone ? 20 : 54,
    elevation(x, z) {
      const n = roughness(x, z);
      const edge =
        -4.3 + noise(x * 0.32, 8) * 2 + (phone ? 0 : ease(3, 12, x) * 1.5);
      const strip = Math.min((z - edge) * 1.5 + n * 1.2, 3.45);
      return Math.max(-9, strip, islandsElevation(islands, x, z, n));
    },
    populate(world) {
      own.populate?.(world);
      world.actors.push(flock(world, phone));
      if (!phone) {
        world.actors.push(
          new Whale(world, -6.5, -22, 1, 13),
          new Seal(world, -15.7, -23.2, 0.95, 0.5),
          new Walker(world, 24, -12.6, {
            scale: 0.62,
            zone: [21, -15, 27, -10],
          }),
          new Walker(world, -24.6, -12.6, {
            scale: 0.62,
            zone: [-27, -15, -22, -10],
          }),
        );
      }
      strollers(world, phone);
    },
  };
}

/** Orilla que sigue en una placa de hielo, cruzada por un canal angosto. */
export function plateShore(
  phone: boolean,
  own: Pick<WorldDefinition, 'palette' | 'populate'>,
): WorldDefinition {
  const mounds: Mound[] = phone
    ? [
        [9, -34, 6, 8],
        [-9, -50, 7, 8],
      ]
    : [
        [-22, -24, 7, 10],
        [24, -21, 8, 12],
        [2, -31, 6, 8],
      ];
  return {
    ...shoreFraming(phone),
    palette: own.palette,
    iceFloes: phone ? 10 : 22,
    elevation(x, z) {
      const n = roughness(x, z);
      const axis = (phone ? 8.6 : 6.5) - Math.sin(x * 0.24) * 1.5 + x * 0.05;
      const d = Math.abs(z + axis) - (phone ? 1.9 : 1.6) + (n - 0.5) * 1.3;
      const plate = d > 0 ? Math.min(d * 2 + 0.3, 3.45) : d * 1.2;
      return d > 0.6 ? moundsElevation(mounds, x, z, n, plate) : plate;
    },
    populate(world) {
      own.populate?.(world);
      world.actors.push(flock(world, phone));
      if (!phone) {
        world.actors.push(
          new Seal(world, -9, -13.4, 0.95, 0.9),
          new Walker(world, 20, -14, {
            scale: 0.62,
            zone: [12, -17, 24, -12.5],
          }),
        );
      }
      strollers(world, phone);
    },
  };
}
