import { Group } from 'three';
import { putCabin, putLighthouse } from '../../engine/elements/help';
import { Walker, spreadWalkers } from '../../engine/elements/walker';
import { Row } from '../../engine/elements/row';
import { Workshop } from '../../engine/elements/workshop';
import { Blizzard, Wind } from '../../engine/elements/blizzard';
import { noise, ease } from '../../engine/core/math';
import type { BaseEnvironment } from '../types';
import { coast, openShore } from './common';

/** Tormenta de nieve con un faro que la barre y una fila hacia la cabaña. */
export const blizzard: BaseEnvironment = {
  backdrop: 'sea',
  panel: (phone) => {
    const lighthouse: [number, number] = phone ? [6.4, -23] : [15, -7.6];
    return coast({
      palette: 'blizzard',
      lighthouse,
      lamps: phone ? [] : [[15, 7.4]],
      edge: (x) =>
        0.4 + noise(x * 0.35, 14) * 2.4 - (phone ? 0 : ease(6, 16, x) * 2.5),
      islands: phone
        ? [
            [6.4, -23, 3.4, 6, 3.2],
            [-7, -31, 3, 4, 3],
          ]
        : [
            [15, -8, 4.2, 8, 3.2],
            [3, -24, 3, 4.6, 3],
            [-27, -14, 3.4, 5, 3.4],
          ],
      populate(world) {
        const { terrain, actors } = world;
        const workshop = new Workshop(world.group, world.random);
        const [x, z] = lighthouse;
        const tower = new Group();
        tower.position.set(x, terrain.ground(x, z), z);
        world.add(tower);
        putLighthouse(tower, workshop.animate);

        if (!phone) {
          const cabin = new Group();
          cabin.position.set(15.2, terrain.ground(15, 3.6), 3.6);
          cabin.rotation.y = -0.35;
          world.add(cabin);
          putCabin(cabin, workshop.animate);
          actors.push(
            new Walker(world, 15.4, 5.9, {
              scale: 0.78,
              turn: -1.4,
              beanie: true,
            }),
          );
        }
        actors.push(
          workshop,
          new Row(world, phone ? 5 : 8, {
            from: phone ? -13 : -24,
            until: phone ? 13 : 13.6,
            z: (x) => (phone ? 5.2 : 7.1 + Math.sin(x * 0.3) * 0.35),
          }),
          new Blizzard(
            world,
            phone ? 46 : 120,
            phone ? [-14, -34, 14, 24] : [-28, -24, 28, 16],
          ),
        );
        spreadWalkers(world, 2, [-14, 2.6, 2, 5]);
      },
    });
  },
  shore: (phone) =>
    openShore(phone, {
      palette: 'blizzard',
      populate: (world) => {
        world.actors.push(new Wind(world, phone ? 16 : 44));
      },
    }),
};
