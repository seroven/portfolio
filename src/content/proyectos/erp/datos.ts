import type { Datos } from '../../../proyectos/esquema';

export const datos: Datos = {
  nombre: 'ERP',
  tipo: 'principal',
  orden: 2,
  ambiente: 'hielo',
  plataforma: 'web',
  tecnologias: ['TypeScript', 'GitHub Actions', 'Cursor'],
  situacion: 'produccion',
  datosFicticios: true,
  enlaces: [],
  videos: [{ marco: 'navegador', archivo: null }],
  capturas: [
    { marco: 'navegador', archivo: null },
    { marco: 'navegador', archivo: null },
    { marco: 'navegador', archivo: null },
  ],
  mapa: {
    forma: 1,
    islas: [
      { id: 'reg', pieza: 'reglas', lugar: [-15, -5], enCelular: [-5, 0] },
      { id: 'ag', pieza: 'ia', lugar: [-6, 5], enCelular: [5, 0] },
      { id: 'ci', pieza: 'grua', lugar: [3, -5], enCelular: [-5, 1] },
      { id: 'ini', pieza: 'faro', lugar: [14, -15], enCelular: [5, 1] },
      { id: 'fon', pieza: 'web', lugar: [16, 2], enCelular: [-5, 2] },
      { id: 'pre', pieza: 'web', lugar: [5, 14], enCelular: [5, 2] },
    ],
    pasos: [
      [['reg', 'ag']],
      [['ag', 'ci']],
      [['ci', 'fon']],
      [['ini'], ['pre']],
    ],
    uniones: [
      ['ci', 'ini'],
      ['ci', 'pre'],
    ],
  },
};
