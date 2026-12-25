import { Group } from 'three';
import { Birds } from '../engine/elements/animals';
import { Walker } from '../engine/elements/walker';
import {
  createPenguin,
  strikePose,
  type Penguin,
} from '../engine/elements/penguin';
import { Workshop } from '../engine/elements/workshop';
import { box } from '../engine/core/shapes';
import { lit, flat } from '../engine/core/materials';
import { clamp, lerp, bounce } from '../engine/core/math';
import type { Actor, WorldDefinition, World } from '../engine/core/world';
import type { View } from '../engine/core/view';
import {
  islandsElevation,
  lightUp,
  ISLAND_TILT,
  roughness,
  type Island,
} from './base/common';
import { FLOOR } from './shore';
import type { ProjectScene } from './types';

const COS = Math.cos(ISLAND_TILT);
const SIN = Math.sin(ISLAND_TILT);
/** La pantalla: 16:10 vista desde la cámara. */
const SCREEN = { width: 14, height: 14 / 1.6 / COS, y: 2.2, z: -4.6 };

/** Alturas ya proyectadas, en unidades del mundo. */
const HEIGHTS = {
  above: (SCREEN.y + SCREEN.height + 1.1) * COS - SCREEN.z * SIN,
  ceiling: (SCREEN.y + SCREEN.height) * COS - SCREEN.z * SIN,
  below: -6.2 * SIN,
};

/** De pie, a partir de este ancho la pantalla le deja sitio a la lista. */
const PORTRAIT = { from: 480, list: 460, minimum: 640 };

/** En un celular acostado: alto de la barra, lo que queda libre y el centro. */
const LANDSCAPE = { above: 66, free: 84, width: 0.45, center: 0.74 };

/**
 * Las mismas cuentas de `frameView`, en CSS: la pantalla está en su sitio
 * antes de que exista la escena, o para siempre si no hay WebGL.
 */
export const screenInCss = () => {
  const { above, ceiling, below } = HEIGHTS;
  const n = (x: number) => Number(x.toFixed(3));
  return {
    unit: `min(100vw / 25.5, (100svh - 150px) / ${n(above - below)})`,
    above: `calc(50svh + 28px - ${n(ceiling - (above + below) / 2)} * var(--u))`,
    landscapeUnit: `min(${LANDSCAPE.width * 100}vw / ${SCREEN.width}, (100svh - ${LANDSCAPE.free}px) / ${n(SCREEN.height * COS)})`,
    aboveLandscape: `${LANDSCAPE.above}px`,
    portraitUnit: `min(100vw / 15.8, (max(100svh, ${PORTRAIT.minimum}px) - ${PORTRAIT.list}px) / ${n(above - ceiling + SCREEN.height * COS)})`,
    abovePhone: `calc(92px + ${n(above - ceiling)} * var(--u))`,
    width: SCREEN.width,
    height: n(SCREEN.height * COS),
  };
};

export interface Rectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Escort {
  group: Group;
  workshop: Workshop;
  scene: ProjectScene;
  /** Lo que este proyecto le pone al público: solo se ve cuando está elegido. */
  job: Group['children'];
  progress: number;
}

/**
 * El autocine: pantalla de hielo y público. Es uno solo; al elegir otro
 * proyecto cambian los detalles alrededor.
 */
export class Cinema implements Actor {
  /** Dónde queda la pantalla, en píxeles de página. Ahí va el video. */
  screen: Rectangle = { x: 0, y: 0, width: 0, height: 0 };

  /** De 0 a 1, cuánto se acercó la cámara hasta que la pantalla ocupa `goal`. */
  zoomIn = 0;
  goal: Rectangle = { x: 0, y: 0, width: 1, height: 1 };

  private readonly audience: { p: Penguin; phase: number }[] = [];
  private readonly escorts = new Map<string, Escort>();
  private world: World | null = null;
  private leap = 9;
  private lights!: Workshop;

