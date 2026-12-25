import { Group } from 'three';
import { Aves } from '../motor/elementos/animales';
import { Caminante } from '../motor/elementos/caminante';
import {
  crearPinguino,
  posar,
  type Pinguino,
} from '../motor/elementos/pinguino';
import { Taller } from '../motor/elementos/taller';
import { caja } from '../motor/nucleo/formas';
import { con, liso } from '../motor/nucleo/materiales';
import { limitar, mezclar, rebotar } from '../motor/nucleo/matematicas';
import type { Actor, DefinicionMundo, Mundo } from '../motor/nucleo/mundo';
import type { Vista } from '../motor/nucleo/vista';
import {
  alturaIslas,
  alumbrar,
  INCLINACION_ISLA,
  rugosidad,
  type Isla,
} from './base/comun';
import { PISO } from './orilla';
import type { EscenaProyecto } from './tipos';

const COS = Math.cos(INCLINACION_ISLA);
const SEN = Math.sin(INCLINACION_ISLA);
/** La pantalla: 16:10 vista desde la cámara. */
const PANTALLA = { ancho: 14, alto: 14 / 1.6 / COS, y: 2.2, z: -4.6 };

/** Alturas ya proyectadas, en unidades del mundo. */
const ALTURAS = {
  arriba: (PANTALLA.y + PANTALLA.alto + 1.1) * COS - PANTALLA.z * SEN,
  techo: (PANTALLA.y + PANTALLA.alto) * COS - PANTALLA.z * SEN,
  abajo: -6.2 * SEN,
};

/** De pie, a partir de este ancho la pantalla le deja sitio a la lista. */
const DE_PIE = { desde: 480, lista: 460, minimo: 640 };

/** En un celular acostado: alto de la barra, lo que queda libre y el centro. */
const ECHADO = { arriba: 66, libre: 84, ancho: 0.45, centro: 0.74 };

/**
 * Las mismas cuentas de `encuadrar`, en CSS: la pantalla está en su sitio
 * antes de que exista la escena, o para siempre si no hay WebGL.
 */
export const pantallaEnCss = () => {
  const { arriba, techo, abajo } = ALTURAS;
  const n = (x: number) => Number(x.toFixed(3));
  return {
    unidad: `min(100vw / 25.5, (100svh - 150px) / ${n(arriba - abajo)})`,
    arriba: `calc(50svh + 28px - ${n(techo - (arriba + abajo) / 2)} * var(--u))`,
    unidadEchado: `min(${ECHADO.ancho * 100}vw / ${PANTALLA.ancho}, (100svh - ${ECHADO.libre}px) / ${n(PANTALLA.alto * COS)})`,
    arribaEchado: `${ECHADO.arriba}px`,
    unidadDePie: `min(100vw / 15.8, (max(100svh, ${DE_PIE.minimo}px) - ${DE_PIE.lista}px) / ${n(arriba - techo + PANTALLA.alto * COS)})`,
    arribaCelular: `calc(92px + ${n(arriba - techo)} * var(--u))`,
    ancho: PANTALLA.ancho,
    alto: n(PANTALLA.alto * COS),
  };
};

export interface Rectangulo {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

interface Acompanamiento {
  grupo: Group;
  taller: Taller;
  escena: EscenaProyecto;
  /** Lo que este proyecto le pone al público: solo se ve cuando está elegido. */
  puesto: Group['children'];
  avance: number;
}

/**
 * El autocine: pantalla de hielo y público. Es uno solo; al elegir otro
 * proyecto cambian los detalles alrededor.
 */
export class Cine implements Actor {
  /** Dónde queda la pantalla, en píxeles de página. Ahí va el video. */
  pantalla: Rectangulo = { x: 0, y: 0, ancho: 0, alto: 0 };

  /** De 0 a 1, cuánto se acercó la cámara hasta que la pantalla ocupa `meta`. */
  acercamiento = 0;
  meta: Rectangulo = { x: 0, y: 0, ancho: 1, alto: 1 };

  private readonly publico: { p: Pinguino; fase: number }[] = [];
  private readonly acompanamientos = new Map<string, Acompanamiento>();
  private mundo: Mundo | null = null;
  private salto = 9;
  private luces!: Taller;

