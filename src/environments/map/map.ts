import { CylinderGeometry, Group, type Mesh } from 'three';
import {
  createPenguin,
  strikePose,
  type Penguin,
} from '../../engine/elements/penguin';
import { Workshop } from '../../engine/elements/workshop';
import { box, mesh } from '../../engine/core/shapes';
import { lit, STEP, flat } from '../../engine/core/materials';
import { approach, clamp, lerp, scramble } from '../../engine/core/math';
import type { Actor, WorldDefinition, World } from '../../engine/core/world';
import { PHONE_WIDTH, type View } from '../../engine/core/view';
import {
  islandsElevation,
  ISLAND_TILT,
  roughness,
  type Island,
} from '../base/common';
import { PIECES, type PieceName } from './pieces';

export interface MapData {
  /** Cambia el contorno del hielo de un mapa a otro. */
  shape: number;
  islands: {
    id: string;
    piece: PieceName;
    /** x, z. */
    place: [number, number];
    /** x y fila, contando desde arriba. */
    onPhone: [number, number];
  }[];
  /** Cada paso de la historia, con las rutas que se recorren a la vez. */
  steps: string[][][];
  /** Caminos que se ven aunque ningún paso los recorra. */
  connections?: string[][];
}

/** Medidas del mapa en la página, para ubicar los textos sobre las islas. */
export interface MapLayout {
  /** Píxeles de página por unidad del mundo. */
  unit: number;
  points: [number, number][];
  z0: number;
  ceiling: number;
  height: number;
}

const SIN = Math.sin(ISLAND_TILT);
/** Alto de cada fila en celular, en píxeles. */
const ROW = 212;
/** Del centro de una isla a su cartel, en unidades del mundo. */
const TO_LABEL = 3.1;
/** Lugar para la pieza de la primera fila, en unidades. */
const ABOVE_ISLAND = 5.7;
/** Unidades que caben a lo ancho, y píxeles que sobran arriba y abajo. */
const DESKTOP = { units: 43, maximum: 40, above: 6, below: 96 };
const PHONE = { units: 21, maximum: Infinity, above: 14, below: 78 };
/** Unidades por segundo de quien lleva los datos. */
const SPEED = 5.4;
/** Los caminos pasan por delante de las islas. */
const FRONT = 1.9;
const WATER = 0.18;
/** De la pieza a su pingüino, y hacia qué lado: mira al centro del mapa. */
const TO_PENGUIN = 2.35;
const sideOf = (x: number) => (x > 0 ? -1 : 1);

export function layoutMap(data: MapData, pageWidth: number): MapLayout {
  const phone = pageWidth <= PHONE_WIDTH;
  const { units, maximum, above, below } = phone ? PHONE : DESKTOP;
  const unit = Math.min(pageWidth / units, maximum);
  const points = data.islands.map(
    ({ place, onPhone: [x, row] }): [number, number] =>
      phone ? [x, row * (ROW / (SIN * unit))] : place,
  );
  const zs = points.map(([, z]) => z);
  const z0 = Math.min(...zs);
  const ceiling = ABOVE_ISLAND * unit + above;
  const len = (Math.max(...zs) - z0 + TO_LABEL) * SIN * unit;
  return { unit, points, z0, ceiling, height: ceiling + len + below };
}

/**
 * Lo mismo que `layoutMap`, en CSS: el alto del mapa y el lugar de cada
 * cartel. Así están en su sitio antes de la escena y al cambiar el ancho. Los
 * porcentajes son del ancho del mapa, que debe ser un contenedor (`cqw`).
 */
