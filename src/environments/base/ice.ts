import { Birds, Seal } from '../../engine/elements/animals';
import { spreadWalkers } from '../../engine/elements/walker';
import type { BaseEnvironment } from '../types';
import {
  moundsElevation,
  frameCenter,
  plateShore,
  roughness,
  type Mound,
} from './common';

const mounds: Mound[] = [
  [20, -17, 11, 13],
  [-24, -20, 9, 9],
  [27, -2, 6, 6],
  [-22, 17, 8, 6],
  [13, 19, 8, 5],
];

/** Placa blanca cruzada por un canal. Usa la paleta del día. */
export const ice: BaseEnvironment = {
  backdrop: 'snow',
  panel: () => ({
    palette: 'day',
    x0: -30,
    z0: -38,
    nx: 120,
    nz: 152,
    iceFloes: 30,
    smoothness: 0.14,
    frameView: frameCenter,
    elevation(x, z) {
      const n = roughness(x, z);
      const channel = z - 9.5 - Math.sin(x * 0.28) * 1.6 - x * 0.08;
      const d = Math.abs(channel) - 1.7 + (n - 0.5) * 1.5;
      const plate = d > 0 ? Math.min(d * 2 + 0.3, 3.45) : d * 1.2;
      return d > 0.6 ? moundsElevation(mounds, x, z, n, plate) : plate;
    },
    populate(world) {
      spreadWalkers(world, 4, [-20, 5, 20, 7.6]);
      spreadWalkers(world, 2, [-4, 13, 14, 15]);
      world.actors.push(
        new Seal(world, -12, 13.4, 1.1, 2.4),
        new Birds(world, 3, {
          from: [-32, -12],
          until: [34, -4],
          height: 7,
          duration: 18,
        }),
      );
    },
  }),
  shore: (phone) => plateShore(phone, { palette: 'day' }),
};
