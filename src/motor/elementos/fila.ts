import type { Actor, Mundo } from '../nucleo/mundo';
import { ponerTicket } from './ayuda';
import { crearPinguino, posar, type Pinguino } from './pinguino';

interface Recorrido {
  desde: number;
  hasta: number;
  /** Por dónde pasa la fila en cada x. */
  z: (x: number) => number;
}

/** Fila de pingüinos con ticket: avanza un poco, espera y vuelve a avanzar. */
export class Fila implements Actor {
  private readonly pinguinos: Pinguino[];

  constructor(
    private readonly mundo: Mundo,
    cantidad: number,
    private readonly recorrido: Recorrido,
  ) {
    this.pinguinos = Array.from({ length: cantidad }, (_, i) => {
      const p = crearPinguino({ gorro: i % 4 === 2 });
      p.grupo.scale.setScalar(0.8);
      ponerTicket(p, i);
      mundo.agregar(p.grupo);
      return p;
    });
  }

  actualizar(_dt: number, t: number) {
    const { desde, hasta, z: carril } = this.recorrido;
    const largo = hasta - desde;
    const total = this.pinguinos.length;
    const avance = t * 0.75 - Math.sin(t * 1.1) * 0.5;
    const camina = Math.cos(t * 1.1) * 0.55 < 0.6;
    this.pinguinos.forEach((p, i) => {
      const q = (((avance + (i * largo) / total) % largo) + largo) % largo;
      const x = desde + q;
      const z = carril(x);
      p.grupo.position.set(x, this.mundo.terreno.suelo(x, z), z);
      p.grupo.rotation.y = 1.45;
      posar(p, t, camina ? 'cargar' : 'quieto', i * 0.7);
      p.cuerpo.rotation.x += 0.2;
    });
  }
}
