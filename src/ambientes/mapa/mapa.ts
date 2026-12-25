import { CylinderGeometry, Group, type Mesh } from 'three';
import {
  crearPinguino,
  posar,
  type Pinguino,
} from '../../motor/elementos/pinguino';
import { Taller } from '../../motor/elementos/taller';
import { caja, malla } from '../../motor/nucleo/formas';
import { con, ESCALON, liso } from '../../motor/nucleo/materiales';
import {
  acercar,
  limitar,
  mezclar,
  revolver,
} from '../../motor/nucleo/matematicas';
import type { Actor, DefinicionMundo, Mundo } from '../../motor/nucleo/mundo';
import { ANCHO_CELULAR, type Vista } from '../../motor/nucleo/vista';
import {
  alturaIslas,
  INCLINACION_ISLA,
  rugosidad,
  type Isla,
} from '../base/comun';
import { PIEZAS, type NombrePieza } from './piezas';

export interface DatosMapa {
  /** Cambia el contorno del hielo de un mapa a otro. */
  forma: number;
  islas: {
    id: string;
    pieza: NombrePieza;
    /** x, z. */
    lugar: [number, number];
    /** x y fila, contando desde arriba. */
    enCelular: [number, number];
  }[];
  /** Cada paso de la historia, con las rutas que se recorren a la vez. */
  pasos: string[][][];
  /** Caminos que se ven aunque ningún paso los recorra. */
  uniones?: string[][];
}

/** Medidas del mapa en la página, para ubicar los textos sobre las islas. */
export interface TrazoMapa {
  /** Píxeles de página por unidad del mundo. */
  unidad: number;
  puntos: [number, number][];
  z0: number;
  techo: number;
  alto: number;
}

const SEN = Math.sin(INCLINACION_ISLA);
/** Alto de cada fila en celular, en píxeles. */
const FILA = 212;
/** Del centro de una isla a su cartel, en unidades del mundo. */
const HASTA_CARTEL = 3.1;
/** Lugar para la pieza de la primera fila, en unidades. */
const SOBRE_ISLA = 5.7;
/** Unidades que caben a lo ancho, y píxeles que sobran arriba y abajo. */
const COMPUTADORA = { unidades: 43, maximo: 40, arriba: 6, abajo: 96 };
const CELULAR = { unidades: 21, maximo: Infinity, arriba: 14, abajo: 78 };
/** Unidades por segundo de quien lleva los datos. */
const RAPIDEZ = 5.4;
/** Los caminos pasan por delante de las islas. */
const FRENTE = 1.9;
const AGUA = 0.18;
/** De la pieza a su pingüino, y hacia qué lado: mira al centro del mapa. */
const HASTA_PINGUINO = 2.35;
const ladoDe = (x: number) => (x > 0 ? -1 : 1);

export function trazarMapa(datos: DatosMapa, anchoPagina: number): TrazoMapa {
  const celular = anchoPagina <= ANCHO_CELULAR;
  const { unidades, maximo, arriba, abajo } = celular ? CELULAR : COMPUTADORA;
  const unidad = Math.min(anchoPagina / unidades, maximo);
  const puntos = datos.islas.map(
    ({ lugar, enCelular: [x, fila] }): [number, number] =>
      celular ? [x, fila * (FILA / (SEN * unidad))] : lugar,
  );
  const zs = puntos.map(([, z]) => z);
  const z0 = Math.min(...zs);
  const techo = SOBRE_ISLA * unidad + arriba;
  const largo = (Math.max(...zs) - z0 + HASTA_CARTEL) * SEN * unidad;
  return { unidad, puntos, z0, techo, alto: techo + largo + abajo };
}

/**
 * Lo mismo que `trazarMapa`, en CSS: el alto del mapa y el lugar de cada
 * cartel. Así están en su sitio antes de la escena y al cambiar el ancho. Los
 * porcentajes son del ancho del mapa, que debe ser un contenedor (`cqw`).
 */
