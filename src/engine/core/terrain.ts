import {
  BufferGeometry,
  DataTexture,
  Float32BufferAttribute,
  FloatType,
  Mesh,
  RedFormat,
} from 'three';
import { createMaterial, STEP } from './materials';
import { clamp, lerp } from './math';

type Dot = [number, number];

/** Altura en escalones: 0 es la orilla y lo negativo queda bajo el agua. */
export type Elevation = (x: number, z: number) => number;

export interface Grid {
  x0: number;
  z0: number;
  /** Celdas a lo ancho y a lo largo. */
  nx: number;
  nz: number;
  elevation: Elevation;
}

export const CELL = 0.5;
const LEVELS = 18;

export class Terrain {
  readonly texture: DataTexture;
  readonly layers: Mesh[] = [];
  private readonly elevations: Float32Array<ArrayBuffer>;

  constructor(readonly grid: Grid) {
    const { x0, z0, nx, nz, elevation } = grid;
    this.elevations = new Float32Array((nx + 1) * (nz + 1));
    for (let j = 0; j <= nz; j++) {
      for (let i = 0; i <= nx; i++) {
        this.elevations[j * (nx + 1) + i] = elevation(
          x0 + i * CELL,
          z0 + j * CELL,
        );
      }
    }
    // El mar la usa para dibujar la profundidad y la espuma.
    this.texture = new DataTexture(
      this.elevations,
      nx + 1,
      nz + 1,
      RedFormat,
      FloatType,
    );
    this.texture.needsUpdate = true;

    for (let level = 1; level <= LEVELS; level++) {
      const vertices = this.cut(level);
      if (!vertices.length) break;
      const shape = new BufferGeometry();
      shape.setAttribute('position', new Float32BufferAttribute(vertices, 3));
      const layer = new Mesh(shape, createMaterial('earth'));
      layer.frustumCulled = false;
      this.layers.push(layer);
    }
  }

  /** Cara superior y pared de un escalón, recortadas por la curva de nivel. */
  private cut(level: number) {
    const { x0, z0, nx, nz } = this.grid;
    const v: number[] = [];
    const y = level * STEP;
    const base = level === 1 ? -0.3 : y - STEP;
    const toWorld = (p: Dot): Dot => [x0 + p[0] * CELL, z0 + p[1] * CELL];

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        // Casi todas las celdas quedan debajo del escalón o tapadas por el
        // siguiente. Se saltan antes de armar nada: son miles por nivel.
        const n0 = this.treeNode(i, j);
        const n1 = this.treeNode(i + 1, j);
        const n2 = this.treeNode(i, j + 1);
        const n3 = this.treeNode(i + 1, j + 1);
        if (Math.max(n0, n1, n2, n3) < level) continue;
        if (Math.min(n0, n1, n2, n3) >= level + 1) continue;

        const halves: Dot[][] = [
          [
            [i, j],
            [i + 1, j],
            [i, j + 1],
          ],
          [
            [i + 1, j + 1],
            [i, j + 1],
            [i + 1, j],
          ],
        ];
        for (const corners of halves) {
          const h = corners.map((p) => this.treeNode(...p));
          if (Math.max(...h) < level) continue;

          const face: Dot[] = [];
          const edge: Dot[] = [];
          for (let e = 0; e < 3; e++) {
            const s = (e + 1) % 3;
            const [a, b] = [corners[e], corners[s]];
            if (h[e] >= level) face.push(a);
            if (h[e] >= level !== h[s] >= level) {
              const q = (level - h[e]) / (h[s] - h[e]);
              const cutLine: Dot = [lerp(a[0], b[0], q), lerp(a[1], b[1], q)];
              face.push(cutLine);
              edge.push(cutLine);
            }
          }

          // Lo que tapa el escalón de encima no se dibuja.
          if (Math.min(...h) < level + 1) {
            for (let e = 1; e < face.length - 1; e++) {
              for (const p of [face[0], face[e], face[e + 1]]) {
                const [x, z] = toWorld(p);
                v.push(x, y, z);
              }
            }
          }
          if (edge.length === 2) {
            const [[ax, az], [bx, bz]] = edge.map(toWorld);
            v.push(ax, base, az, bx, base, bz, bx, y, bz);
            v.push(ax, base, az, bx, y, bz, ax, y, az);
          }
        }
      }
    }
    return v;
  }

  private treeNode(i: number, j: number) {
    const { nx, nz } = this.grid;
    return this.elevations[clamp(j, 0, nz) * (nx + 1) + clamp(i, 0, nx)];
  }

  /** Altura exacta en un punto, en escalones. */
  elevation(x: number, z: number) {
    const u = (x - this.grid.x0) / CELL;
    const v = (z - this.grid.z0) / CELL;
    const i = Math.floor(u);
    const j = Math.floor(v);
    const a = u - i;
    const b = v - j;
    return a + b < 1
      ? this.treeNode(i, j) * (1 - a - b) +
          this.treeNode(i + 1, j) * a +
          this.treeNode(i, j + 1) * b
      : this.treeNode(i + 1, j + 1) * (a + b - 1) +
          this.treeNode(i + 1, j) * (1 - b) +
          this.treeNode(i, j + 1) * (1 - a);
  }

  /** Escalón en el que se está parado; 0 es agua. */
  level(x: number, z: number) {
    return Math.max(0, Math.floor(this.elevation(x, z)));
  }

  /** Alto del suelo en unidades del mundo. */
  ground(x: number, z: number) {
    return this.level(x, z) * STEP;
  }
}
