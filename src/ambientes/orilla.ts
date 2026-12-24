import { Group } from 'three';
import { Taller } from '../motor/elementos/taller';
import { limitar, rebotar } from '../motor/nucleo/matematicas';
import type { Actor, DefinicionMundo, Mundo } from '../motor/nucleo/mundo';
import type { AmbienteBase, EscenaProyecto, TallerRastro } from './tipos';

/** Alto del hielo donde se apoyan las escenas: tres escalones. */
export const PISO = 1.26;
/** Segundos que tarda la escena en brotar del hielo. */
const BROTAR = 0.5;

class Orilla implements Actor {
  private readonly escena = new Group();
  private readonly rastro = new Group();
  private readonly talleres: Taller[];
  private avance = 0;

  constructor(
    private readonly mundo: Mundo,
    proyecto: EscenaProyecto,
    private readonly celular: boolean,
  ) {
    this.escena.position.set(0, PISO, celular ? -0.9 : -1.3);
    this.rastro.position.y = PISO;
    mundo.agregar(this.escena, this.rastro);

    const taller = new Taller(this.escena, mundo.azar);
    proyecto.orilla(taller);
    const tallerRastro = this.crearTallerRastro();
    proyecto.rastro(tallerRastro);
    this.talleres = [taller, tallerRastro];
  }

  private crearTallerRastro(): TallerRastro {
    const { celular, rastro, mundo } = this;
    const taller = new Taller(rastro, mundo.azar);
    const total = celular ? 3 : 7;
    return Object.assign(taller, {
      total,
      celular,
      puntos: Array.from({ length: total }, (_, i) =>
        celular ? -1 + i * 4 : -4 + i * 4.1,
      ),
      z: celular ? 2 : 2.5,
      flotar(
        cantidad: number,
        crear: (i: number) => Group,
        volteretas = false,
      ) {
        for (let i = 0; i < cantidad; i++) {
          const pieza = crear(i);
          rastro.add(pieza);
          taller.animar((t) => {
            const q = (t * 0.11 + i / cantidad) % 1;
            pieza.position.set(
              mundo.ancla +
                Math.sin(q * 7 + i * 2) * 1.3 +
                (i % 2 ? 2.6 : -2.2),
              1.6 + q * 4,
              -1,
            );
            pieza.rotation.z = Math.sin(q * 9 + i) * 0.4;
            if (volteretas) pieza.rotation.x = 0.9 + Math.sin(q * 8) * 0.4;
            pieza.scale.setScalar(
              Math.min(1, q * 6, (1 - q) * 4) * 0.62 + 0.001,
            );
          });
        }
      },
    });
  }

  actualizar(dt: number, t: number) {
    for (const taller of this.talleres) taller.actualizar(dt, t);
    this.avance = dt ? limitar(this.avance + dt / BROTAR) : 1;
    const q = Math.max(0.001, rebotar(this.avance));
    const lado = this.celular ? 0.4 : 0.52;
    this.escena.position.x = this.mundo.ancla;
    this.escena.scale.set(lado, lado * q, lado);
    this.rastro.scale.y = q;
  }
}

/** La orilla de una ficha: cualquier proyecto sobre cualquier ambiente. */
export function crearOrilla(
  ambiente: AmbienteBase,
  proyecto: EscenaProyecto,
  celular: boolean,
): DefinicionMundo {
  const def = ambiente.orilla(celular);
  return {
    ...def,
    poblar(mundo) {
      mundo.actores.push(new Orilla(mundo, proyecto, celular));
      def.poblar?.(mundo);
    },
  };
}
