import {
  BufferGeometry,
  DataTexture,
  Float32BufferAttribute,
  FloatType,
  Mesh,
  RedFormat,
} from 'three';
import { crearMaterial, ESCALON } from './materiales';
import { limitar, mezclar } from './matematicas';

type Punto = [number, number];

/** Altura en escalones: 0 es la orilla y lo negativo queda bajo el agua. */
export type Altura = (x: number, z: number) => number;

export interface Rejilla {
  x0: number;
  z0: number;
  /** Celdas a lo ancho y a lo largo. */
  nx: number;
  nz: number;
  altura: Altura;
}

export const CELDA = 0.5;
const NIVELES = 18;

export class Terreno {
  readonly textura: DataTexture;
  readonly capas: Mesh[] = [];
  private readonly alturas: Float32Array<ArrayBuffer>;

  constructor(readonly rejilla: Rejilla) {
    const { x0, z0, nx, nz, altura } = rejilla;
    this.alturas = new Float32Array((nx + 1) * (nz + 1));
    for (let j = 0; j <= nz; j++) {
      for (let i = 0; i <= nx; i++) {
        this.alturas[j * (nx + 1) + i] = altura(x0 + i * CELDA, z0 + j * CELDA);
      }
    }
    // El mar la usa para dibujar la profundidad y la espuma.
    this.textura = new DataTexture(
      this.alturas,
      nx + 1,
      nz + 1,
      RedFormat,
      FloatType,
    );
    this.textura.needsUpdate = true;

    for (let nivel = 1; nivel <= NIVELES; nivel++) {
      const vertices = this.cortar(nivel);
      if (!vertices.length) break;
      const forma = new BufferGeometry();
      forma.setAttribute('position', new Float32BufferAttribute(vertices, 3));
      const capa = new Mesh(forma, crearMaterial('tierra'));
      capa.frustumCulled = false;
      this.capas.push(capa);
    }
  }

  /** Cara superior y pared de un escalón, recortadas por la curva de nivel. */
  private cortar(nivel: number) {
    const { x0, z0, nx, nz } = this.rejilla;
    const v: number[] = [];
    const y = nivel * ESCALON;
    const base = nivel === 1 ? -0.3 : y - ESCALON;
    const aMundo = (p: Punto): Punto => [x0 + p[0] * CELDA, z0 + p[1] * CELDA];

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        // Casi todas las celdas quedan debajo del escalón o tapadas por el
        // siguiente. Se saltan antes de armar nada: son miles por nivel.
        const n0 = this.nodo(i, j);
        const n1 = this.nodo(i + 1, j);
        const n2 = this.nodo(i, j + 1);
        const n3 = this.nodo(i + 1, j + 1);
        if (Math.max(n0, n1, n2, n3) < nivel) continue;
        if (Math.min(n0, n1, n2, n3) >= nivel + 1) continue;

        const mitades: Punto[][] = [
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
        for (const esquinas of mitades) {
          const h = esquinas.map((p) => this.nodo(...p));
          if (Math.max(...h) < nivel) continue;

          const cara: Punto[] = [];
          const borde: Punto[] = [];
          for (let e = 0; e < 3; e++) {
            const s = (e + 1) % 3;
            const [a, b] = [esquinas[e], esquinas[s]];
            if (h[e] >= nivel) cara.push(a);
            if (h[e] >= nivel !== h[s] >= nivel) {
              const q = (nivel - h[e]) / (h[s] - h[e]);
              const corte: Punto = [
                mezclar(a[0], b[0], q),
                mezclar(a[1], b[1], q),
              ];
              cara.push(corte);
              borde.push(corte);
            }
          }

          // Lo que tapa el escalón de encima no se dibuja.
          if (Math.min(...h) < nivel + 1) {
            for (let e = 1; e < cara.length - 1; e++) {
              for (const p of [cara[0], cara[e], cara[e + 1]]) {
                const [x, z] = aMundo(p);
                v.push(x, y, z);
              }
            }
          }
          if (borde.length === 2) {
            const [[ax, az], [bx, bz]] = borde.map(aMundo);
            v.push(ax, base, az, bx, base, bz, bx, y, bz);
            v.push(ax, base, az, bx, y, bz, ax, y, az);
          }
        }
      }
    }
    return v;
  }

  private nodo(i: number, j: number) {
    const { nx, nz } = this.rejilla;
    return this.alturas[limitar(j, 0, nz) * (nx + 1) + limitar(i, 0, nx)];
  }

  /** Altura exacta en un punto, en escalones. */
  altura(x: number, z: number) {
    const u = (x - this.rejilla.x0) / CELDA;
    const v = (z - this.rejilla.z0) / CELDA;
    const i = Math.floor(u);
    const j = Math.floor(v);
    const a = u - i;
    const b = v - j;
    return a + b < 1
      ? this.nodo(i, j) * (1 - a - b) +
          this.nodo(i + 1, j) * a +
          this.nodo(i, j + 1) * b
      : this.nodo(i + 1, j + 1) * (a + b - 1) +
          this.nodo(i + 1, j) * (1 - b) +
          this.nodo(i, j + 1) * (1 - a);
  }

  /** Escalón en el que se está parado; 0 es agua. */
  nivel(x: number, z: number) {
    return Math.max(0, Math.floor(this.altura(x, z)));
  }

  /** Alto del suelo en unidades del mundo. */
  suelo(x: number, z: number) {
    return this.nivel(x, z) * ESCALON;
  }
}
