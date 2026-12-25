import { noise } from '../../engine/core/math';
import { Birds, Whale, Seal } from '../../engine/elements/animals';
import { spreadWalkers } from '../../engine/elements/walker';
import type { BaseEnvironment } from '../types';
import { coast, openShore } from './common';

/** Costa de día, con témpanos, una foca y una ballena. */
export const day: BaseEnvironment = {
  backdrop: 'sea',
  panel: () =>
    coast({
      palette: 'day',
      edge: (x) => Math.sin(x * 0.25) * 0.8 + noise(x * 0.4, 3) * 1.6,
      islands: [
        [17, -17, 4, 6, 4],
        [13, -29, 3, 4.4, 3],
        [24, -6, 3.4, 5, 3.4],
        [-27, -13, 3.4, 4, 2.6],
      ],
      populate(world) {
        spreadWalkers(world, 6, [-19, 2.4, 19, 8]);
        world.actors.push(
          new Seal(world, 16.6, -16.4, 1.1, 0.5),
          new Whale(world, 3, -11, 1, 15),
          new Birds(world, 3, {
            from: [30, -20],
            until: [-32, -10],
            height: 6,
            duration: 19,
          }),
        );
      },
    }),
  shore: (phone) => openShore(phone, { palette: 'day' }),
};
