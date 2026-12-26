import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'FBS',
  kind: 'main',
  order: 2,
  environment: 'ice',
  platform: 'web',
  technologies: ['React', 'Express', 'TypeScript', 'GitHub Actions'],
  status: 'production',
  sampleData: true,
  links: [],
  videos: [
    { device: 'browser', file: 'inicio.mp4' },
    { device: 'browser', file: 'control-pr.mp4' },
    { device: 'browser', file: 'nueva-app.mp4' },
    { device: 'browser', file: 'pase.mp4' },
    { device: 'browser', file: 'componentes.mp4' },
  ],
  screenshots: [
    { feature: 1, device: 'browser', file: 'captura-nueva-app.png' },
    { feature: 1, device: 'browser', file: 'captura-edificio.png' },
    { feature: 1, device: 'browser', file: 'captura-reglas.png' },
    { feature: 2, device: 'browser', file: 'captura-inicio.png' },
    { feature: 2, device: 'browser', file: 'captura-aplicacion.png' },
    { feature: 3, device: 'browser', file: 'captura-pr-bloqueado.png' },
    { feature: 3, device: 'browser', file: 'captura-pr-aprobado.png' },
    { feature: 4, device: 'browser', file: 'captura-pase.png' },
    { feature: 5, device: 'browser', file: 'captura-permisos.png' },
    { feature: 5, device: 'browser', file: 'captura-accesos.png' },
    { feature: 5, device: 'browser', file: 'captura-tabla.png' },
    { feature: 5, device: 'browser', file: 'captura-graficos.png' },
  ],
  map: {
    shape: 1,
    islands: [
      { id: 'ag', piece: 'ai', place: [-17, 0], onPhone: [-5, 0] },
      { id: 'una', piece: 'web', place: [-7, -13], onPhone: [-5, 1] },
      { id: 'otra', piece: 'web', place: [-7, 13], onPhone: [5, 1] },
      { id: 'com', piece: 'api', place: [-5, 0], onPhone: [5, 0] },
      { id: 'con', piece: 'gate', place: [6, 0], onPhone: [-5, 2] },
      { id: 'qa', piece: 'crane', place: [15, -10], onPhone: [5, 2] },
      { id: 'ini', piece: 'lighthouse', place: [16, 9], onPhone: [-5, 3] },
    ],
    steps: [
      [
        ['ag', 'una'],
        ['ag', 'otra'],
      ],
      [
        ['com', 'una'],
        ['com', 'otra'],
      ],
      [
        ['una', 'con'],
        ['otra', 'con'],
      ],
      [['con', 'qa', 'ini']],
    ],
  },
};
