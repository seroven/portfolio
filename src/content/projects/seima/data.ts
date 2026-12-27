import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'SEIMA',
  kind: 'main',
  order: 4,
  environment: 'sunset',
  platform: 'both',
  technologies: ['Astro', 'Flutter', 'Express', 'PostgreSQL'],
  status: 'production',
  role: 'architect',
  sampleData: false,
  links: [
    { kind: 'web', url: 'https://seima.com.pe' },
    {
      kind: 'repository',
      url: 'https://github.com/seroven/seima_web/tree/production',
    },
  ],
  videos: [
    { device: 'browser', file: 'portada.mp4' },
    { device: 'browser', file: 'antes-despues.mp4' },
    { device: 'browser', file: 'cotizador.mp4' },
    { device: 'browser', file: 'catalogo.mp4' },
    { device: 'phone', file: 'app-publicar.mp4' },
    { device: 'phone', file: 'app-cotizacion.mp4' },
    { device: 'phone', file: 'app-obras.mp4' },
  ],
  screenshots: [
    { feature: 1, device: 'phone', file: 'captura-app-obras.png' },
    { feature: 1, device: 'phone', file: 'captura-app-nueva.png' },
    { feature: 1, device: 'phone', file: 'captura-app-comparacion.png' },
    { feature: 2, device: 'browser', file: 'captura-comparacion.png' },
    { feature: 2, device: 'browser', file: 'captura-etapas.png' },
    { feature: 3, device: 'browser', file: 'captura-casa.png' },
    { feature: 3, device: 'browser', file: 'captura-catalogo.png' },
    { feature: 3, device: 'browser', file: 'captura-empresas.png' },
    { feature: 4, device: 'browser', file: 'captura-cotizador.png' },
    { feature: 4, device: 'browser', file: 'captura-enviada.png' },
    { feature: 5, device: 'phone', file: 'captura-app-cotizaciones.png' },
    { feature: 5, device: 'phone', file: 'captura-app-cotizacion.png' },
  ],
  map: {
    shape: 3,
    islands: [
      { id: 'app', piece: 'mobile', place: [-15, -1], onPhone: [-5, 0] },
      { id: 'fot', piece: 'photos', place: [-10, -14], onPhone: [5, 0] },
      { id: 'api', piece: 'api', place: [1, 1], onPhone: [5, 1] },
      { id: 'db', piece: 'db', place: [2, -14], onPhone: [5, 2] },
      { id: 'ren', piece: 'crane', place: [15, -8], onPhone: [-5, 2] },
      { id: 'web', piece: 'web', place: [14, 10], onPhone: [-5, 3] },
      { id: 'avi', piece: 'email', place: [-7, 13], onPhone: [-5, 1] },
    ],
    steps: [
      [
        ['app', 'api'],
        ['app', 'fot'],
      ],
      [['api', 'db']],
      [['api', 'ren', 'web']],
      [['web', 'api', 'avi', 'app']],
    ],
  },
};
