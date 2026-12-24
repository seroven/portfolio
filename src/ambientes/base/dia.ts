import { ruido } from '../../motor/nucleo/matematicas';
import { Aves, Ballena, Foca } from '../../motor/elementos/animales';
import { repartirCaminantes } from '../../motor/elementos/caminante';
import type { AmbienteBase } from '../tipos';
import { costa, orillaAbierta } from './comun';

/** Costa de día, con témpanos, una foca y una ballena. */
export const dia: AmbienteBase = {
  fondo: 'mar',
  lamina: () =>
    costa({
      paleta: 'dia',
      borde: (x) => Math.sin(x * 0.25) * 0.8 + ruido(x * 0.4, 3) * 1.6,
      islas: [
        [17, -17, 4, 6, 4],
        [13, -29, 3, 4.4, 3],
        [24, -6, 3.4, 5, 3.4],
        [-27, -13, 3.4, 4, 2.6],
      ],
      poblar(mundo) {
        repartirCaminantes(mundo, 6, [-19, 2.4, 19, 8]);
        mundo.actores.push(
          new Foca(mundo, 16.6, -16.4, 1.1, 0.5),
          new Ballena(mundo, 3, -11, 1, 15),
          new Aves(mundo, 3, {
            desde: [30, -20],
            hasta: [-32, -10],
            alto: 6,
            duracion: 19,
          }),
        );
      },
    }),
  orilla: (celular) => orillaAbierta(celular, { paleta: 'dia' }),
};
