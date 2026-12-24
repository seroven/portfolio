import type { Datos } from '../../../proyectos/esquema';

export const datos: Datos = {
  nombre: 'EVA',
  tipo: 'principal',
  orden: 3,
  ambiente: 'ventisca',
  plataforma: 'web',
  tecnologias: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL'],
  situacion: null,
  datosFicticios: true,
  enlaces: [],
  videos: [{ marco: 'navegador', archivo: null }],
  capturas: [
    { marco: 'navegador', archivo: null },
    { marco: 'navegador', archivo: null },
    { marco: 'navegador', archivo: null },
  ],
  mapa: {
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
  },
};
