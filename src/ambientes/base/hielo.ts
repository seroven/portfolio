import { Aves, Foca } from '../../motor/elementos/animales';
import { repartirCaminantes } from '../../motor/elementos/caminante';
import type { AmbienteBase } from '../tipos';
import {
  alturaMonticulos,
  encuadrarCentro,
  orillaPlaca,
  rugosidad,
  type Monticulo,
} from './comun';

const monticulos: Monticulo[] = [
  [20, -17, 11, 13],
  [-24, -20, 9, 9],
  [27, -2, 6, 6],
  [-22, 17, 8, 6],
  [13, 19, 8, 5],
];

/** Placa blanca cruzada por un canal. Usa la paleta del día. */
export const hielo: AmbienteBase = {
  fondo: 'nieve',
  lamina: () => ({
    paleta: 'dia',
    x0: -30,
    z0: -38,
    nx: 120,
    nz: 152,
    tempanos: 30,
    lisura: 0.14,
    encuadrar: encuadrarCentro,
    altura(x, z) {
      const n = rugosidad(x, z);
      const canal = z - 9.5 - Math.sin(x * 0.28) * 1.6 - x * 0.08;
      const d = Math.abs(canal) - 1.7 + (n - 0.5) * 1.5;
      const placa = d > 0 ? Math.min(d * 2 + 0.3, 3.45) : d * 1.2;
      return d > 0.6 ? alturaMonticulos(monticulos, x, z, n, placa) : placa;
    },
    poblar(mundo) {
      repartirCaminantes(mundo, 4, [-20, 5, 20, 7.6]);
      repartirCaminantes(mundo, 2, [-4, 13, 14, 15]);
      mundo.actores.push(
        new Foca(mundo, -12, 13.4, 1.1, 2.4),
        new Aves(mundo, 3, {
          desde: [-32, -12],
          hasta: [34, -4],
          alto: 7,
          duracion: 18,
        }),
      );
    },
  }),
  orilla: (celular) => orillaPlaca(celular, { paleta: 'dia' }),
};