export function mapInCss({ islands }: MapData) {
  const n = (x: number) => Number(x.toFixed(3));
  const zs = islands.map(({ place: [, z] }) => z);
  const rows = islands.map(({ onPhone: [, row] }) => row);
  const z0 = Math.min(...zs);
  const first = Math.min(...rows);
  const width = (z: number) =>
    `calc(${n(ABOVE_ISLAND + (z - z0 + TO_LABEL) * SIN)} * var(--u) + ${DESKTOP.above}px)`;
  const phone = (row: number) =>
    `calc(${n(ABOVE_ISLAND + TO_LABEL * SIN)} * var(--u) + ${(row - first) * ROW + PHONE.above}px)`;
  const { units, maximum } = DESKTOP;
  return {
    map: [
      `--unit: min(100cqw / ${units}, ${maximum}px)`,
      `--unit-phone: 100cqw / ${PHONE.units}`,
      `--height: calc(${width(Math.max(...zs))} + ${DESKTOP.below}px)`,
      `--phone-height: calc(${phone(Math.max(...rows))} + ${PHONE.below}px)`,
    ].join('; '),
    islands: islands.map(({ place: [x, z], onPhone: [xc, row] }) =>
      [
        // La zona que se toca sube sobre la isla: el cartel de arriba gana.
        `--layer: ${1 + zs.filter((other) => other > z).length}`,
        `--x: ${x}`,
        `--y: ${width(z)}`,
        `--x-phone: ${xc}`,
        `--side: ${sideOf(x)}`,
        `--side-phone: ${sideOf(xc)}`,
        `--to-penguin: ${TO_PENGUIN}`,
        `--y-phone: ${phone(row)}`,
      ].join('; '),
    ),
  };
}

interface LiveIsland {
  group: Group;
  host: Penguin;
  x: number;
  z: number;
  ground: number;
  phase: number;
  /** De 0 a 1: cuánto participa ahora. */
  active: number;
}

interface IceFloe {
  mesh: Mesh;
  /** Avance en el camino, del id menor al mayor. */
  progress: number;
  i: number;
}

interface Route {
  ids: string[];
  points: [number, number][];
  /** Distancia recorrida al llegar a cada punto. */
  marks: number[];
  len: number;
}

const nameIt = (a: string, b: string) => [a, b].sort().join('>');

/**
 * Mapa del sistema: cada pieza es una isla y los pingüinos llevan los datos de
 * una a otra, paso a paso.
 */
export class SystemMap implements Actor {
  /** Avisa qué paso empieza, para destacar su texto. */
  onStepChange?: (step: number) => void;

  private readonly islands = new Map<string, LiveIsland>();
  private readonly paths = new Map<string, IceFloe[]>();
  private readonly workshops: Workshop[] = [];
  private carriers: { p: Penguin; x: number; z: number }[] = [];
  private world!: World;
  private routes: Route[] = [];
  private step = -1;
  private inStep = 0;
  private duration = 0;
  private wait = 0.6;

  constructor(
    private readonly data: MapData,
    /** En celular las islas dependen del ancho: si cambia, se crea otro. */
    private readonly pageWidth: number,
  ) {}

  /**
   * Salta a un paso de la historia. `finished` lo muestra ya recorrido, para
   * quien pidió menos movimiento.
   */
  goToStep(step: number, finished = false) {
    this.begin(step % this.data.steps.length);
    this.wait = 0;
    if (finished) this.inStep = this.duration;
  }

  next() {
    this.goToStep(this.step + 1);
  }

  define(): WorldDefinition {
    const { data, pageWidth } = this;
    const phone = pageWidth <= PHONE_WIDTH;
    const { points } = layoutMap(data, pageWidth);
    const zs = points.map(([, z]) => z);
    const side = phone
      ? 15
      : Math.max(...points.map(([x]) => Math.abs(x))) + 11;
    const z0 = Math.min(...zs) - 14;
    const z1 = Math.max(...zs) + 13;
    const islands = points.map(([x, z]): Island => [x, z + 0.3, 4.5, 8.6, 3.2]);
    return {
      palette: 'night',
      x0: -side,
      z0,
      nx: Math.ceil(side * 4),
      nz: Math.ceil((z1 - z0) * 2),
      iceFloes: phone ? 14 : 30,
      smoothness: 0.03,
      tilt: ISLAND_TILT,
      movingCamera: true,
      dependsOnWidth: true,
      elevation: (x, z) =>
        Math.max(
          -9,
          islandsElevation(islands, x, z, roughness(x, z, data.shape)),
        ),
      frameView: (view) => this.frameView(view),
      populate: (world) => {
        this.world = world;
        this.assemble(points);
        world.actors.push(this);
      },
    };
  }

  private frameView({ width, height, pixel, pageWidth }: View) {
    const { unit, z0, ceiling } = layoutMap(this.data, pageWidth);
    return {
      scale: width / (pageWidth / unit),
      x: 0,
      z: z0 - (ceiling - (height * pixel) / 2) / (SIN * unit),
    };
  }