  constructor(
    private readonly scenes: Record<string, ProjectScene>,
    private chosenId: string,
    private readonly phone: boolean,
  ) {}

  /** Cambia de proyecto. El público salta y brotan los detalles nuevos. */
  choose(id: string) {
    if (id === this.chosenId) return;
    this.chosenId = id;
    this.leap = 0;
    this.prepare(id);
  }

  define(): WorldDefinition {
    const islands: Island[] = [
      [0, 1.8, 13.2, 26, 3.45],
      [-23, 13, 4, 6, 4],
      [21, -14, 3.6, 5, 3],
      [19, 17, 3, 5, 3],
    ];
    return {
      palette: 'night',
      x0: -34,
      z0: -34,
      nx: 136,
      nz: 128,
      iceFloes: this.phone ? 22 : 46,
      iceFloeScale: 1.2,
      smoothness: 0.03,
      tilt: ISLAND_TILT,
      movingCamera: true,
      lamps: [lightUp([0, 0])],
      elevation: (x, z) =>
        Math.max(-9, islandsElevation(islands, x, z, roughness(x, z))),
      frameView: (view) => this.frameView(view),
      populate: (world) => {
        this.world = world;
        this.assembleRoom(world);
        this.prepare(this.chosenId);
        world.actors.push(
          this,
          new Birds(world, 3, {
            from: [-34, -4],
            until: [36, -10],
            height: 10,
            duration: 29,
          }),
          new Walker(world, -15, 9, {
            zone: [-22, 2, -13, 20],
            nothing: true,
          }),
          new Walker(world, 16, 8, {
            scale: 0.75,
            zone: [13, 0, 24, 20],
            nothing: true,
          }),
        );
      },
    };
  }

