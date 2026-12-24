import type { DatosMapa } from '../mapa/mapa';

/** Islas y rutas del sistema. Los nombres y textos van en el contenido. */
export const mapa: DatosMapa = {
  forma: 5,
  islas: [
    { id: 'spo', pieza: 'musica', lugar: [-13, -8], enCelular: [-5, 0] },
    { id: 'let', pieza: 'letra', lugar: [-13, 9], enCelular: [5, 0] },
    { id: 'ed', pieza: 'web', lugar: [1, 0], enCelular: [-5, 1] },
    { id: 'pra', pieza: 'micro', lugar: [14, 1], enCelular: [5, 1] },
  ],
  pasos: [
    [
      ['spo', 'ed'],
      ['let', 'ed'],
    ],
    [['ed']],
    [['ed', 'pra']],
  ],
};
