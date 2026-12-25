import { Group } from 'three';
import { Birds, Whale, Seal } from '../engine/elements/animals';
import { putCabin, putLighthouse, putTicket } from '../engine/elements/help';
import { Walker } from '../engine/elements/walker';
import { Row } from '../engine/elements/row';
import { createNote } from '../engine/elements/note';
import { putHelmet } from '../engine/elements/penguin';
import { createRobot } from '../engine/elements/robot';
import { Workshop } from '../engine/elements/workshop';
import { Blizzard } from '../engine/elements/blizzard';
import { lit } from '../engine/core/materials';
import type { WorldDefinition, World } from '../engine/core/world';
import type { PaletteName } from '../engine/core/palettes';
import { PIECES, type PieceName } from '../environments/map/pieces';

type Put = (world: World, workshop: Workshop) => void;

/** Cada elemento, solo sobre una placa de hielo con agua alrededor. */
const items: Record<string, Put> = {
  'Pingüino: gestos': (_world, { penguin }) => {
    penguin(-4.5, 0, 0, 1.4, 'still', 0);
    penguin(-2.2, 0, 0, 1.4, 'walk', 0.5);
    penguin(0, 0, 0, 1.4, 'work', 0, { beanie: true });
    penguin(2.2, 0, 0, 1.4, 'carry', -0.5, { cargo: 'orange' });
    putTicket(penguin(4.5, 0, 0, 1.4, 'carry', 0));
    putHelmet(penguin(0, 0, 3, 1.4, 'still', 0));
  },
  'Pingüino: paseo y nado': (world) => {
    for (const x of [-3, 0, 3]) {
      world.actors.push(
        new Walker(world, x, 0, { zone: [-9, -7, 9, 7], nothing: true }),
      );
    }
  },
  Seal: (world) => {
    world.actors.push(new Seal(world, 0, 0, 1.8));
  },
  Birds: (world) => {
    const route = { height: 3, duration: 8 };
    world.actors.push(
      new Birds(world, 5, { from: [-12, 0], until: [12, -2], ...route }),
    );
  },
  Whale: (world) => {
    world.actors.push(new Whale(world, 0, 7.5, 1, 6));
  },
  Faro: (_world, { root, animate }) => putLighthouse(root, animate),
  Cabaña: (_world, { root, animate }) => putCabin(root, animate),
  'Fila con tickets': (world) => {
    const z = () => 0;
    world.actors.push(new Row(world, 5, { from: -6, until: 6, z }));
  },
  Robot: (_world, { root, animate }) => {
    const robot = createRobot();
    robot.scale.setScalar(2);
    root.add(robot);
    animate((t) => (robot.rotation.y = Math.sin(t * 0.7) * 0.6));
  },
  Nota: (_world, { group }) => {
    const musicNote = group(0, 1, 0);
    musicNote.scale.setScalar(3);
    musicNote.add(createNote(lit('orange')));
  },
  Blizzard: (world) => {
    world.actors.push(new Blizzard(world, 60, [-14, -10, 14, 10]));
  },
};

for (const [name, put] of Object.entries(PIECES)) {
  items[`Isla: ${name as PieceName}`] = (_world, workshop) => put(workshop);
}

export const ITEMS = items;

const FLOOR = 1.26;

export function defineItem(
  name: string,
  palette: PaletteName,
): WorldDefinition {
  return {
    palette,
    x0: -16,
    z0: -16,
    nx: 64,
    nz: 64,
    iceFloes: 8,
    smoothness: 0.05,
    elevation: (x, z) => {
      const shore = 1 - Math.hypot(x / 8, z / 5);
      return Math.max(-9, Math.min(shore * 9, 3.45));
    },
    frameView: ({ width, height }) => ({
      scale: Math.min(width / 20, height / 14),
      x: 0,
      z: -1,
    }),
    populate(world) {
      const root = new Group();
      root.position.y = FLOOR;
      world.add(root);
      const workshop = new Workshop(root, world.random);
      items[name]?.(world, workshop);
      world.actors.push(workshop);
    },
  };
}
