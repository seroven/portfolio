import { Group } from 'three';
import { Aves } from '../../motor/elementos/animales';
import { Taller } from '../../motor/elementos/taller';
import { limitar, mezclar, suavizar } from '../../motor/nucleo/matematicas';
import type { Actor, DefinicionMundo, Mundo } from '../../motor/nucleo/mundo';
import { puntero } from '../../motor/nucleo/puntero';
import type { Vista } from '../../motor/nucleo/vista';
import { alturaIslas, rugosidad, type Isla } from '../base/comun';
import { Recorrido } from '../recorrido';
import { ponerDatos } from './datos';
import { ponerDespliegue } from './despliegue';
import {
  PISO_PUNTA,
  pisoDeSala,
  ponerDucto,
  ponerHielo,
  ponerLamparas,
  SALAS,
} from './estructura';
import { ponerBandada, ponerGlobo, ponerVidaMarina } from './fauna';
import { ponerIA } from './ia';
import { ponerPunta } from './punta';
import { ponerServidores } from './servidores';

const INCLINACION = 0.2;
/** Parada bajo el iceberg, con la bandada. */
const FONDO = 6;

/** Un viaje guiado: la cámara va de una toma a otra sin pasar por las demás. */
export interface Atajo {
  desde: number;
  hasta: number;
}

/** Alto visible, punto del mundo y en qué parte del lienzo cae (0 a 1). */
type Toma = readonly [
  alto: number,
  x: number,
  y: number,
  enX: number,
  enY: number,
];

function elegirToma(
  parada: number,
  enColumna: boolean,
  proporcion: number,
): Toma {
  if (parada === FONDO) {
    return [enColumna ? 14.5 / proporcion : 20, 0, -23.4, 0.5, 0.5];
  }
  if (enColumna) {
    if (parada === 0) return [19.5 / proporcion, -0.6, 0, 0.5, 0.735];
    if (parada === 1) return [11 / proporcion, 1.7, 2.6, 0.5, 0.33];
    return [12.6 / proporcion, 0, pisoDeSala(parada - 2) + 1.45, 0.5, 0.33];
  }
  if (parada === 0) {
    return [Math.max(30, 22.5 / proporcion), -0.4, 0, 0.5, 0.815];
  }
  if (parada === 1) return [13.4, 1.5, 2.7, 0.735, 0.66];
  return [13.8, 0.1, pisoDeSala(parada - 2) + 1.45, 0.735, 0.5];
}

const mezclarTomas = (a: Toma, b: Toma, q: number): Toma => [
  a[0] * Math.pow(b[0] / a[0], q),
  mezclar(a[1], b[1], q),
  mezclar(a[2], b[2], q),
  mezclar(a[3], b[3], q),
  mezclar(a[4], b[4], q),
];

/**
 * El inicio: un iceberg en corte donde cada sala es una capa del sistema.
 * El scroll baja la cámara cambiando `meta`, de 0 a 6.
 */
export class Portada extends Recorrido implements Actor {
  private readonly iceberg = new Group();
  private readonly talleres: Taller[] = [];
  private mundo: Mundo | null = null;
  private toma: Toma | null = null;
  private atajo: (Atajo & { salida: Toma | null }) | null = null;
  private entrando = false;
  private apurada = false;
  /** Parada por la que va la cámara, ya con sus pausas. Mueve los textos. */
  avance = 0;

  /** Empieza entre las nubes y baja hasta el iceberg. */
  entrar() {
    if (!this.mundo) return;
    this.mundo.entrada = 0;
    this.entrando = true;
  }

  /** Las nubes ya se abrieron lo bastante para mostrar el nombre. */
  get despejada() {
    return !this.mundo || this.mundo.entrada > 0.62;
  }

  /** El visitante no quiere esperar: las nubes se abren enseguida. */
  saltarEntrada() {
    this.apurada = true;
  }

  /**
   * Empieza un viaje guiado, o lo termina con `null`. Si se sale de la
   * portada, parte de la toma en la que está la cámara.
   */
  irDirecto(atajo: Atajo | null, desdeAqui = false) {
    this.guiado = !!atajo;
    this.atajo = atajo && { ...atajo, salida: desdeAqui ? this.toma : null };
  }

