import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'EPLA',
  kind: 'main',
  order: 1,
  environment: 'day',
  platform: 'both',
  technologies: ['Flutter', 'Vue', 'Django', 'MySQL'],
  status: 'production',
  sampleData: true,
  links: [],
  videos: [
    { device: 'browser', file: 'historia.mp4' },
    { device: 'browser', file: 'crear.mp4' },
    { device: 'browser', file: 'tarjeta-roja.mp4' },
    { device: 'browser', file: 'detalle.mp4' },
    { device: 'phone', file: 'app-crear.mp4' },
    { device: 'phone', file: 'app-detalle.mp4' },
    { device: 'phone', file: 'app-tarjeta-roja.mp4' },
  ],
  screenshots: [
    { feature: 1, device: 'browser', file: 'captura-lista.png' },
    { feature: 1, device: 'phone', file: 'captura-app-lista.png' },
    { feature: 2, device: 'browser', file: 'captura-detalle.png' },
    { feature: 2, device: 'browser', file: 'captura-correccion.png' },
    { feature: 2, device: 'phone', file: 'captura-app-detalle.png' },
    { feature: 3, device: 'browser', file: 'captura-operacion.png' },
    { feature: 3, device: 'browser', file: 'captura-tiempos.png' },
    { feature: 3, device: 'browser', file: 'captura-tarjeta-roja.png' },
  ],
  map: {
    shape: 0,
    islands: [
      { id: 'app', piece: 'mobile', place: [-15, -8], onPhone: [-5, 0] },
      { id: 'bot', piece: 'chat', place: [-15, 9], onPhone: [5, 0] },
      { id: 'web', piece: 'web', place: [0, -10], onPhone: [-5, 1] },
      { id: 'api', piece: 'api', place: [0, 3], onPhone: [5, 1] },
      { id: 'db', piece: 'db', place: [15, -7], onPhone: [-5, 2] },
      { id: 'cor', piece: 'email', place: [15, 9], onPhone: [5, 2] },
    ],
    steps: [
      [
        ['app', 'api'],
        ['web', 'api'],
        ['bot', 'api'],
      ],
      [['api', 'db']],
      [['api', 'cor']],
      [['db', 'api', 'web']],
    ],
  },
};