  private assembleRoom(world: World) {
    const root = new Group();
    root.position.y = FLOOR;
    world.add(root);
    const { width, height, y, z } = SCREEN;
    const workshop = new Workshop(root, world.random);
    const { put, animate } = workshop;
    this.lights = workshop;

    // La pantalla de hielo y sus soportes.
    const above = y + height - FLOOR;
    put(
      box(width + 0.9, height + 1.1, 0.5),
      lit('black'),
      0,
      y + height / 2 - FLOOR,
      z - 0.3,
    );
    put(box(width + 1.3, 0.3, 0.7), lit('ice'), 0, above + 0.75, z - 0.3);
    for (const s of [-1, 1]) {
      put(box(0.5, y + 1, 0.5), lit('ice'), s * (width / 2 - 1), 0.2, z - 0.35);
      put(
        box(0.4, height * 0.8, 0.4),
        lit('ice'),
        s * (width / 2 - 1.2),
        height * 0.36,
        z - 1.9,
        [-0.32, 0, 0],
      );
    }
    // Focos que corren por el borde de arriba.
    for (let i = 0; i < 13; i++) {
      const spotlight = put(
        box(0.28, 0.28, 0.28),
        flat('warm', 4),
        (i - 6) * (width / 12.4),
        above + 1.05,
        z - 0.05,
      );
      animate((t) => {
        const tone = (Math.floor(t * 3) + i) % 3 ? 4 : 2;
        spotlight.material = flat('warm', tone);
      });
    }

    // Dos filas de público, de espaldas.
    const seats = this.phone ? 4 : 5;
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < seats - j; i++) {
        const x = (i - (seats - 1 - j) / 2) * 2.5;
        const backdrop = 1.7 + j * 2.5;
        put(box(1.5, 0.36, 0.8), lit('ice'), x, 0.18, backdrop);
        const p = createPenguin({ beanie: (i + j * 3) % 4 === 0 });
        p.group.scale.setScalar(0.84);
        p.group.position.set(x, 0.34, backdrop);
        p.group.rotation.y = Math.PI - x * 0.02;
        root.add(p.group);
        this.audience.push({ p, phase: world.random() * 9 });
      }
    }
  }

  /** Arma los detalles de un proyecto la primera vez que se elige. */
  private prepare(id: string) {
    const { world } = this;
    const scene = this.scenes[id];
    if (!world || !scene || this.escorts.has(id)) return;
    const group = new Group();
    group.position.y = FLOOR;
    world.add(group);
    const workshop = new Workshop(group, world.random);
    const audience = this.audience.map(({ p }) => p);
    const before = audience.map((p) => p.group.children.length);
    scene.cinema(
      Object.assign(workshop, {
        audience,
        phone: this.phone,
        edge: this.phone ? 6.4 : 7.6,
      }),
    );
    const job = audience.flatMap((p, i) => p.group.children.slice(before[i]));
    this.escorts.set(id, { group, workshop, scene, job, progress: 0 });
  }

  update(dt: number, t: number) {
    this.leap += dt;
    this.lights.update(dt, t);
    for (const [id, a] of this.escorts) {
      const isActive = id === this.chosenId;
      const shift = isActive ? dt / 0.42 : -dt / 0.2;
      a.progress = dt ? clamp(a.progress + shift) : Number(isActive);
      a.group.visible = a.progress > 0.01;
      const height = isActive ? bounce(a.progress) : a.progress;
      a.group.scale.y = Math.max(0.001, height);
      for (const piece of a.job) piece.visible = isActive;
      if (a.group.visible) a.workshop.update(dt, t);
    }

    const { audienceSways } = this.scenes[this.chosenId];
    this.audience.forEach(({ p, phase }, i) => {
      strikePose(p, t, 'still', phase);
      const q = (this.leap - i * 0.05) / 0.22 - 1;
      p.group.position.y = 0.34 + clamp(1 - Math.abs(q)) * 0.7;
      p.group.rotation.z = audienceSways
        ? Math.sin(t * 3 + (i % 2) * 0.5) * 0.16
        : 0;
    });
  }

  private frameView(view: View) {
    const { width, height, pixel, landscape, narrow, pageWidth } = view;
    const { width: w, height: h } = SCREEN;
    const { above, ceiling, below } = HEIGHTS;
    let scale = narrow
      ? width / 15.8
      : Math.min(width / 25.5, (height - 150 / pixel) / (above - below));
    if (narrow && pageWidth > PORTRAIT.from) {
      const free =
        (height - PORTRAIT.list / pixel) / (above - ceiling + h * COS);
      scale = Math.min(scale, free);
    }
    let center = narrow
      ? above - (height / 2 - 92 / pixel) / scale
      : (above + below) / 2 + 28 / pixel / scale;
    let x = narrow ? 0 : (-0.185 * width) / scale;

    if (landscape) {
      scale = Math.min(
        (width * LANDSCAPE.width) / w,
        (height - LANDSCAPE.free / pixel) / (h * COS),
      );
      center = ceiling - (height / 2 - LANDSCAPE.above / pixel) / scale;
      x = ((0.5 - LANDSCAPE.center) * width) / scale;
    }

    const { zoomIn: k, goal } = this;
    if (k) {
      // Hacia dónde va el centro de la pantalla, en píxeles de página.
      const middle = (above: number) => above - (h * COS) / 2;
      const [halfX, halfY] = [pageWidth / 2, (height * pixel) / 2];
      const before = scale * pixel;
      const atX = lerp(halfX - x * before, goal.x + goal.width / 2, k);
      const atY = lerp(
        halfY - (middle(ceiling) - center) * before,
        goal.y + goal.height / 2,
        k,
      );
      scale = lerp(scale, goal.width / w / pixel, k);
      x = (halfX - atX) / (scale * pixel);
      center = middle(ceiling) + (atY - halfY) / (scale * pixel);
    }

    const unit = scale * pixel;
    this.screen = {
      x: pageWidth / 2 + (-w / 2 - x) * unit,
      y: (height * pixel) / 2 - (ceiling - center) * unit,
      width: w * unit,
      height: h * COS * unit,
    };
    return { scale, x, z: -center / SIN };
  }
}
