import { noise, ease } from '../../engine/core/math';
import { Birds, Whale, Seal } from '../../engine/elements/animals';
import { spreadWalkers } from '../../engine/elements/walker';
import type { BaseEnvironment } from '../types';
import { coast, openShore } from './common';

/** Costa al atardecer, con una bandada grande. */
export const sunset: BaseEnvironment = {
  backdrop: 'sea',
  panel: () =>
    coast({
      palette: 'sunset',
      edge: (x) => -1.5 + ease(4, 20, x) * -5 + noise(x * 0.35, 8) * 1.8,
      islands: [
        [-27, -15, 4, 6, 4],
        [11, -23, 3, 4.6, 3],
        [21, -17, 4, 7, 4.6],
      ],
      populate(world) {
        spreadWalkers(world, 6, [-18, 2.4, 19, 8]);
        world.actors.push(
          new Birds(world, 6, {
            from: [-32, -4],
            until: [34, -16],
            height: 6,
            duration: 16,
          }),
          new Whale(world, 4, -13, -1, 16),
          new Seal(world, 20.6, -16.4, 1.1, 0.4),
        );
      },
    }),
  shore: (phone) => openShore(phone, { palette: 'sunset' }),
};