export function mapaEnCss({ islas }: DatosMapa) {
  const n = (x: number) => Number(x.toFixed(3));
  const zs = islas.map(({ lugar: [, z] }) => z);
  const filas = islas.map(({ enCelular: [, fila] }) => fila);
  const z0 = Math.min(...zs);
  const primera = Math.min(...filas);
  const ancho = (z: number) =>
    `calc(${n(SOBRE_ISLA + (z - z0 + HASTA_CARTEL) * SEN)} * var(--u) + ${COMPUTADORA.arriba}px)`;
  const celular = (fila: number) =>
    `calc(${n(SOBRE_ISLA + HASTA_CARTEL * SEN)} * var(--u) + ${(fila - primera) * FILA + CELULAR.arriba}px)`;
  const { unidades, maximo } = COMPUTADORA;
  return {
    mapa: [
      `--unidad: min(100cqw / ${unidades}, ${maximo}px)`,
      `--unidad-celular: 100cqw / ${CELULAR.unidades}`,
      `--alto: calc(${ancho(Math.max(...zs))} + ${COMPUTADORA.abajo}px)`,
      `--alto-celular: calc(${celular(Math.max(...filas))} + ${CELULAR.abajo}px)`,
    ].join('; '),
    islas: islas.map(({ lugar: [x, z], enCelular: [xc, fila] }) =>
      [
        // La zona que se toca sube sobre la isla: el cartel de arriba gana.
        `--capa: ${1 + zs.filter((otra) => otra > z).length}`,
        `--x: ${x}`,
        `--y: ${ancho(z)}`,
        `--x-celular: ${xc}`,
        `--lado: ${ladoDe(x)}`,
        `--lado-celular: ${ladoDe(xc)}`,
        `--hasta-pinguino: ${HASTA_PINGUINO}`,
        `--y-celular: ${celular(fila)}`,
      ].join('; '),
    ),
  };
}

interface IslaViva {
  grupo: Group;
  anfitrion: Pinguino;
  x: number;
  z: number;
  suelo: number;
  fase: number;
  /** De 0 a 1: cuánto participa ahora. */
  activa: number;
}

interface Tempano {
  malla: Mesh;
  /** Avance en el camino, del id menor al mayor. */
  avance: number;
  i: number;
}

interface Ruta {
  ids: string[];
  puntos: [number, number][];
  /** Distancia recorrida al llegar a cada punto. */
  marcas: number[];
  largo: number;
}

const nombrar = (a: string, b: string) => [a, b].sort().join('>');

/**
 * Mapa del sistema: cada pieza es una isla y los pingüinos llevan los datos de
 * una a otra, paso a paso.
 */
export class Mapa implements Actor {
  /** Avisa qué paso empieza, para destacar su texto. */
  alCambiarPaso?: (paso: number) => void;

  private readonly islas = new Map<string, IslaViva>();
  private readonly caminos = new Map<string, Tempano[]>();
  private readonly talleres: Taller[] = [];
  private cargadores: { p: Pinguino; x: number; z: number }[] = [];
  private mundo!: Mundo;
  private rutas: Ruta[] = [];
  private paso = -1;
  private enPaso = 0;
  private duracion = 0;
  private espera = 0.6;

  constructor(
    private readonly datos: DatosMapa,
    /** En celular las islas dependen del ancho: si cambia, se crea otro. */
    private readonly anchoPagina: number,
  ) {}

  /**
   * Salta a un paso de la historia. `terminado` lo muestra ya recorrido, para
   * quien pidió menos movimiento.
   */
  irAPaso(paso: number, terminado = false) {
    this.empezar(paso % this.datos.pasos.length);
    this.espera = 0;
    if (terminado) this.enPaso = this.duracion;
  }

  siguiente() {
    this.irAPaso(this.paso + 1);
  }

  definir(): DefinicionMundo {
    const { datos, anchoPagina } = this;
    const celular = anchoPagina <= ANCHO_CELULAR;
    const { puntos } = trazarMapa(datos, anchoPagina);
    const zs = puntos.map(([, z]) => z);
    const lado = celular
      ? 15
      : Math.max(...puntos.map(([x]) => Math.abs(x))) + 11;
    const z0 = Math.min(...zs) - 14;
    const z1 = Math.max(...zs) + 13;
    const islas = puntos.map(([x, z]): Isla => [x, z + 0.3, 4.5, 8.6, 3.2]);
    return {
      paleta: 'noche',
      x0: -lado,
      z0,
      nx: Math.ceil(lado * 4),
      nz: Math.ceil((z1 - z0) * 2),
      tempanos: celular ? 14 : 30,
      lisura: 0.03,
      inclinacion: INCLINACION_ISLA,
      camaraMovil: true,
      dependeDelAncho: true,
      altura: (x, z) =>
        Math.max(-9, alturaIslas(islas, x, z, rugosidad(x, z, datos.forma))),
      encuadrar: (vista) => this.encuadrar(vista),
      poblar: (mundo) => {
        this.mundo = mundo;
        this.armar(puntos);
        mundo.actores.push(this);
      },
    };
  }

  private encuadrar({ ancho, alto, pixel, anchoPagina }: Vista) {
    const { unidad, z0, techo } = trazarMapa(this.datos, anchoPagina);
    return {
      escala: ancho / (anchoPagina / unidad),
      x: 0,
      z: z0 - (techo - (alto * pixel) / 2) / (SEN * unidad),
    };
  }