  constructor(
    private readonly escenas: Record<string, EscenaProyecto>,
    private elegido: string,
    private readonly celular: boolean,
  ) {}

  /** Cambia de proyecto. El público salta y brotan los detalles nuevos. */
  elegir(id: string) {
    if (id === this.elegido) return;
    this.elegido = id;
    this.salto = 0;
    this.preparar(id);
  }

  definir(): DefinicionMundo {
    const islas: Isla[] = [
      [0, 1.8, 13.2, 26, 3.45],
      [-23, 13, 4, 6, 4],
      [21, -14, 3.6, 5, 3],
      [19, 17, 3, 5, 3],
    ];
    return {
      paleta: 'noche',
      x0: -34,
      z0: -34,
      nx: 136,
      nz: 128,
      tempanos: this.celular ? 22 : 46,
      escalaTempanos: 1.2,
      lisura: 0.03,
      inclinacion: INCLINACION_ISLA,
      camaraMovil: true,
      lamparas: [alumbrar([0, 0])],
      altura: (x, z) => Math.max(-9, alturaIslas(islas, x, z, rugosidad(x, z))),
      encuadrar: (vista) => this.encuadrar(vista),
      poblar: (mundo) => {
        this.mundo = mundo;
        this.armarSala(mundo);
        this.preparar(this.elegido);
        mundo.actores.push(
          this,
          new Aves(mundo, 3, {
            desde: [-34, -4],
            hasta: [36, -10],
            alto: 10,
            duracion: 29,
          }),
          new Caminante(mundo, -15, 9, {
            zona: [-22, 2, -13, 20],
            nada: true,
          }),
          new Caminante(mundo, 16, 8, {
            escala: 0.75,
            zona: [13, 0, 24, 20],
            nada: true,
          }),
        );
      },
    };
  }

