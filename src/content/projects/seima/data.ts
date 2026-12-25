import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'SEIMA',
  kind: 'main',
  order: 4,
  environment: 'sunset',
  platform: 'both',
  technologies: ['Astro', 'React', 'Express', 'PostgreSQL'],
  status: 'production',
  sampleData: false,
  links: [{ kind: 'web', url: 'https://seima.com.pe' }],
  videos: [
    { device: 'browser', file: null },
    { device: 'phone', file: null },
  ],
  screenshots: [
    { feature: 1, device: 'browser', file: null },
    { feature: 2, device: 'phone', file: null },
    { feature: 3, device: 'browser', file: null },
  ],
  map: {
    shape: 3,
    islands: [
      { id: 'app', piece: 'mobile', place: [-16, 0], onPhone: [-5, 0] },
      { id: 'api', piece: 'api', place: [-6, 3], onPhone: [5, 0] },
      { id: 'db', piece: 'db', place: [2, -14], onPhone: [-5, 1] },
      { id: 'fot', piece: 'photos', place: [5, 2], onPhone: [5, 1] },
      { id: 'ren', piece: 'crane', place: [3, 17], onPhone: [-5, 2] },
      { id: 'web', piece: 'web', place: [16, 5], onPhone: [5, 2] },
    ],
    steps: [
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
