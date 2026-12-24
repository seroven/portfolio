import { ruido, suavizar } from '../../motor/nucleo/matematicas';
import { Aves, Ballena, Foca } from '../../motor/elementos/animales';
import { repartirCaminantes } from '../../motor/elementos/caminante';
import type { AmbienteBase } from '../tipos';
import { costa, orillaAbierta } from './comun';

/** Costa al atardecer, con una bandada grande. */
export const atardecer: AmbienteBase = {
  fondo: 'mar',
  lamina: () =>
    costa({
      paleta: 'atardecer',
      borde: (x) => -1.5 + suavizar(4, 20, x) * -5 + ruido(x * 0.35, 8) * 1.8,
      islas: [
        [-27, -15, 4, 6, 4],
        [11, -23, 3, 4.6, 3],
        [21, -17, 4, 7, 4.6],
      ],
      poblar(mundo) {
        repartirCaminantes(mundo, 6, [-18, 2.4, 19, 8]);
        mundo.actores.push(
          new Aves(mundo, 6, {
            desde: [-32, -4],
            hasta: [34, -16],
            alto: 6,
            duracion: 16,
          }),
          new Ballena(mundo, 4, -13, -1, 16),
          new Foca(mundo, 20.6, -16.4, 1.1, 0.4),
        );
      },
    }),
  orilla: (celular) => orillaAbierta(celular, { paleta: 'atardecer' }),
};
