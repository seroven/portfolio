import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'Seroven',
  kind: 'secondary',
  order: 6,
  environment: 'day',
  platform: 'web',
  technologies: ['Astro', 'TypeScript', 'Three.js', 'Playwright'],
  status: 'production',
  role: 'fullstack',
  sampleData: false,
  links: [
    { kind: 'web', url: 'https://seroven.dev' },
    { kind: 'repository', url: 'https://github.com/seroven/portfolio' },
  ],
  videos: [
    { device: 'browser', file: 'cine.mp4' },
    { device: 'browser', file: 'landing.mp4' },
    { device: 'browser', file: 'mapa.mp4' },
    { device: 'phone', file: 'celular.mp4' },
  ],
  screenshots: [
    { feature: 1, device: 'browser', file: 'captura-cine.png' },
    { feature: 1, device: 'browser', file: 'captura-ficha.png' },
    { feature: 1, device: 'browser', file: 'captura-mapa.png' },
    { feature: 2, device: 'browser', file: 'captura-prototipo.png' },
    { feature: 2, device: 'browser', file: 'captura-sitio.png' },
    { feature: 3, device: 'browser', file: 'captura-skill.png' },
    { feature: 3, device: 'browser', file: 'captura-documento.png' },
    { feature: 3, device: 'browser', file: 'captura-carpetas.png' },
  ],
  map: {
    shape: 5,
    islands: [
      { id: 'rul', piece: 'rules', place: [-16, -8], onPhone: [-5, 0] },
      { id: 'ia', piece: 'ai', place: [-14, 8], onPhone: [5, 0] },
      { id: 'doc', piece: 'doc', place: [-3, -2], onPhone: [5, 1] },
      { id: 'pru', piece: 'gate', place: [5, 10], onPhone: [-5, 1] },
      { id: 'des', piece: 'crane', place: [8, -9], onPhone: [-5, 2] },
      { id: 'web', piece: 'web', place: [17, 2], onPhone: [5, 2] },
    ],
    steps: [
      [['rul', 'ia']],
      [['ia', 'doc']],
      [['doc', 'pru']],
      [['pru', 'des', 'web']],
    ],
  },
};