  definir(): DefinicionMundo {
    const islas: Isla[] = [
      [-19, -12.5, 3.6, 5, 3.4],
      [21, -11.5, 4, 6, 4.4],
      [36, -13, 4, 6, 4],
    ];
    return {
      paleta: 'dia',
      tipo: 'horizonte',
      x0: -46,
      z0: -20,
      nx: 180,
      nz: 34,
      tempanos: 16,
      fondoTempanos: -9,
      lisura: 0.12,
      inclinacion: INCLINACION,
      camaraMovil: true,
      altura: (x, z) => Math.max(-9, alturaIslas(islas, x, z, rugosidad(x, z))),
      encuadrar: (vista, mundo) => this.encuadrar(vista, mundo),
      poblar: (mundo) => {
        this.mundo = mundo;
        this.armar(mundo);
        mundo.actores.push(
          this,
          new Aves(mundo, 3, {
            desde: [-40, -7],
            hasta: [36, -13],
            alto: 8,
            duracion: 26,
          }),
        );
      },
    };
  }

  private armar(mundo: Mundo) {
    mundo.agregar(this.iceberg);
    const crearTaller = (y = 0) => {
      const raiz = new Group();
      raiz.position.y = y;
      this.iceberg.add(raiz);
      const taller = new Taller(raiz, mundo.azar);
      this.talleres.push(taller);
      return taller;
    };
    ponerHielo(crearTaller(), this);
    ponerPunta(crearTaller(PISO_PUNTA), this);
    [ponerServidores, ponerIA, ponerDatos, ponerDespliegue].forEach(
      (ponerSala, i) => {
        const taller = crearTaller(pisoDeSala(i));
        ponerSala(taller);
        ponerLamparas(taller, SALAS[i]);
      },
    );
    const alrededor = crearTaller();
    ponerBandada(alrededor, this);
    ponerDucto(alrededor, this);
    ponerGlobo(alrededor);
    ponerVidaMarina(alrededor);
  }

  actualizar(dt: number, t: number) {
    const { mundo } = this;
    if (!mundo) return;
    this.avanzar(dt);
    if (this.entrando) {
      // Si ya bajaron con el scroll, la entrada se apura.
      const duracion = this.apurada ? 0.4 : this.meta > 0.03 ? 0.9 : 2.5;
      mundo.entrada = dt ? Math.min(1, mundo.entrada + dt / duracion) : 1;
      this.entrando = mundo.entrada < 1;
    }
    for (const taller of this.talleres) taller.actualizar(dt, t);
    mundo.balanceo = Math.sin(t * 0.55) * 0.07;
    this.iceberg.position.y = mundo.balanceo;
    const sale = suavizar(0.35, 1, mundo.entrada);
    mundo.sol.set(
      2 - puntero.x * 0.8,
      mezclar(-2.6, 1.1, sale) - this.paso * 1.5,
      3.9,
    );
  }

  private encuadrar({ ancho, alto, enColumna }: Vista, { entrada }: Mundo) {
    const proporcion = ancho / alto;
    const paso = limitar(this.paso, 0, FONDO);
    const i = Math.min(FONDO - 1, Math.floor(paso));
    const q = suavizar(0.12, 0.88, paso - i);
    this.avance = i + q;
    const tomaEn = (parada: number) => {
      const antes = Math.min(FONDO - 1, Math.floor(parada));
      return mezclarTomas(
        elegirToma(antes, enColumna, proporcion),
        elegirToma(antes + 1, enColumna, proporcion),
        suavizar(0.12, 0.88, parada - antes),
      );
    };
    let toma = tomaEn(paso);
    if (this.atajo) {
      const { desde, hasta, salida } = this.atajo;
      const avance = limitar((paso - desde) / (hasta - desde || 1));
      toma = mezclarTomas(salida ?? tomaEn(desde), tomaEn(hasta), avance);
    }
    this.toma = toma;

    // En la entrada la cámara se acerca desde lejos.
    const llega = 1 - Math.pow(1 - entrada, 2.6);
    const lejos = Math.pow(enColumna ? 2.5 : 3.1, 1 - llega);
    const [altoToma, x, y, enX, enYFinal] = toma;
    const visible = altoToma * lejos;
    const enY = mezclar(0.6, enYFinal, llega);
    return {
      escala: alto / visible,
      x:
        x -
        (enX - 0.5) * visible * proporcion +
        puntero.x * (enColumna ? 0 : 0.5),
      y: y + ((enY - 0.5) * visible) / Math.cos(INCLINACION),
    };
  }
}
