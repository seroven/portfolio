import type { Mesh } from 'three';
import { caja, malla, sinSombra } from '../nucleo/formas';
import { liso } from '../nucleo/materiales';
import { mezclar } from '../nucleo/matematicas';
import type { Actor, Mundo } from '../nucleo/mundo';

const vuelta = (x: number, largo: number) => ((x % largo) + largo) % largo;

interface Copo {
  malla: Mesh;
  x: number;
  y: number;
  z: number;
  rapidez: number;
}

/** Ráfagas de nieve que cruzan la lámina de lado, más fuertes por momentos. */
export class Ventisca implements Actor {
  private readonly copos: Copo[];
  private recorrido = 0;

  constructor(
    mundo: Mundo,
    cantidad: number,
    /** [x0, z0, x1, z1] */
    private readonly zona: readonly [number, number, number, number],
  ) {
    const { azar } = mundo;
    const [x0, z0, x1, z1] = zona;
    const forma = caja(1, 1, 1);
    this.copos = Array.from({ length: cantidad }, (_, i) => {
      const f = azar();
      const m = sinSombra(malla(forma, liso('hielo', i % 4 ? 1 : 3)));
      m.scale.set(0.5 + f * 1.7, 0.05 + f * 0.05, 0.07);
      m.rotation.z = -0.2;
      mundo.agregar(m);
      return {
        malla: m,
        x: mezclar(x0, x1, azar()),
        z: mezclar(z0, z1, azar()),
        y: azar() * 9,
        rapidez: 0.7 + f * 0.9,
      };
    });
  }

  actualizar(dt: number, t: number) {
    const [x0, , x1] = this.zona;
    const fuerza = 1 + 0.45 * Math.sin(t * 0.5) + 0.2 * Math.sin(t * 1.3);
    this.recorrido += dt * 13 * fuerza;
    for (const { malla: m, x, y, z, rapidez } of this.copos) {
      const q = vuelta(x - x0 + this.recorrido * rapidez, x1 - x0);
      const cae = vuelta(y - this.recorrido * rapidez * 0.2, 9);
      m.position.set(x0 + q, cae + 0.3, z + q * 0.16);
    }
  }
}

/** Viento parejo para la orilla de una ficha. */
export class Viento implements Actor {
  private readonly copos: Copo[];

  constructor(mundo: Mundo, cantidad: number) {
    const { azar } = mundo;
    const forma = caja(1, 1, 1);
    this.copos = Array.from({ length: cantidad }, (_, i) => {
      const f = azar();
      const m = sinSombra(malla(forma, liso('hielo', i % 4 ? 1 : 3)));
      m.scale.set(0.5 + f * 1.5, 0.05 + f * 0.04, 0.07);
      mundo.agregar(m);
      return {
        malla: m,
        x: azar() * 60,
        z: -24 + azar() * 30,
        y: 1.26 + azar() * 8,
        rapidez: 0.7 + f * 0.8,
      };
    });
  }

  actualizar(_dt: number, t: number) {
    for (const { malla: m, x, y, z, rapidez } of this.copos) {
      m.position.set(
        ((x + t * 11 * rapidez) % 60) - 30,
        vuelta(y - 1.26 - t * 2 * rapidez, 8) + 1.56,
        z,
      );
    }
  }
}
