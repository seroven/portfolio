import type { DatosMapa } from '../mapa/mapa';

/** Islas y rutas del sistema. Los nombres y textos van en el contenido. */
export const mapa: DatosMapa = {
  forma: 6,
  islas: [
    { id: 'con', pieza: 'form', lugar: [-13, -3], enCelular: [-5, 0] },
    { id: 'for', pieza: 'web', lugar: [0, 4], enCelular: [5, 1] },
    { id: 'doc', pieza: 'doc', lugar: [13, -3], enCelular: [-5, 2] },
  ],
  pasos: [[['con', 'for']], [['for']], [['for', 'doc']]],
};
