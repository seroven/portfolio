import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'Profy',
  kind: 'secondary',
  order: 7,
  environment: 'sunset',
  platform: 'mobile',
  technologies: ['Flutter', 'Riverpod', 'SQLite'],
  status: 'production',
  role: 'fullstack',
  sampleData: true,
  links: [
    {
      kind: 'repository',
      url: 'https://github.com/seroven/profy/tree/staging',
    },
  ],
  videos: [
    { device: 'phone', file: 'armar.mp4' },
    { device: 'phone', file: 'pdf.mp4' },
    { device: 'phone', file: 'plantilla.mp4' },
    { device: 'phone', file: 'guia.mp4' },
  ],
  screenshots: [
    { feature: 1, device: 'phone', file: 'captura-item.png' },
    { feature: 1, device: 'phone', file: 'captura-editor.png' },
    { feature: 1, device: 'phone', file: 'captura-totales.png' },
    { feature: 1, device: 'phone', file: 'captura-bloques.png' },
    { feature: 1, device: 'phone', file: 'captura-guia.png' },
    { feature: 2, device: 'phone', file: 'captura-plantillas.png' },
    { feature: 2, device: 'phone', file: 'captura-selector.png' },
    { feature: 3, device: 'phone', file: 'captura-pdf.png' },
    { feature: 3, device: 'phone', file: 'captura-terminada.png' },
    { feature: 3, device: 'phone', file: 'captura-lista.png' },
  ],
  map: {
    shape: 6,
    islands: [
      { id: 'app', piece: 'mobile', place: [-15, 0], onPhone: [-5, 0] },
      { id: 'edi', piece: 'form', place: [-4, 3], onPhone: [5, 0] },
      { id: 'cal', piece: 'rules', place: [4, -10], onPhone: [5, 1] },
      { id: 'db', piece: 'db', place: [6, 13], onPhone: [-5, 1] },
      { id: 'doc', piece: 'doc', place: [16, 1], onPhone: [-5, 2] },
    ],
    steps: [
      [['app', 'edi']],
      [['edi', 'cal']],
      [['edi', 'db']],
      [['db', 'doc']],
    ],
  },
};
