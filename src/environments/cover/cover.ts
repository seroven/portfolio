import { Group } from 'three';
import { Birds } from '../../engine/elements/animals';
import { Workshop } from '../../engine/elements/workshop';
import { clamp, lerp, ease } from '../../engine/core/math';
import type { Actor, WorldDefinition, World } from '../../engine/core/world';
import { pointer } from '../../engine/core/pointer';
import type { View } from '../../engine/core/view';
import { islandsElevation, roughness, type Island } from '../base/common';
import { Journey } from '../journey';
import { putData } from './data';
import { putDeployment } from './deployment';
import {
  TIP_FLOOR,
  roomFloor,
  putDuct,
  putIce,
  putLamps,
  ROOMS,
} from './structure';
import { putFlock, putBalloon, putSeaLife } from './wildlife';
import { putAIRoom } from './ai';
import { putTip } from './tip';
import { putServers } from './servers';

const TILT = 0.2;
/** Parada bajo el iceberg, con la bandada. */
const BACKDROP = 6;

/** Un viaje guiado: la cámara va de una toma a otra sin pasar por las demás. */
export interface Shortcut {
  from: number;
  until: number;
}

/** Alto visible, punto del mundo y en qué parte del lienzo cae (0 a 1). */
type Shot = readonly [
  height: number,
  x: number,
  y: number,
  atX: number,
  atY: number,
];

function chooseShot(stop: number, inColumn: boolean, proportion: number): Shot {
  if (stop === BACKDROP) {
    return [inColumn ? 14.5 / proportion : 20, 0, -23.4, 0.5, 0.5];
  }
  if (inColumn) {
    if (stop === 0) return [19.5 / proportion, -0.6, 0, 0.5, 0.735];
    if (stop === 1) return [11 / proportion, 1.7, 2.6, 0.5, 0.33];
    return [12.6 / proportion, 0, roomFloor(stop - 2) + 1.45, 0.5, 0.33];
  }
  if (stop === 0) {
    return [Math.max(30, 22.5 / proportion), -0.4, 0, 0.5, 0.815];
  }
  if (stop === 1) return [13.4, 1.5, 2.7, 0.735, 0.66];
  return [13.8, 0.1, roomFloor(stop - 2) + 1.45, 0.735, 0.5];
}

const lerpShots = (a: Shot, b: Shot, q: number): Shot => [
  a[0] * Math.pow(b[0] / a[0], q),
  lerp(a[1], b[1], q),
  lerp(a[2], b[2], q),
  lerp(a[3], b[3], q),
  lerp(a[4], b[4], q),
];

/**
 * El inicio: un iceberg en corte donde cada sala es una capa del sistema.
 * El scroll baja la cámara cambiando `goal`, de 0 a 6.
 */
export class Cover extends Journey implements Actor {
  private readonly iceberg = new Group();
  private readonly workshops: Workshop[] = [];
  private world: World | null = null;
  private shot: Shot | null = null;
  private shortcut: (Shortcut & { exit: Shot | null }) | null = null;
  private entering = false;
  private hurried = false;
  /** Parada por la que va la cámara, ya con sus pausas. Mueve los textos. */
  progress = 0;

  /** Empieza entre las nubes y baja hasta el iceberg. */
  enter() {
    if (!this.world) return;
    this.world.entrance = 0;
    this.entering = true;
  }

  /** Las nubes ya se abrieron lo bastante para mostrar el nombre. */
  get clear() {
    return !this.world || this.world.entrance > 0.62;
  }

  /** El visitante no quiere esperar: las nubes se abren enseguida. */
  skipEntrance() {
    this.hurried = true;
  }

  /**
   * Empieza un viaje guiado, o lo termina con `null`. Si se sale de la
   * portada, parte de la toma en la que está la cámara.
   */
  goDirectly(shortcut: Shortcut | null, fromHere = false) {
    this.guided = !!shortcut;
    this.shortcut = shortcut && {
      ...shortcut,
      exit: fromHere ? this.shot : null,
    };
  }

