import type { Datos } from '../../../proyectos/esquema';

export const datos: Datos = {
  nombre: 'Profy',
  tipo: 'secundario',
  orden: 7,
  ambiente: 'atardecer',
  plataforma: 'web',
  tecnologias: [],
  situacion: null,
  datosFicticios: false,
  enlaces: [],
  videos: [{ marco: 'navegador', archivo: null }],
  capturas: [
    { marco: 'navegador', archivo: null },
    { marco: 'navegador', archivo: null },
    { marco: 'navegador', archivo: null },
  ],
  mapa: {
    forma: 6,
    islas: [
      { id: 'con', pieza: 'form', lugar: [-13, -3], enCelular: [-5, 0] },
      { id: 'for', pieza: 'web', lugar: [0, 4], enCelular: [5, 1] },
      { id: 'doc', pieza: 'doc', lugar: [13, -3], enCelular: [-5, 2] },
    ],
    pasos: [[['con', 'for']], [['for']], [['for', 'doc']]],
  },
};
