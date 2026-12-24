import type { DatosMapa } from '../mapa/mapa';

/** Islas y rutas del sistema. Los nombres y textos van en el contenido. */
export const mapa: DatosMapa = {
  forma: 2,
  islas: [
    { id: 'web', pieza: 'web', lugar: [-15, -8], enCelular: [-5, 0] },
    { id: 'ext', pieza: 'antena', lugar: [-15, 9], enCelular: [5, 0] },
    { id: 'api', pieza: 'api', lugar: [-3, 0], enCelular: [-5, 1] },
    { id: 'rel', pieza: 'reloj', lugar: [7, -9], enCelular: [5, 1] },
    { id: 'cor', pieza: 'correo', lugar: [6, 11], enCelular: [-5, 2] },
    { id: 'db', pieza: 'db', lugar: [16, 1], enCelular: [5, 2] },
  ],
  pasos: [
    [
      ['web', 'api'],
      ['ext', 'api'],
    ],
    [
      ['api', 'db'],
      ['api', 'cor'],
    ],
    [['api', 'rel']],
    [['rel', 'api', 'web']],
  ],
};