  define(): WorldDefinition {
    const islands: Island[] = [
      [-19, -12.5, 3.6, 5, 3.4],
      [21, -11.5, 4, 6, 4.4],
      [36, -13, 4, 6, 4],
    ];
    return {
      palette: 'day',
      kind: 'horizon',
      x0: -46,
      z0: -20,
      nx: 180,
      nz: 34,
      iceFloes: 16,
      iceFloeBackdrop: -9,
      smoothness: 0.12,
      tilt: TILT,
      movingCamera: true,
      elevation: (x, z) =>
        Math.max(-9, islandsElevation(islands, x, z, roughness(x, z))),
      frameView: (view, world) => this.frameView(view, world),
      populate: (world) => {
        this.world = world;
        this.assemble(world);
        world.actors.push(
          this,
          new Birds(world, 3, {
            from: [-40, -7],
            until: [36, -13],
            height: 8,
            duration: 26,
          }),
        );
      },
    };
  }

  private assemble(world: World) {
    world.add(this.iceberg);
    const createWorkshop = (y = 0) => {
      const root = new Group();
      root.position.y = y;
      this.iceberg.add(root);
      const workshop = new Workshop(root, world.random);
      this.workshops.push(workshop);
      return workshop;
    };
    putIce(createWorkshop(), this);
    putTip(createWorkshop(TIP_FLOOR), this);
    [putServers, putAIRoom, putData, putDeployment].forEach((putRoom, i) => {
      const workshop = createWorkshop(roomFloor(i));
      putRoom(workshop);
      putLamps(workshop, ROOMS[i]);
    });
    const around = createWorkshop();
    putFlock(around, this);
    putDuct(around, this);
    putBalloon(around);
    putSeaLife(around);
  }

  update(dt: number, t: number) {
    const { world } = this;
    if (!world) return;
    this.advance(dt);
    if (this.entering) {
      // Si ya bajaron con el scroll, la entrada se apura.
      const duration = this.hurried ? 0.4 : this.goal > 0.03 ? 0.9 : 2.5;
      world.entrance = dt ? Math.min(1, world.entrance + dt / duration) : 1;
      this.entering = world.entrance < 1;
    }
    for (const workshop of this.workshops) workshop.update(dt, t);
    world.sway = Math.sin(t * 0.55) * 0.07;
    this.iceberg.position.y = world.sway;
    const leaves = ease(0.35, 1, world.entrance);
    world.sun.set(
      2 - pointer.x * 0.8,
      lerp(-2.6, 1.1, leaves) - this.step * 1.5,
      3.9,
    );
  }

  private frameView({ width, height, inColumn }: View, { entrance }: World) {
    const proportion = width / height;
    const step = clamp(this.step, 0, BACKDROP);
    const i = Math.min(BACKDROP - 1, Math.floor(step));
    const q = ease(0.12, 0.88, step - i);
    this.progress = i + q;
    const shotAt = (stop: number) => {
      const before = Math.min(BACKDROP - 1, Math.floor(stop));
      return lerpShots(
        chooseShot(before, inColumn, proportion),
        chooseShot(before + 1, inColumn, proportion),
        ease(0.12, 0.88, stop - before),
      );
    };
    let shot = shotAt(step);
    if (this.shortcut) {
      const { from, until, exit } = this.shortcut;
      const progress = clamp((step - from) / (until - from || 1));
      shot = lerpShots(exit ?? shotAt(from), shotAt(until), progress);
    }
    this.shot = shot;

    // En la entrada la cámara se acerca desde lejos.
    const arrives = 1 - Math.pow(1 - entrance, 2.6);
    const far = Math.pow(inColumn ? 2.5 : 3.1, 1 - arrives);
    const [shotHeight, x, y, atX, atFinalY] = shot;
    const visible = shotHeight * far;
    const atY = lerp(0.6, atFinalY, arrives);
    return {
      scale: height / visible,
      x:
        x -
        (atX - 0.5) * visible * proportion +
        pointer.x * (inColumn ? 0 : 0.5),
      y: y + ((atY - 0.5) * visible) / Math.cos(TILT),
    };
  }
}