  private armar(puntos: [number, number][]) {
    const { mundo, datos } = this;
    const { terreno, azar } = mundo;
    datos.islas.forEach(({ id, pieza }, i) => {
      const [x, z] = puntos[i];
      const grupo = new Group();
      grupo.position.set(x, terreno.suelo(x, z), z);
      const taller = new Taller(grupo, azar, i * 3.7);
      PIEZAS[pieza](taller);
      this.talleres.push(taller);

      const lado = ladoDe(x);
      const px = x + lado * HASTA_PINGUINO;
      const pz = z + 0.7;
      const suelo = terreno.suelo(px, pz);
      const anfitrion = crearPinguino({ gorro: i % 3 === 0 });
      anfitrion.grupo.scale.setScalar(0.82);
      anfitrion.grupo.position.set(px, suelo, pz);
      anfitrion.grupo.rotation.y = -lado * 0.5;
      mundo.agregar(grupo, anfitrion.grupo);
      const fase = azar() * 9;
      this.islas.set(id, { grupo, anfitrion, x, z, suelo, fase, activa: 0 });
    });

    const { pasos, uniones = [] } = datos;
    for (const ruta of [...pasos.flat(), ...uniones]) {
      ruta.slice(1).forEach((id, i) => this.unir(ruta[i], id));
    }

    this.cargadores = [0, 1].map(() => {
      const p = crearPinguino({ gorro: true });
      p.grupo.scale.setScalar(0.92);
      p.grupo.visible = false;
      p.cuerpo.add(
        malla(caja(0.78, 0.62, 0.62), con('naranja'), [0, 0.6, 0.68]),
        malla(caja(0.8, 0.14, 0.64), liso('calido', 4), [0, 0.6, 0.685]),
      );
      mundo.agregar(p.grupo);
      return { p, x: 0, z: 0 };
    });
  }

  private isla(id: string) {
    const isla = this.islas.get(id);
    if (!isla) throw new Error(`El mapa no tiene la isla "${id}"`);
    return isla;
  }

  /** Témpanos de una isla a otra. */
  private unir(desde: string, hasta: string) {
    const nombre = nombrar(desde, hasta);
    if (this.caminos.has(nombre)) return;
    const { terreno } = this.mundo;
    const a = this.isla(desde);
    const b = this.isla(hasta);
    const largo = Math.hypot(b.x - a.x, b.z + FRENTE - (a.z + FRENTE));
    const total = Math.round(largo / 1.3);
    const camino: Tempano[] = [];
    for (let i = 1; i < total; i++) {
      const q = i / total;
      const x = mezclar(a.x, b.x, q);
      const z = mezclar(a.z + FRENTE, b.z + FRENTE, q);
      if (terreno.nivel(x, z)) continue;
      const radio = 0.5 + revolver(i, largo) * 0.14;
      const m = malla(
        new CylinderGeometry(radio, radio * 0.9, 0.2, 6 + (i % 2)),
        con('nieve'),
        [x, 0.06, z],
        [0, revolver(largo, i) * 3, 0],
      );
      this.mundo.agregar(m);
      camino.push({ malla: m, avance: desde < hasta ? q : 1 - q, i });
    }
    this.caminos.set(nombre, camino);
  }

  private empezar(paso: number) {
    this.paso = paso;
    this.enPaso = 0;
    this.rutas = this.datos.pasos[paso].map((ids) => {
      const puntos = ids.map((id): [number, number] => {
        const { x, z } = this.isla(id);
        return [x, z + FRENTE];
      });
      const marcas = [0];
      for (let i = 1; i < puntos.length; i++) {
        const [ax, az] = puntos[i - 1];
        const [bx, bz] = puntos[i];
        marcas.push(marcas[i - 1] + Math.hypot(bx - ax, bz - az));
      }
      return { ids, puntos, marcas, largo: marcas[marcas.length - 1] };
    });
    const tiempos = this.rutas.map(({ largo }) => largo / RAPIDEZ);
    this.duracion = Math.max(2.8, ...tiempos) + 1;
    for (const camino of this.caminos.values()) {
      for (const tempano of camino) tempano.malla.material = con('nieve');
    }
    for (const { ids } of this.rutas) this.isla(ids[0]).activa = 1;
    this.alCambiarPaso?.(paso);
  }

  actualizar(dt: number, t: number) {
    for (const taller of this.talleres) taller.actualizar(dt, t);
    if (dt) this.avanzar(dt);
    this.cargadores.forEach((_, i) => this.llevar(i, dt, t));

    for (const camino of this.caminos.values()) {
      for (const { malla: m, i } of camino) {
        m.position.y = 0.06 + Math.sin(t * 1.3 + i) * 0.05;
      }
    }
    for (const [id, isla] of this.islas) this.moverIsla(id, isla, dt, t);
    this.alumbrarActivas();
  }

