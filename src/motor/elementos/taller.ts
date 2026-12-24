import { Group, type BufferGeometry, type ShaderMaterial } from 'three';
import { caja, malla, type Trio } from '../nucleo/formas';
import { con } from '../nucleo/materiales';
import type { Azar } from '../nucleo/matematicas';
import type { Actor } from '../nucleo/mundo';
import type { NombreMaterial } from '../nucleo/paletas';
import { crearPinguino, posar, type Gesto, type Pinguino } from './pinguino';

type Animacion = (t: number, dt: number) => void;

export interface OpcionesPinguino {
  gorro?: boolean;
  /** Caja que lleva en las alas. */
  carga?: NombreMaterial;
  /** Va y vuelve entre estas dos x. */
  ruta?: readonly [number, number];
}

interface Integrante {
  p: Pinguino;
  gesto: Gesto;
  fase: number;
  ruta?: readonly [number, number];
}

/**
 * Ayuda a armar una escena pieza por pieza. Sus funciones se pueden sacar por
 * separado: `const { poner, animar } = taller`.
 */
export class Taller implements Actor {
  private readonly animaciones: Animacion[] = [];
  private readonly elenco: Integrante[] = [];

  constructor(
    readonly raiz: Group,
    readonly azar: Azar,
    /** Segundos de adelanto, para que dos piezas iguales no vayan a la par. */
    private readonly desfase = 0,
  ) {}

  /** Agrega una pieza en su lugar. */
  poner = (
    forma: BufferGeometry,
    material: ShaderMaterial,
    x: number,
    y: number,
    z: number,
    giro?: Trio,
  ) => {
    const pieza = malla(forma, material, [x, y, z], giro);
    this.raiz.add(pieza);
    return pieza;
  };

  /** Crea un grupo vacío para mover varias piezas juntas. */
  agrupar = (x: number, y: number, z: number, giro = 0) => {
    const grupo = new Group();
    grupo.position.set(x, y, z);
    grupo.rotation.y = giro;
    this.raiz.add(grupo);
    return grupo;
  };

  /** Repite algo en cada cuadro. `t` es el tiempo del mundo y `dt` lo que avanzó. */
  animar = (animacion: Animacion) => {
    this.animaciones.push(animacion);
  };

  /** Pingüino con un papel fijo. */
  pinguino = (
    x: number,
    y: number,
    z: number,
    escala: number,
    gesto: Gesto,
    giro: number,
    { gorro, carga, ruta }: OpcionesPinguino = {},
  ) => {
    const p = crearPinguino({ gorro });
    p.grupo.scale.setScalar(escala);
    p.grupo.position.set(x, y, z);
    p.grupo.rotation.y = giro;
    this.raiz.add(p.grupo);
    if (carga) {
      p.cuerpo.add(malla(caja(0.62, 0.5, 0.5), con(carga), [0, 0.55, 0.62]));
    }
    this.elenco.push({ p, gesto, ruta, fase: this.azar() * 9 });
    return p;
  };

  actualizar(dt: number, t: number) {
    for (const animacion of this.animaciones) {
      animacion(t + this.desfase, dt);
    }
    for (const { p, gesto, fase, ruta } of this.elenco) {
      if (ruta) {
        const [a, b] = ruta;
        const largo = b - a;
        const q = ((t * 0.9 + fase * 2) / largo) % 2;
        p.grupo.position.x = q < 1 ? a + q * largo : b - (q - 1) * largo;
        p.grupo.rotation.y = q < 1 ? 1.35 : -1.35;
      }
      posar(p, t, gesto, fase);
    }
  }
}
