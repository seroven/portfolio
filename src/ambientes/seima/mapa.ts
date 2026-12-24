import type { DatosMapa } from '../mapa/mapa';

/** Islas y rutas del sistema. Los nombres y textos van en el contenido. */
export const mapa: DatosMapa = {
  forma: 3,
  islas: [
    { id: 'app', pieza: 'movil', lugar: [-16, 0], enCelular: [-5, 0] },
    { id: 'api', pieza: 'api', lugar: [-6, 3], enCelular: [5, 0] },
    { id: 'db', pieza: 'db', lugar: [2, -14], enCelular: [-5, 1] },
    { id: 'fot', pieza: 'fotos', lugar: [5, 2], enCelular: [5, 1] },
    { id: 'ren', pieza: 'grua', lugar: [3, 17], enCelular: [-5, 2] },
    { id: 'web', pieza: 'web', lugar: [16, 5], enCelular: [5, 2] },
  ],
  pasos: [
    [['app', 'api']],
    [
      ['api', 'db'],
      ['api', 'fot'],
    ],
    [['api', 'ren']],
    [['ren', 'web']],
  ],
};
