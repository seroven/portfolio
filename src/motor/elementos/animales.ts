import { ConeGeometry, Group, Mesh, TorusGeometry } from 'three';
import { bola, malla, triangulos, type Trio } from '../nucleo/formas';
import { con, liso } from '../nucleo/materiales';
import { mezclar } from '../nucleo/matematicas';
import type { Actor, Mundo } from '../nucleo/mundo';

const RECTO: Trio = [0, 0, 0];

/** Foca echada que levanta la cabeza y mueve la cola. */
export class Foca implements Actor {
  private readonly grupo = new Group();
  private readonly cabeza = new Group();
  private readonly cola: Mesh;
  private readonly fase: number;

  constructor(mundo: Mundo, x: number, z: number, escala = 1, giro = 0.6) {
    const { grupo, cabeza } = this;
    grupo.position.set(x, mundo.terreno.suelo(x, z), z);
    grupo.rotation.y = giro;
    grupo.scale.setScalar(escala);
    mundo.agregar(grupo);
    this.fase = mundo.azar() * 9;

    const roca = con('roca');
    this.cola = malla(bola, roca, [0, 0.24, -1.05], RECTO, [0.22, 0.16, 0.4]);
    grupo.add(
      malla(bola, roca, [0, 0.36, -0.1], RECTO, [0.46, 0.38, 1.05]),
      this.cola,
      cabeza,
    );
    cabeza.position.set(0, 0.55, 0.72);
    cabeza.add(
      malla(bola, roca, [0, 0.12, 0.1], RECTO, [0.31, 0.3, 0.36]),
      malla(bola, liso('roca', 4), [0, 0.05, 0.38], RECTO, [0.17, 0.12, 0.12]),
      malla(bola, liso('negro', 0), [0, 0.1, 0.49], RECTO, [0.06, 0.05, 0.04]),
    );
    for (const s of [-1, 1]) {
      grupo.add(
        malla(
          bola,
          roca,
          [s * 0.16, 0.18, -1.42],
          [0, s * 0.5, 0],
          [0.12, 0.06, 0.26],
        ),
        malla(
          bola,
          roca,
          [s * 0.46, 0.12, 0.3],
          [0, s * 0.9, 0],
          [0.12, 0.06, 0.32],
        ),
      );
      cabeza.add(
        malla(
          bola,
          liso('negro', 0),
          [s * 0.15, 0.2, 0.36],
          RECTO,
          [0.05, 0.06, 0.04],
        ),
      );
    }
  }

  actualizar(_dt: number, t: number) {
    const T = t + this.fase;
    const s = T % 11;
    this.cabeza.rotation.set(
      s < 4 ? -0.45 * Math.sin((s / 4) * Math.PI) : 0.1,
      s > 5 && s < 8 ? 0.6 : Math.sin(T * 0.5) * 0.2,
      0,
    );
    this.cola.rotation.x = s > 8.4 && s < 10 ? Math.sin(T * 9) * 0.25 : 0;
    this.grupo.scale.y = this.grupo.scale.x * (1 + Math.sin(T * 1.8) * 0.025);
  }
}

interface Ruta {
  desde: readonly [number, number];
  hasta: readonly [number, number];
  alto: number;
  /** Segundos que tarda en cruzar. */
  duracion: number;
}

/** Bandada que cruza la escena una y otra vez. */
export class Aves implements Actor {
  private readonly aves: { grupo: Group; izquierda: Mesh; derecha: Mesh }[];

  constructor(
    mundo: Mundo,
    cantidad: number,
    private readonly ruta: Ruta,
  ) {
    const blanco = con('blanco');
    this.aves = Array.from({ length: cantidad }, () => {
      const grupo = new Group();
      const izquierda = malla(
        triangulos([0, 0, 0.16], [0, 0, -0.16], [-0.95, 0.05, -0.12]),
        blanco,
      );
      const derecha = malla(
        triangulos([0, 0, 0.16], [0.95, 0.05, -0.12], [0, 0, -0.16]),
        blanco,
      );
      const cuerpo = malla(bola, blanco, RECTO, RECTO, [0.09, 0.08, 0.3]);
      grupo.add(izquierda, derecha, cuerpo);
      mundo.agregar(grupo);
      return { grupo, izquierda, derecha };
    });
  }

  actualizar(_dt: number, t: number) {
    const { desde, hasta, alto, duracion } = this.ruta;
    const [x0, z0] = desde;
    const [x1, z1] = hasta;
    this.aves.forEach(({ grupo, izquierda, derecha }, i) => {
      const q = ((t + i * 1.1 + (i % 2) * 0.4) / duracion) % 1;
      const aleteo = Math.sin(t * 9 + i * 2) * 0.6;
      grupo.position.set(
        mezclar(x0, x1, q),
        alto + Math.sin(t * 0.8 + i) * 0.5 + (i % 3) * 0.4,
        mezclar(z0, z1, q) + ((i % 3) - 1) * 1.3 + Math.sin(t * 0.4 + i) * 0.6,
      );
      grupo.rotation.y = Math.atan2(x1 - x0, z1 - z0);
      izquierda.rotation.z = -aleteo - 0.1;
      derecha.rotation.z = aleteo + 0.1;
    });
  }
}

/** Ballena que asoma el lomo cada cierto tiempo. */
export class Ballena implements Actor {
  private readonly grupo = new Group();

  constructor(
    private readonly mundo: Mundo,
    private readonly x: number,
    private readonly z: number,
    direccion: 1 | -1 = 1,
    /** Segundos entre una salida y otra. */
    private readonly pausa = 17,
  ) {
    this.grupo.add(
      malla(new TorusGeometry(1.35, 0.34, 6, 16, 1.9), con('negro')),
      malla(
        new ConeGeometry(0.2, 0.5, 4),
        con('negro'),
        [-0.55, 1.62, 0],
        [0, 0, 0.7],
      ),
    );
    this.grupo.position.set(x, -0.95, z);
    this.grupo.rotation.y = direccion > 0 ? 0.2 : Math.PI - 0.2;
    mundo.agregar(this.grupo);
  }

  actualizar(dt: number, t: number) {
    const { mundo, x, z } = this;
    const q = (t + 5) % this.pausa;
    this.grupo.visible = q < 4.2;
    this.grupo.rotation.z = 1.5 - q * 0.95;
    if (q > 1 && q < 3.4 && mundo.azar() < dt * 2) {
      mundo.ondear(x + (mundo.azar() - 0.5) * 2, z);
    }
    if (q > 1.6 && q < 1.6 + dt) mundo.salpicar(x, 0.7, z, 9, 1.3);
  }
}
