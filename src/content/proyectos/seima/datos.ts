import type { Datos } from '../../../proyectos/esquema';

export const datos: Datos = {
  nombre: 'SEIMA',
  tipo: 'principal',
  orden: 4,
  ambiente: 'atardecer',
  plataforma: 'ambas',
  tecnologias: ['Astro', 'React', 'Express', 'PostgreSQL'],
  situacion: 'produccion',
  datosFicticios: false,
  enlaces: [{ tipo: 'web', url: 'https://seima.com.pe' }],
  videos: [
    { marco: 'navegador', archivo: null },
    { marco: 'celular', archivo: null },
  ],
  capturas: [
    { marco: 'navegador', archivo: null },
    { marco: 'celular', archivo: null },
    { marco: 'navegador', archivo: null },
  ],
  mapa: {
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
  },
};
