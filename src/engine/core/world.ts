import {
  ExtrudeGeometry,
  Group,
  Mesh,
  Shape,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Object3D,
  type ShaderMaterial,
} from 'three';
import { box, mesh, withoutShadow } from './shapes';
import { lit, flat, MAX_RIPPLES } from './materials';
import { createRandom, type Random } from './math';
import type { PaletteName } from './palettes';
import { Terrain, type Grid } from './terrain';
import type { View } from './view';

/** Algo que se mueve dentro de un mundo. */
export interface Actor {
  update(dt: number, t: number): void;
  /** Tocaron la página en ese punto del suelo. */
  tap?(x: number, z: number): void;
}

/** Qué parte del mundo se ve y a qué tamaño. */
export interface Framing {
  /** Píxeles del lienzo por unidad del mundo. */
  scale: number;
  x: number;
  /** Centro sobre el suelo (vista desde arriba)… */
  z?: number;
  /** …o en altura (vista de lado). */
  y?: number;
}

export interface WorldDefinition extends Grid {
  palette: PaletteName;
  /** `ground`: desde arriba. `horizon`: con cielo y agua en corte. `cutLine`: sin mar. */
  kind?: 'ground' | 'horizon' | 'cutLine';
  /** Ángulo de la cámara, en radianes. */
  tilt?: number;
  /** Sube el umbral de las vetas de la nieve y quita las sombras de nubes. */
  smoothness: number;
  /** Trozos de hielo flotante y dónde caben. */
  iceFloes?: number;
  iceFloeScale?: number;
  /** Hasta qué profundidad pueden flotar. */
  iceFloeBackdrop?: number;
  /** Rectángulo [x0, z0, x1, z1] que debe quedar libre. */
  withoutIceFloes?: [number, number, number, number];
  /** Dónde está el faro que barre la escena con su luz. */
  lighthouse?: [number, number];
  /** Hasta 4 charcos de luz cálida, como [x, z]. */
  lamps?: [number, number][];
  /** La cámara se mueve: el lienzo lleva margen para desplazarse sin saltos. */
  movingCamera?: boolean;
  /** En celular, el terreno cambia con el ancho exacto de la página. */
  dependsOnWidth?: boolean;
  frameView(view: View, world: World): Framing;
  populate?(world: World): void;
}

const MAX_DROPS = 26;

interface Drop {
  mesh: Mesh<BufferGeometry, ShaderMaterial>;
  life: number;
  velocity: Vector3;
}

interface IceFloe {
  mesh: Mesh;
  x: number;
  z: number;
  phase: number;
}

/** Un paisaje pequeño e independiente: terreno, agua y lo que vive en él. */
export class World {
  readonly group = new Group();
  readonly terrain: Terrain;
  readonly random: Random;
  readonly ripples = Array.from(
    { length: MAX_RIPPLES },
    () => new Vector3(0, 0, -99),
  );
  readonly actors: Actor[] = [];
  /** Posición y radio del sol o del brillo; radio 0 lo apaga. */
  readonly sun = new Vector3();
  /** Cuánto sube y baja el iceberg, para que las salas lo acompañen. */
  sway = 0;
  /** En qué x va la escena de la ficha. La fija su cámara. */
  anchor = 0;
  /** De 0 (entre nubes) a 1 (despejado). */
  entrance = 1;
  lamps: [number, number][];
  time: number;

  private readonly iceFloes: IceFloe[] = [];
  private readonly droplets: Drop[] = [];
  private ripple = 0;
  private droplet = 0;
  private populated = false;

  constructor(
    readonly def: WorldDefinition,
    seed = 11,
  ) {
    this.random = createRandom(seed);
    this.lamps = def.lamps ?? [];
    this.terrain = new Terrain(def);
    this.time = this.random() * 40;
    for (const layer of this.terrain.layers) this.group.add(layer);
  }

  /**
   * Pone lo que va sobre el terreno. Aparte, para poder repartir el trabajo.
   * Dice si hizo falta.
   */
  populate() {
    if (this.populated) return false;
    this.populated = true;
    this.createIceFloes();
    this.createDrops();
    this.def.populate?.(this);
    return true;
  }

