import { Group, PlaneGeometry } from 'three';
import { Aves } from '../../motor/elementos/animales';
import { Taller } from '../../motor/elementos/taller';
import { malla, sinSombra } from '../../motor/nucleo/formas';
import { crearMaterial } from '../../motor/nucleo/materiales';
import { limitar, mezclar, suavizar } from '../../motor/nucleo/matematicas';
import type { DefinicionMundo, Mundo } from '../../motor/nucleo/mundo';
import { puntero } from '../../motor/nucleo/puntero';
import type { Vista } from '../../motor/nucleo/vista';
import { Recorrido } from '../recorrido';
import { Broca } from './broca';
import { ponerErp, ponerObra, ponerServicios } from './etapas';
import { ETAPAS, PISO_RADIO, SUELO_ETAPA } from './medidas';
import { ponerSalaRadio } from './sala-radio';
import { ponerSuperficie } from './superficie';

const INCLINACION = 0.2;
const ULTIMA = 4;

/** Alto visible, punto del mundo y en qué parte del lienzo cae (0 a 1). */
function elegirToma(parada: number, { ancho, alto, enColumna, echada }: Vista) {
  const proporcion = ancho / alto;
  if (enColumna) {
    if (parada === 0) return [15 / proporcion, 0, 1.6, 0.5, 0.3];
    if (parada === ULTIMA) {
      return [13 / proporcion, 2, PISO_RADIO + 2.4, 0.5, 0.27];
    }
    return [12.6 / proporcion, 3.2, ETAPAS[parada - 1] + 0.2, 0.5, 0.26];
  }
  if (parada === 0) return [17, 0, 1.9, 0.7, 0.56];
  if (parada === ULTIMA) {
    const visible = Math.max(15.2, 26.5 / proporcion);
    return [visible, 2, PISO_RADIO + 2.4, 0.715, 0.52];
  }
  // Con la pantalla baja el texto ocupa más ancho: la broca se corre.
  return [13, 2.6, ETAPAS[parada - 1], echada ? 0.78 : 0.73, 0.52];
}

/**
 * El cierre: una perforación donde cada capa de hielo es una etapa y al fondo
 * hay una sala con radio. El scroll baja la broca cambiando `meta`, de 0 a 4.
 */
export class Perforacion extends Recorrido {
  definir(): DefinicionMundo {
    return {
      paleta: 'noche',
      tipo: 'corte',
      x0: 0,
      z0: 0,
      nx: 2,
      nz: 2,
      lisura: 0.1,
      inclinacion: INCLINACION,
      camaraMovil: true,
      altura: () => -9,
      encuadrar: (vista) => this.encuadrar(vista),
      poblar: (mundo) => this.armar(mundo),
    };
  }

  private armar(mundo: Mundo) {
    const { actores, azar } = mundo;
    actores.push({ actualizar: (dt) => this.avanzar(dt) });
    const crearTaller = (y = 0) => {
      const raiz = new Group();
      raiz.position.y = y;
      mundo.agregar(raiz);
      const taller = new Taller(raiz, azar);
      actores.push(taller);
      return taller;
    };
    const arriba = crearTaller();
    arriba.raiz.add(
      sinSombra(
        malla(
          new PlaneGeometry(150, 90),
          crearMaterial('glaciar'),
          [0, -12, -3.4],
        ),
      ),
    );
    ponerSuperficie(arriba, this);
    actores.push(new Broca(mundo, arriba.raiz, this));
    [ponerObra, ponerErp, ponerServicios].forEach((ponerEtapa, i) =>
      ponerEtapa(crearTaller(ETAPAS[i] + SUELO_ETAPA)),
    );
    ponerSalaRadio(crearTaller(PISO_RADIO));
    actores.push(
      new Aves(mundo, 2, {
        desde: [-30, -3],
        hasta: [30, -3],
        alto: 9,
        duracion: 24,
      }),
    );
  }

  private encuadrar(vista: Vista) {
    const { ancho, alto, enColumna } = vista;
    const proporcion = ancho / alto;
    const paso = limitar(this.paso, 0, ULTIMA);
    const i = Math.min(ULTIMA - 1, Math.floor(paso));
    const q = suavizar(0.12, 0.88, paso - i);
    const a = elegirToma(i, vista);
    const b = elegirToma(i + 1, vista);
    const [visible, x, y, enX, enY] = a.map((n, j) => mezclar(n, b[j], q));
    return {
      escala: alto / visible,
      x:
        x -
        (enX - 0.5) * visible * proporcion +
        puntero.x * (enColumna ? 0 : 0.4),
      y: y + ((enY - 0.5) * visible) / Math.cos(INCLINACION),
    };
  }
}
