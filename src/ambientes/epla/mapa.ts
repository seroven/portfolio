import type { DatosMapa } from '../mapa/mapa';

/** Islas y rutas del sistema. Los nombres y textos van en el contenido. */
export const mapa: DatosMapa = {
  forma: 0,
  islas: [
    { id: 'app', pieza: 'movil', lugar: [-15, -8], enCelular: [-5, 0] },
    { id: 'bot', pieza: 'chat', lugar: [-15, 9], enCelular: [5, 0] },
    { id: 'ia', pieza: 'ia', lugar: [-5, 9], enCelular: [5, 1] },
    { id: 'api', pieza: 'api', lugar: [4, -3], enCelular: [-5, 1] },
    { id: 'db', pieza: 'db', lugar: [14, 9], enCelular: [5, 2] },
    { id: 'web', pieza: 'web', lugar: [15, -8], enCelular: [-5, 2] },
  ],
  pasos: [
    [
      ['app', 'api'],
      ['bot', 'ia'],
    ],
    [['ia', 'api']],
    [['api', 'db']],
    [['api', 'web']],
  ],
};
