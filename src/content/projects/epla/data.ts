import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'EPLA',
  kind: 'main',
  order: 1,
  environment: 'day',
  platform: 'both',
  technologies: ['Flutter', 'WhatsApp'],
  status: 'production',
  sampleData: true,
  links: [],
  videos: [
    { device: 'browser', file: null },
    { device: 'phone', file: null },
  ],
  screenshots: [
    { feature: 1, device: 'browser', file: null },
    { feature: 2, device: 'phone', file: null },
    { feature: 3, device: 'phone', file: null },
  ],
  map: {
    shape: 0,
    islands: [
      { id: 'app', piece: 'mobile', place: [-15, -8], onPhone: [-5, 0] },
      { id: 'bot', piece: 'chat', place: [-15, 9], onPhone: [5, 0] },
      { id: 'ia', piece: 'ai', place: [-5, 9], onPhone: [5, 1] },
      { id: 'api', piece: 'api', place: [4, -3], onPhone: [-5, 1] },
      { id: 'db', piece: 'db', place: [14, 9], onPhone: [5, 2] },
      { id: 'web', piece: 'web', place: [15, -8], onPhone: [-5, 2] },
    ],
    steps: [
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
