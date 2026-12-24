import type { Datos } from '../../../proyectos/esquema';

export const datos: Datos = {
  nombre: 'Vocalis',
  tipo: 'secundario',
  orden: 6,
  ambiente: 'noche',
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
  },
};