  private assemble(points: [number, number][]) {
    const { world, data } = this;
    const { terrain, random } = world;
    data.islands.forEach(({ id, piece }, i) => {
      const [x, z] = points[i];
      const group = new Group();
      group.position.set(x, terrain.ground(x, z), z);
      const workshop = new Workshop(group, random, i * 3.7);
      PIECES[piece](workshop);
      this.workshops.push(workshop);

      const side = sideOf(x);
      const px = x + side * TO_PENGUIN;
      const pz = z + 0.7;
      const ground = terrain.ground(px, pz);
      const host = createPenguin({ beanie: i % 3 === 0 });
      host.group.scale.setScalar(0.82);
      host.group.position.set(px, ground, pz);
      host.group.rotation.y = -side * 0.5;
      world.add(group, host.group);
      const phase = random() * 9;
      this.islands.set(id, { group, host, x, z, ground, phase, active: 0 });
    });

    const { steps, connections = [] } = data;
    for (const route of [...steps.flat(), ...connections]) {
      route.slice(1).forEach((id, i) => this.join(route[i], id));
    }

    // Uno por ruta: si faltara alguno, su camino quedaría apagado.
    const most = Math.max(...steps.map((routes) => routes.length));
    this.carriers = Array.from({ length: most }, () => {
      const p = createPenguin({ beanie: true });
      p.group.scale.setScalar(0.92);
      p.group.visible = false;
      p.body.add(
        mesh(box(0.78, 0.62, 0.62), lit('orange'), [0, 0.6, 0.68]),
        mesh(box(0.8, 0.14, 0.64), flat('warm', 4), [0, 0.6, 0.685]),
      );
      world.add(p.group);
      return { p, x: 0, z: 0 };
    });
  }

  private island(id: string) {
    const island = this.islands.get(id);
    if (!island) throw new Error(`El mapa no tiene la isla "${id}"`);
    return island;
  }

  /** Témpanos de una isla a otra. */
  private join(from: string, until: string) {
    const name = nameIt(from, until);
    if (this.paths.has(name)) return;
    const { terrain } = this.world;
    const a = this.island(from);
    const b = this.island(until);
    const len = Math.hypot(b.x - a.x, b.z + FRONT - (a.z + FRONT));
    const total = Math.round(len / 1.3);
    const path: IceFloe[] = [];
    for (let i = 1; i < total; i++) {
      const q = i / total;
      const x = lerp(a.x, b.x, q);
      const z = lerp(a.z + FRONT, b.z + FRONT, q);
      if (terrain.level(x, z)) continue;
      const radio = 0.5 + scramble(i, len) * 0.14;
      const m = mesh(
        new CylinderGeometry(radio, radio * 0.9, 0.2, 6 + (i % 2)),
        lit('snow'),
        [x, 0.06, z],
        [0, scramble(len, i) * 3, 0],
      );
      this.world.add(m);
      path.push({ mesh: m, progress: from < until ? q : 1 - q, i });
    }
    this.paths.set(name, path);
  }

  private begin(step: number) {
    this.step = step;
    this.inStep = 0;
    this.routes = this.data.steps[step].map((ids) => {
      const points = ids.map((id): [number, number] => {
        const { x, z } = this.island(id);
        return [x, z + FRONT];
      });
      const marks = [0];
      for (let i = 1; i < points.length; i++) {
        const [ax, az] = points[i - 1];
        const [bx, bz] = points[i];
        marks.push(marks[i - 1] + Math.hypot(bx - ax, bz - az));
      }
      return { ids, points, marks, len: marks[marks.length - 1] };
    });
    const times = this.routes.map(({ len }) => len / SPEED);
    this.duration = Math.max(2.8, ...times) + 1;
    for (const path of this.paths.values()) {
      for (const iceFloe of path) iceFloe.mesh.material = lit('snow');
    }
    for (const { ids } of this.routes) this.island(ids[0]).active = 1;
    this.onStepChange?.(step);
  }

  update(dt: number, t: number) {
    for (const workshop of this.workshops) workshop.update(dt, t);
    if (dt) this.advance(dt);
    this.carriers.forEach((_, i) => this.carryAlong(i, dt, t));

    for (const path of this.paths.values()) {
      for (const { mesh: m, i } of path) {
        m.position.y = 0.06 + Math.sin(t * 1.3 + i) * 0.05;
      }
    }
    for (const [id, island] of this.islands) this.moveIsland(id, island, dt, t);
    this.lightActive();
  }

