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
import { caja, malla, sinSombra } from './formas';
import { con, liso, MAX_ONDAS } from './materiales';
import { crearAzar, type Azar } from './matematicas';
import type { NombrePaleta } from './paletas';
import { Terreno, type Rejilla } from './terreno';
import type { Vista } from './vista';

/** Algo que se mueve dentro de un mundo. */
export interface Actor {
  actualizar(dt: number, t: number): void;
  /** Tocaron la página en ese punto del suelo. */
  tocar?(x: number, z: number): void;
}

/** Qué parte del mundo se ve y a qué tamaño. */
export interface Encuadre {
  /** Píxeles del lienzo por unidad del mundo. */
  escala: number;
  x: number;
  /** Centro sobre el suelo (vista desde arriba)… */
  z?: number;
  /** …o en altura (vista de lado). */
  y?: number;
}

export interface DefinicionMundo extends Rejilla {
  paleta: NombrePaleta;
  /** `suelo`: desde arriba. `horizonte`: con cielo y agua en corte. `corte`: sin mar. */
  tipo?: 'suelo' | 'horizonte' | 'corte';
  /** Ángulo de la cámara, en radianes. */
  inclinacion?: number;
  /** Sube el umbral de las vetas de la nieve y quita las sombras de nubes. */
  lisura: number;
  /** Trozos de hielo flotante y dónde caben. */
  tempanos?: number;
  escalaTempanos?: number;
  /** Hasta qué profundidad pueden flotar. */
  fondoTempanos?: number;
  /** Rectángulo [x0, z0, x1, z1] que debe quedar libre. */
  sinTempanos?: [number, number, number, number];
  /** Dónde está el faro que barre la escena con su luz. */
  faro?: [number, number];
  /** Hasta 4 charcos de luz cálida, como [x, z]. */
  lamparas?: [number, number][];
  /** La cámara se mueve: el lienzo lleva margen para desplazarse sin saltos. */
  camaraMovil?: boolean;
  /** En celular, el terreno cambia con el ancho exacto de la página. */
  dependeDelAncho?: boolean;
  encuadrar(vista: Vista, mundo: Mundo): Encuadre;
  poblar?(mundo: Mundo): void;
}

const MAX_GOTAS = 26;

interface Gota {
  malla: Mesh<BufferGeometry, ShaderMaterial>;
  vida: number;
  velocidad: Vector3;
}

interface Tempano {
  malla: Mesh;
  x: number;
  z: number;
  fase: number;
}

/** Un paisaje pequeño e independiente: terreno, agua y lo que vive en él. */
export class Mundo {
  readonly grupo = new Group();
  readonly terreno: Terreno;
  readonly azar: Azar;
  readonly ondas = Array.from(
    { length: MAX_ONDAS },
    () => new Vector3(0, 0, -99),
  );
  readonly actores: Actor[] = [];
  /** Posición y radio del sol o del brillo; radio 0 lo apaga. */
  readonly sol = new Vector3();
  /** Cuánto sube y baja el iceberg, para que las salas lo acompañen. */
  balanceo = 0;
  /** En qué x va la escena de la ficha. La fija su cámara. */
  ancla = 0;
  /** De 0 (entre nubes) a 1 (despejado). */
  entrada = 1;
  lamparas: [number, number][];
  tiempo: number;

  private readonly tempanos: Tempano[] = [];
  private readonly gotas: Gota[] = [];
  private onda = 0;
  private gota = 0;
  private poblado = false;

  constructor(
    readonly def: DefinicionMundo,
    semilla = 11,
  ) {
    this.azar = crearAzar(semilla);
    this.lamparas = def.lamparas ?? [];
    this.terreno = new Terreno(def);
    this.tiempo = this.azar() * 40;
    for (const capa of this.terreno.capas) this.grupo.add(capa);
  }

  /**
   * Pone lo que va sobre el terreno. Aparte, para poder repartir el trabajo.
   * Dice si hizo falta.
   */
  poblar() {
    if (this.poblado) return false;
    this.poblado = true;
    this.crearTempanos();
    this.crearGotas();
    this.def.poblar?.(this);
    return true;
  }