  private armarSala(mundo: Mundo) {
    const raiz = new Group();
    raiz.position.y = PISO;
    mundo.agregar(raiz);
    const { ancho, alto, y, z } = PANTALLA;
    const taller = new Taller(raiz, mundo.azar);
    const { poner, animar } = taller;
    this.luces = taller;

    // La pantalla de hielo y sus soportes.
    const arriba = y + alto - PISO;
    poner(
      caja(ancho + 0.9, alto + 1.1, 0.5),
      con('negro'),
      0,
      y + alto / 2 - PISO,
      z - 0.3,
    );
    poner(caja(ancho + 1.3, 0.3, 0.7), con('hielo'), 0, arriba + 0.75, z - 0.3);
    for (const s of [-1, 1]) {
      poner(
        caja(0.5, y + 1, 0.5),
        con('hielo'),
        s * (ancho / 2 - 1),
        0.2,
        z - 0.35,
      );
      poner(
        caja(0.4, alto * 0.8, 0.4),
        con('hielo'),
        s * (ancho / 2 - 1.2),
        alto * 0.36,
        z - 1.9,
        [-0.32, 0, 0],
      );
    }
    // Focos que corren por el borde de arriba.
    for (let i = 0; i < 13; i++) {
      const foco = poner(
        caja(0.28, 0.28, 0.28),
        liso('calido', 4),
        (i - 6) * (ancho / 12.4),
        arriba + 1.05,
        z - 0.05,
      );
      animar((t) => {
        const tono = (Math.floor(t * 3) + i) % 3 ? 4 : 2;
        foco.material = liso('calido', tono);
      });
    }

    // Dos filas de público, de espaldas.
    const asientos = this.celular ? 4 : 5;
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < asientos - j; i++) {
        const x = (i - (asientos - 1 - j) / 2) * 2.5;
        const fondo = 1.7 + j * 2.5;
        poner(caja(1.5, 0.36, 0.8), con('hielo'), x, 0.18, fondo);
        const p = crearPinguino({ gorro: (i + j * 3) % 4 === 0 });
        p.grupo.scale.setScalar(0.84);
        p.grupo.position.set(x, 0.34, fondo);
        p.grupo.rotation.y = Math.PI - x * 0.02;
        raiz.add(p.grupo);
        this.publico.push({ p, fase: mundo.azar() * 9 });
      }
    }
  }

  /** Arma los detalles de un proyecto la primera vez que se elige. */
  private preparar(id: string) {
    const { mundo } = this;
    const escena = this.escenas[id];
    if (!mundo || !escena || this.acompanamientos.has(id)) return;
    const grupo = new Group();
    grupo.position.y = PISO;
    mundo.agregar(grupo);
    const taller = new Taller(grupo, mundo.azar);
    const publico = this.publico.map(({ p }) => p);
    const antes = publico.map((p) => p.grupo.children.length);
    escena.cine(
      Object.assign(taller, {
        publico,
        celular: this.celular,
        borde: this.celular ? 6.4 : 7.6,
      }),
    );
    const puesto = publico.flatMap((p, i) => p.grupo.children.slice(antes[i]));
    this.acompanamientos.set(id, { grupo, taller, escena, puesto, avance: 0 });
  }

  actualizar(dt: number, t: number) {
    this.salto += dt;
    this.luces.actualizar(dt, t);
    for (const [id, a] of this.acompanamientos) {
      const activo = id === this.elegido;
      const cambio = activo ? dt / 0.42 : -dt / 0.2;
      a.avance = dt ? limitar(a.avance + cambio) : Number(activo);
      a.grupo.visible = a.avance > 0.01;
      const alto = activo ? rebotar(a.avance) : a.avance;
      a.grupo.scale.y = Math.max(0.001, alto);
      for (const pieza of a.puesto) pieza.visible = activo;
      if (a.grupo.visible) a.taller.actualizar(dt, t);
    }

    const { publicoSeMece } = this.escenas[this.elegido];
    this.publico.forEach(({ p, fase }, i) => {
      posar(p, t, 'quieto', fase);
      const q = (this.salto - i * 0.05) / 0.22 - 1;
      p.grupo.position.y = 0.34 + limitar(1 - Math.abs(q)) * 0.7;
      p.grupo.rotation.z = publicoSeMece
        ? Math.sin(t * 3 + (i % 2) * 0.5) * 0.16
        : 0;
    });
  }

  private encuadrar(vista: Vista) {
    const { ancho, alto, pixel, echada, estrecha, anchoPagina } = vista;
    const { ancho: w, alto: h } = PANTALLA;
    const { arriba, techo, abajo } = ALTURAS;
    let escala = estrecha
      ? ancho / 15.8
      : Math.min(ancho / 25.5, (alto - 150 / pixel) / (arriba - abajo));
    if (estrecha && anchoPagina > DE_PIE.desde) {
      const libre = (alto - DE_PIE.lista / pixel) / (arriba - techo + h * COS);
      escala = Math.min(escala, libre);
    }
    let centro = estrecha
      ? arriba - (alto / 2 - 92 / pixel) / escala
      : (arriba + abajo) / 2 + 28 / pixel / escala;
    let x = estrecha ? 0 : (-0.185 * ancho) / escala;

    if (echada) {
      escala = Math.min(
        (ancho * ECHADO.ancho) / w,
        (alto - ECHADO.libre / pixel) / (h * COS),
      );
      centro = techo - (alto / 2 - ECHADO.arriba / pixel) / escala;
      x = ((0.5 - ECHADO.centro) * ancho) / escala;
    }

    const { acercamiento: k, meta } = this;
    if (k) {
      // Hacia dónde va el centro de la pantalla, en píxeles de página.
      const medio = (arriba: number) => arriba - (h * COS) / 2;
      const [mitadX, mitadY] = [anchoPagina / 2, (alto * pixel) / 2];
      const antes = escala * pixel;
      const enX = mezclar(mitadX - x * antes, meta.x + meta.ancho / 2, k);
      const enY = mezclar(
        mitadY - (medio(techo) - centro) * antes,
        meta.y + meta.alto / 2,
        k,
      );
      escala = mezclar(escala, meta.ancho / w / pixel, k);
      x = (mitadX - enX) / (escala * pixel);
      centro = medio(techo) + (enY - mitadY) / (escala * pixel);
    }

    const unidad = escala * pixel;
    this.pantalla = {
      x: anchoPagina / 2 + (-w / 2 - x) * unidad,
      y: (alto * pixel) / 2 - (techo - centro) * unidad,
      ancho: w * unidad,
      alto: h * COS * unidad,
    };
    return { escala, x, z: -centro / SEN };
  }
}