  private advance(dt: number) {
    if (this.step < 0) {
      this.wait -= dt;
      if (this.wait < 0) this.begin(0);
      return;
    }
    this.inStep += dt;
    if (this.inStep > this.duration) {
      this.begin((this.step + 1) % this.data.steps.length);
    }
  }

  /** Mueve a quien lleva los datos de la ruta `n`. */
  private carryAlong(n: number, dt: number, t: number) {
    const carrier = this.carriers[n];
    const { group } = carrier.p;
    const route = this.routes.at(n);
    group.visible = !!route;
    if (!route) return;
    const { terrain, random } = this.world;
    const { ids, points, marks, len } = route;

    if (points.length < 2) {
      // El paso ocurre en una sola isla: se queda trabajando ahí.
      const [x, z] = points[0];
      group.position.set(x + 1.2, terrain.ground(x, z), z);
      group.rotation.y = 0.2;
      strikePose(carrier.p, t, 'work');
      this.island(ids[0]).active = 1;
      return;
    }

    const travelled = Math.min(len, Math.max(0, this.inStep - 0.35) * SPEED);
    const arrived = travelled >= len;
    let i = 1;
    while (i < marks.length - 1 && travelled > marks[i]) i++;
    const [ax, az] = points[i - 1];
    const [bx, bz] = points[i];
    const stretch = marks[i] - marks[i - 1];
    const q = clamp((travelled - marks[i - 1]) / stretch);
    const x = lerp(ax, bx, q);
    const z = lerp(az, bz, q);
    const ux = (bx - ax) / stretch;
    const uz = (bz - az) / stretch;

    // Promedia el suelo de atrás y adelante para no subir de golpe.
    const step = 0.45;
    const ground = (d: number) =>
      terrain.level(x + ux * d, z + uz * d) * STEP || WATER;
    const y = (ground(-step) + ground(0) + ground(step)) / 3;
    const walks = travelled > 0 && !arrived;
    const leap = Math.abs(Math.sin((travelled / 1.3) * Math.PI)) * 0.42;
    group.position.set(x, y + (walks ? leap : 0), z);
    group.rotation.y = arrived ? 0.15 : Math.atan2(ux, uz);
    strikePose(carrier.p, t, walks ? 'carry' : 'still');
    if (walks && !terrain.level(x, z) && random() < dt * 2) {
      this.world.rippleAt(x, z);
    }
    carrier.x = x;
    carrier.z = z;

    // El camino ya recorrido se enciende.
    for (let m = 1; m <= i; m++) {
      const [a, b] = [ids[m - 1], ids[m]];
      const until = m < i ? 1 : q;
      for (const iceFloe of this.paths.get(nameIt(a, b)) ?? []) {
        const progress = a < b ? iceFloe.progress : 1 - iceFloe.progress;
        if (progress <= until + 0.02) iceFloe.mesh.material = flat('warm', 3);
      }
    }
    for (let m = 1; m < marks.length; m++) {
      if (travelled >= marks[m] - 0.6) this.island(ids[m]).active = 1;
    }
  }

  private moveIsland(id: string, island: LiveIsland, dt: number, t: number) {
    if (!this.routes.some(({ ids }) => ids.includes(id))) {
      island.active = Math.max(0, island.active - dt * 2);
    }
    const { active, host, phase, group, ground } = island;
    strikePose(host, t, 'still', phase);
    const leap = Math.abs(Math.sin(t * 6 + phase)) * 0.32;
    host.group.position.y = ground + (active > 0.5 ? leap : 0);
    const q = dt ? approach(dt, 9) : 1;
    group.scale.setScalar(lerp(group.scale.x, 1 + active * 0.06, q));
  }

  /** Charcos de luz bajo las islas activas y, si sobran, bajo los cargadores. */
  private lightActive() {
    const activeIslands = [...this.islands.values()].filter(
      (o) => o.active > 0.4,
    );
    this.world.lamps = [
      ...activeIslands.map(({ x, z }): [number, number] => [x, z + 1.2]),
      ...this.carriers
        .filter(({ p }) => p.group.visible)
        .map(({ x, z }): [number, number] => [x, z]),
    ].slice(0, 4);
  }
}
