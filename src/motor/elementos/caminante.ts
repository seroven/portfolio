import { ESCALON, liso } from '../nucleo/materiales';
import { acercar, limitar, mezclar } from '../nucleo/matematicas';
import type { Actor, Mundo } from '../nucleo/mundo';
import { aplicarPose, crearPinguino, type Pinguino } from './pinguino';

/** Zona de paseo: [x0, z0, x1, z1]. */
export type Zona = readonly [number, number, number, number];

interface Opciones {
  escala?: number;
  /** Sin zona se queda en su sitio. */
  zona?: Zona;
  /** También puede elegir puntos en el agua. */
  nada?: boolean;
  giro?: number;
  dormido?: boolean;
  gorro?: boolean;
}

interface Salto {
  avance: number;
  duracion: number;
  desde: number;
  hasta: number;
  alto: number;
  vx: number;
  vz: number;
}

type Modo = 'quieto' | 'caminar' | 'deslizar' | 'nadar' | 'saltar';

/** Pingüino que pasea sin rumbo: camina, se desliza, nada y descansa. */
export class Caminante implements Actor {
  private readonly p: Pinguino;
  private readonly escala: number;
  private readonly fase: number;
  private y: number;
  private giro: number;
  private espera: number;
  private rapidez = 0;
  private alegria = 0;
  private meta: [number, number] | null = null;
  private salto: Salto | null = null;
  private seDesliza = false;

  constructor(
    private readonly mundo: Mundo,
    public x: number,
    public z: number,
    private readonly o: Opciones = {},
  ) {
    const { azar, terreno } = mundo;
    this.escala = o.escala ?? 0.8;
    const giro = azar() * 6;
    this.giro = o.giro ?? giro;
    this.espera = azar() * 5;
    this.fase = azar() * 9;
    this.p = crearPinguino({ gorro: o.gorro });
    this.p.grupo.scale.setScalar(this.escala);
    mundo.agregar(this.p.grupo);
    this.y = terreno.suelo(x, z);
  }

  /** Si tocan cerca, se detiene y salta de gusto un momento. */
  tocar(x: number, z: number) {
    if (Math.hypot(this.x - x, this.z - z - 1.6) >= 3) return;
    this.alegria = 1.6;
    this.meta = null;
  }

  private get alturaNadando() {
    return -0.36 * this.escala;
  }

  private elegirMeta([x0, z0, x1, z1]: Zona) {
    const { azar, terreno } = this.mundo;
    for (let i = 0; i < 14; i++) {
      const x = x0 + azar() * (x1 - x0);
      const z = z0 + azar() * (z1 - z0);
      if (terreno.nivel(x, z) || (this.o.nada && azar() < 0.4)) {
        this.meta = [x, z];
        const lejos = Math.hypot(x - this.x, z - this.z) > 4;
        this.seDesliza = lejos && azar() < 0.6;
        return;
      }
    }
  }

  private chapuzon(gotas: number) {
    this.mundo.ondear(this.x, this.z);
    this.mundo.salpicar(this.x, 0, this.z, gotas, 0.9, liso('mar', 4));
  }

  actualizar(dt: number, t: number) {
    this.alegria = Math.max(0, this.alegria - dt);
    const nivel = this.mundo.terreno.nivel(this.x, this.z);
    let modo: Modo = nivel ? 'quieto' : 'nadar';
    if (this.salto) {
      this.saltar(this.salto, dt);
      modo = 'saltar';
    } else if (!this.meta) {
      this.y = nivel ? nivel * ESCALON : this.alturaNadando;
      if ((this.espera -= dt) < 0 && this.o.zona) {
        this.elegirMeta(this.o.zona);
        this.espera = 3 + this.mundo.azar() * 8;
      }
    } else {
      modo = this.avanzar(this.meta, nivel, dt);
    }
    this.mover(modo, t + this.fase);
  }

  private saltar(s: Salto, dt: number) {
    s.avance += dt / s.duracion;
    const q = limitar(s.avance);
    this.y = mezclar(s.desde, s.hasta, q) + Math.sin(q * Math.PI) * s.alto;
    this.x += s.vx * dt;
    this.z += s.vz * dt;
    if (q < 1) return;
    this.salto = null;
    this.y = s.hasta;
    if (!this.mundo.terreno.nivel(this.x, this.z)) this.chapuzon(6);
  }

  private avanzar([mx, mz]: [number, number], nivel: number, dt: number): Modo {
    const { mundo } = this;
    const dx = mx - this.x;
    const dz = mz - this.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.2) {
      this.meta = null;
      if (!nivel) this.espera = 0.1;
      return nivel ? 'quieto' : 'nadar';
    }

