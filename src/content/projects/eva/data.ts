import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'EVA',
  kind: 'main',
  order: 3,
  environment: 'blizzard',
  platform: 'web',
  technologies: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL'],
  status: 'production',
  role: 'architect',
  sampleData: true,
  links: [],
  videos: [
    { device: 'browser', file: 'plazos.mp4' },
    { device: 'browser', file: 'crear.mp4' },
    { device: 'browser', file: 'atender.mp4' },
    { device: 'browser', file: 'cerrar.mp4' },
  ],
  screenshots: [
    { feature: 1, device: 'browser', file: 'captura-detalle.png' },
    { feature: 1, device: 'browser', file: 'captura-tablero.png' },
    { feature: 2, device: 'browser', file: 'captura-reglas.png' },
    { feature: 2, device: 'browser', file: 'captura-limites.png' },
    { feature: 3, device: 'browser', file: 'captura-reporte.png' },
    { feature: 3, device: 'browser', file: 'captura-areas.png' },
  ],
  map: {
    shape: 2,
    islands: [
      { id: 'web', piece: 'web', place: [-15, -8], onPhone: [-5, 0] },
      { id: 'ext', piece: 'antenna', place: [-15, 9], onPhone: [5, 0] },
      { id: 'api', piece: 'api', place: [-3, 0], onPhone: [-5, 1] },
      { id: 'per', piece: 'clock', place: [7, -9], onPhone: [5, 1] },
      { id: 'cor', piece: 'email', place: [6, 11], onPhone: [-5, 2] },
      { id: 'db', piece: 'db', place: [16, 1], onPhone: [5, 2] },
    ],
    steps: [
      [
        ['web', 'api'],
        ['ext', 'api'],
      ],
      [
        ['api', 'db'],
        ['api', 'cor'],
      ],
      [['per', 'api']],
      [['db', 'api', 'web']],
    ],
  },
};
