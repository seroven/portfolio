import type { DatosMapa } from '../mapa/mapa';

/** Islas y rutas del sistema. Los nombres y textos van en el contenido. */
export const mapa: DatosMapa = {
  forma: 4,
  islas: [
    { id: 'web', pieza: 'web', lugar: [-15, 0], enCelular: [-5, 0] },
    { id: 'api', pieza: 'api', lugar: [-4, 3], enCelular: [5, 0] },
    { id: 'ia', pieza: 'ia', lugar: [6, -8], enCelular: [-5, 1] },
    { id: 'fot', pieza: 'fotos', lugar: [5, 11], enCelular: [5, 1] },
    { id: 'db', pieza: 'db', lugar: [15, 3], enCelular: [0, 2] },
  ],
  pasos: [
    [
      ['web', 'api'],
      ['api', 'fot'],
    ],
    [['api', 'ia']],
    [['ia', 'api', 'web']],
    [['api', 'db']],
  ],
};