    const modo = !nivel
      ? 'nadar'
      : this.seDesliza && d > 0.9
        ? 'deslizar'
        : 'caminar';
    const tope = { deslizar: 4.2, nadar: 2, caminar: 1.15 }[modo];
    this.rapidez = mezclar(this.rapidez, tope, acercar(dt, 4));
    const falta = Math.atan2(dx, dz) - this.giro;
    this.giro += Math.atan2(Math.sin(falta), Math.cos(falta)) * acercar(dt, 6);

    const ux = dx / d;
    const uz = dz / d;
    const siguiente = mundo.terreno.nivel(this.x + ux * 0.3, this.z + uz * 0.3);
    const desnivel = siguiente - nivel;
    if (desnivel > (nivel ? 1 : 4)) {
      this.meta = null; // Muy alto para subir.
    } else if (desnivel) {
      const duracion = 0.32 + Math.abs(desnivel) * 0.06;
      const v = 0.6 / duracion;
      this.salto = {
        avance: 0,
        duracion,
        desde: this.y,
        hasta: siguiente ? siguiente * ESCALON : this.alturaNadando,
        alto: 0.4 + Math.max(0, desnivel) * 0.12,
        vx: ux * v,
        vz: uz * v,
      };
      if (!nivel) this.chapuzon(5);
    } else {
      this.x += ux * this.rapidez * dt;
      this.z += uz * this.rapidez * dt;
      this.y = nivel ? nivel * ESCALON : this.alturaNadando;
      if (modo === 'nadar' && mundo.azar() < dt * 1.6) {
        mundo.ondear(this.x, this.z);
      }
      if (modo === 'deslizar' && mundo.azar() < dt * 7) {
        mundo.salpicar(this.x, this.y, this.z, 1, 0.7);
      }
    }
    return modo;
  }

  private mover(modo: Modo, T: number) {
    const { grupo } = this.p;
    grupo.position.set(this.x, this.y, this.z);
    grupo.rotation.y = this.giro;
    const base = { inclinar: -0.1, asentir: -0.15 };

    switch (modo) {
      case 'deslizar':
      case 'nadar': {
        const nada = modo === 'nadar';
        grupo.position.y += (nada ? 0.16 : 0.4) * this.escala;
        return aplicarPose(this.p, {
          inclinar: 1.42,
          ladear: Math.sin(T * 7) * 0.08,
          asentir: -1.05,
          alas: nada ? 0.7 : 1.1,
          aleteo: nada ? Math.sin(T * 9) * 0.35 : 0,
        });
      }
      case 'saltar':
        return aplicarPose(this.p, {
          ...base,
          inclinar: 0.2,
          alas: 1.4,
          aleteo: Math.sin(T * 30) * 0.3,
        });
      case 'caminar': {
        const ladear = Math.sin(T * 10) * 0.17;
        return aplicarPose(this.p, {
          ...base,
          ladear,
          mirar: -ladear * 0.6,
          alas: 0.45,
          paso: T * 10,
        });
      }
    }

    if (this.alegria > 0) {
      grupo.position.y += Math.abs(Math.sin(T * 8)) * 0.35 * this.escala;
      return aplicarPose(this.p, {
        ...base,
        asentir: -0.4,
        alas: 1.3,
        aleteo: Math.sin(T * 16) * 0.4,
      });
    }
    if (this.o.dormido) {
      return aplicarPose(this.p, {
        inclinar: 0.05 + Math.sin(T * 1.4) * 0.03,
        asentir: 0.5,
      });
    }
    // Mira a un lado y al otro, se sacude y estira las alas.
    const s = T % 9;
    const sacude = s > 6 && s < 6.8;
    const estira = s > 7.6 && s < 8.4;
    aplicarPose(this.p, {
      ...base,
      ladear: sacude ? Math.sin(T * 42) * 0.12 : 0,
      mirar: s < 2 ? 0.7 : s < 4 ? -0.6 : 0,
      alas: estira ? 1.6 + Math.sin(T * 14) * 0.4 : sacude ? 0.7 : 0.2,
    });
  }
}

/** Reparte paseantes por una zona, siempre sobre hielo firme. */
export function repartirCaminantes(mundo: Mundo, cantidad: number, zona: Zona) {
  const { azar, terreno } = mundo;
  for (let i = 0; i < cantidad; i++) {
    let x: number;
    let z: number;
    let intentos = 0;
    do {
      x = mezclar(zona[0], zona[2], (i + 0.2 + azar() * 0.6) / cantidad);
      z = mezclar(zona[1], zona[3], azar());
    } while (terreno.nivel(x, z) < 2 && intentos++ < 20);
    const escala = 0.68 + azar() * 0.14;
    mundo.actores.push(new Caminante(mundo, x, z, { escala, zona }));
  }
}