  private createIceFloes() {
    const { x0, z0, nx, nz, iceFloes = 0, iceFloeScale = 1 } = this.def;
    const { iceFloeBackdrop = -3.4, withoutIceFloes: free } = this.def;
    const { random } = this;
    const isUseful = (x: number, z: number) => {
      const h = this.terrain.elevation(x, z);
      if (h > -0.8 || h < iceFloeBackdrop) return false;
      return !(
        free &&
        x > free[0] &&
        z > free[1] &&
        x < free[2] &&
        z < free[3]
      );
    };

    for (let i = 0; i < iceFloes; i++) {
      let x: number;
      let z: number;
      let attempts = 0;
      do {
        x = x0 + 4 + random() * (nx * 0.5 - 8);
        z = z0 + 4 + random() * (nz * 0.5 - 8);
      } while (!isUseful(x, z) && attempts++ < 50);
      if (attempts >= 50) continue;

      const sides = 5 + Math.floor(random() * 3);
      const radio = (0.22 + random() * 0.45) * iceFloeScale;
      const outline = Array.from({ length: sides }, (_, k) => {
        const a = (k / sides) * 6.283;
        const d = radio * (0.65 + random() * 0.5);
        return new Vector2(Math.cos(a) * d, Math.sin(a) * d * 0.8);
      });
      const shape = new ExtrudeGeometry(new Shape(outline), {
        depth: 0.16,
        bevelEnabled: false,
      });
      shape.rotateX(-Math.PI / 2);
      const m = mesh(shape, lit('snow'), [x, 0.02, z]);
      this.group.add(m);
      this.iceFloes.push({ mesh: m, x, z, phase: random() * 6 });
    }
  }

  private createDrops() {
    const shape = box(1, 1, 1);
    for (let i = 0; i < MAX_DROPS; i++) {
      const m = withoutShadow(new Mesh(shape, flat('white', 3)));
      m.visible = false;
      this.group.add(m);
      this.droplets.push({ mesh: m, life: 0, velocity: new Vector3() });
    }
  }

  add(...objs: Object3D[]) {
    this.group.add(...objs);
  }

  /** Una onda circular en el agua. */
  rippleAt(x: number, z: number) {
    this.ripples[this.ripple++ % MAX_RIPPLES].set(x, z, this.time);
  }

  tap(x: number, z: number) {
    this.rippleAt(x, z);
    for (const actor of this.actors) actor.tap?.(x, z);
  }

  /** Gotas de agua o de nieve que saltan y caen. */
  splashAt(
    x: number,
    y: number,
    z: number,
    amount: number,
    strength = 1,
    material = flat('white', 3),
  ) {
    const { random } = this;
    for (let i = 0; i < amount; i++) {
      const droplet = this.droplets[this.droplet++ % MAX_DROPS];
      const { mesh: m } = droplet;
      m.material = material;
      m.position.set(x + (random() - 0.5) * 0.5, y, z + (random() - 0.5) * 0.5);
      m.scale.setScalar(0.1 * (0.7 + random() * 0.6));
      m.visible = true;
      droplet.life = 1;
      droplet.velocity.set(
        (random() - 0.5) * 2 * strength,
        (1 + random() * 1.7) * strength,
        (random() - 0.5) * 2 * strength,
      );
    }
  }

  /** Avanza el mundo. Con `dt` 0 lo deja en su sitio, ya terminado. */
  update(dt: number) {
    this.time += dt;
    const t = this.time;
    for (const { mesh: m, x, z, phase } of this.iceFloes) {
      m.position.set(
        x + Math.sin(t * 0.12 + phase) * 0.3,
        0.02 + Math.sin(t * 0.9 + phase) * 0.035,
        z + Math.cos(t * 0.1 + phase) * 0.2,
      );
      m.rotation.y = Math.sin(t * 0.08 + phase) * 0.4;
    }
    for (const droplet of this.droplets) {
      if (!droplet.mesh.visible) continue;
      droplet.life -= dt * 1.6;
      droplet.velocity.y -= dt * 5;
      droplet.mesh.position.addScaledVector(droplet.velocity, dt);
      droplet.mesh.visible = droplet.life > 0;
    }
    for (const actor of this.actors) actor.update(dt, t);
  }

  /** Suelta la memoria de la tarjeta gráfica. Los materiales son compartidos. */
  destroy() {
    this.group.removeFromParent();
    this.group.traverse((obj) => {
      const { geometry } = obj as Partial<Mesh>;
      if (geometry && !geometry.userData.compartida) geometry.dispose();
    });
    this.terrain.texture.dispose();
    this.actors.length = 0;
  }
}