  private crearTempanos() {
    const { x0, z0, nx, nz, tempanos = 0, escalaTempanos = 1 } = this.def;
    const { fondoTempanos = -3.4, sinTempanos: libre } = this.def;
    const { azar } = this;
    const sirve = (x: number, z: number) => {
      const h = this.terreno.altura(x, z);
      if (h > -0.8 || h < fondoTempanos) return false;
      return !(
        libre &&
        x > libre[0] &&
        z > libre[1] &&
        x < libre[2] &&
        z < libre[3]
      );
    };

    for (let i = 0; i < tempanos; i++) {
      let x: number;
      let z: number;
      let intentos = 0;
      do {
        x = x0 + 4 + azar() * (nx * 0.5 - 8);
        z = z0 + 4 + azar() * (nz * 0.5 - 8);
      } while (!sirve(x, z) && intentos++ < 50);
      if (intentos >= 50) continue;

      const lados = 5 + Math.floor(azar() * 3);
      const radio = (0.22 + azar() * 0.45) * escalaTempanos;
      const contorno = Array.from({ length: lados }, (_, k) => {
        const a = (k / lados) * 6.283;
        const d = radio * (0.65 + azar() * 0.5);
        return new Vector2(Math.cos(a) * d, Math.sin(a) * d * 0.8);
      });
      const forma = new ExtrudeGeometry(new Shape(contorno), {
        depth: 0.16,
        bevelEnabled: false,
      });
      forma.rotateX(-Math.PI / 2);
      const m = malla(forma, con('nieve'), [x, 0.02, z]);
      this.grupo.add(m);
      this.tempanos.push({ malla: m, x, z, fase: azar() * 6 });
    }
  }

  private crearGotas() {
    const forma = caja(1, 1, 1);
    for (let i = 0; i < MAX_GOTAS; i++) {
      const m = sinSombra(new Mesh(forma, liso('blanco', 3)));
      m.visible = false;
      this.grupo.add(m);
      this.gotas.push({ malla: m, vida: 0, velocidad: new Vector3() });
    }
  }

  agregar(...objetos: Object3D[]) {
    this.grupo.add(...objetos);
  }

  /** Una onda circular en el agua. */
  ondear(x: number, z: number) {
    this.ondas[this.onda++ % MAX_ONDAS].set(x, z, this.tiempo);
  }

  tocar(x: number, z: number) {
    this.ondear(x, z);
    for (const actor of this.actores) actor.tocar?.(x, z);
  }

  /** Gotas de agua o de nieve que saltan y caen. */
  salpicar(
    x: number,
    y: number,
    z: number,
    cantidad: number,
    fuerza = 1,
    material = liso('blanco', 3),
  ) {
    const { azar } = this;
    for (let i = 0; i < cantidad; i++) {
      const gota = this.gotas[this.gota++ % MAX_GOTAS];
      const { malla: m } = gota;
      m.material = material;
      m.position.set(x + (azar() - 0.5) * 0.5, y, z + (azar() - 0.5) * 0.5);
      m.scale.setScalar(0.1 * (0.7 + azar() * 0.6));
      m.visible = true;
      gota.vida = 1;
      gota.velocidad.set(
        (azar() - 0.5) * 2 * fuerza,
        (1 + azar() * 1.7) * fuerza,
        (azar() - 0.5) * 2 * fuerza,
      );
    }
  }

  /** Avanza el mundo. Con `dt` 0 lo deja en su sitio, ya terminado. */
  actualizar(dt: number) {
    this.tiempo += dt;
    const t = this.tiempo;
    for (const { malla: m, x, z, fase } of this.tempanos) {
      m.position.set(
        x + Math.sin(t * 0.12 + fase) * 0.3,
        0.02 + Math.sin(t * 0.9 + fase) * 0.035,
        z + Math.cos(t * 0.1 + fase) * 0.2,
      );
      m.rotation.y = Math.sin(t * 0.08 + fase) * 0.4;
    }
    for (const gota of this.gotas) {
      if (!gota.malla.visible) continue;
      gota.vida -= dt * 1.6;
      gota.velocidad.y -= dt * 5;
      gota.malla.position.addScaledVector(gota.velocidad, dt);
      gota.malla.visible = gota.vida > 0;
    }
    for (const actor of this.actores) actor.actualizar(dt, t);
  }

  /** Suelta la memoria de la tarjeta gráfica. Los materiales son compartidos. */
  destruir() {
    this.grupo.removeFromParent();
    this.grupo.traverse((objeto) => {
      const { geometry } = objeto as Partial<Mesh>;
      if (geometry && !geometry.userData.compartida) geometry.dispose();
    });
    this.terreno.textura.dispose();
    this.actores.length = 0;
  }
}
