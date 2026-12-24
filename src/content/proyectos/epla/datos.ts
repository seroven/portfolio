import type { Datos } from '../../../proyectos/esquema';

export const datos: Datos = {
  nombre: 'EPLA',
  tipo: 'principal',
  orden: 1,
  ambiente: 'dia',
  plataforma: 'ambas',
  tecnologias: ['Flutter', 'WhatsApp'],
  situacion: 'produccion',
  datosFicticios: true,
  enlaces: [],
  videos: [
    { marco: 'navegador', archivo: null },
    { marco: 'celular', archivo: null },
  ],
  capturas: [
    { marco: 'navegador', archivo: null },
    { marco: 'celular', archivo: null },
    { marco: 'celular', archivo: null },
  ],
  mapa: {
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
  },
};