  private avanzar(dt: number) {
    if (this.paso < 0) {
      this.espera -= dt;
      if (this.espera < 0) this.empezar(0);
      return;
    }
    this.enPaso += dt;
    if (this.enPaso > this.duracion) {
      this.empezar((this.paso + 1) % this.datos.pasos.length);
    }
  }

  /** Mueve a quien lleva los datos de la ruta `n`. */
  private llevar(n: number, dt: number, t: number) {
    const cargador = this.cargadores[n];
    const { grupo } = cargador.p;
    const ruta = this.rutas.at(n);
    grupo.visible = !!ruta;
    if (!ruta) return;
    const { terreno, azar } = this.mundo;
    const { ids, puntos, marcas, largo } = ruta;

    if (puntos.length < 2) {
      // El paso ocurre en una sola isla: se queda trabajando ahí.
      const [x, z] = puntos[0];
      grupo.position.set(x + 1.2, terreno.suelo(x, z), z);
      grupo.rotation.y = 0.2;
      posar(cargador.p, t, 'trabajar');
      this.isla(ids[0]).activa = 1;
      return;
    }

    const recorrido = Math.min(
      largo,
      Math.max(0, this.enPaso - 0.35) * RAPIDEZ,
    );
    const llego = recorrido >= largo;
    let i = 1;
    while (i < marcas.length - 1 && recorrido > marcas[i]) i++;
    const [ax, az] = puntos[i - 1];
    const [bx, bz] = puntos[i];
    const tramo = marcas[i] - marcas[i - 1];
    const q = limitar((recorrido - marcas[i - 1]) / tramo);
    const x = mezclar(ax, bx, q);
    const z = mezclar(az, bz, q);
    const ux = (bx - ax) / tramo;
    const uz = (bz - az) / tramo;

    // Promedia el suelo de atrás y adelante para no subir de golpe.
    const paso = 0.45;
    const suelo = (d: number) =>
      terreno.nivel(x + ux * d, z + uz * d) * ESCALON || AGUA;
    const y = (suelo(-paso) + suelo(0) + suelo(paso)) / 3;
    const camina = recorrido > 0 && !llego;
    const salto = Math.abs(Math.sin((recorrido / 1.3) * Math.PI)) * 0.42;
    grupo.position.set(x, y + (camina ? salto : 0), z);
    grupo.rotation.y = llego ? 0.15 : Math.atan2(ux, uz);
    posar(cargador.p, t, camina ? 'cargar' : 'quieto');
    if (camina && !terreno.nivel(x, z) && azar() < dt * 2) {
      this.mundo.ondear(x, z);
    }
    cargador.x = x;
    cargador.z = z;

    // El camino ya recorrido se enciende.
    for (let m = 1; m <= i; m++) {
      const [a, b] = [ids[m - 1], ids[m]];
      const hasta = m < i ? 1 : q;
      for (const tempano of this.caminos.get(nombrar(a, b)) ?? []) {
        const avance = a < b ? tempano.avance : 1 - tempano.avance;
        if (avance <= hasta + 0.02) tempano.malla.material = liso('calido', 3);
      }
    }
    for (let m = 1; m < marcas.length; m++) {
      if (recorrido >= marcas[m] - 0.6) this.isla(ids[m]).activa = 1;
    }
  }

  private moverIsla(id: string, isla: IslaViva, dt: number, t: number) {
    if (!this.rutas.some(({ ids }) => ids.includes(id))) {
      isla.activa = Math.max(0, isla.activa - dt * 2);
    }
    const { activa, anfitrion, fase, grupo, suelo } = isla;
    posar(anfitrion, t, 'quieto', fase);
    const salto = Math.abs(Math.sin(t * 6 + fase)) * 0.32;
    anfitrion.grupo.position.y = suelo + (activa > 0.5 ? salto : 0);
    const q = dt ? acercar(dt, 9) : 1;
    grupo.scale.setScalar(mezclar(grupo.scale.x, 1 + activa * 0.06, q));
  }

  /** Charcos de luz bajo las islas activas y, si sobran, bajo los cargadores. */
  private alumbrarActivas() {
    const activas = [...this.islas.values()].filter((o) => o.activa > 0.4);
    this.mundo.lamparas = [
      ...activas.map(({ x, z }): [number, number] => [x, z + 1.2]),
      ...this.cargadores
        .filter(({ p }) => p.grupo.visible)
        .map(({ x, z }): [number, number] => [x, z]),
    ].slice(0, 4);
  }
}
