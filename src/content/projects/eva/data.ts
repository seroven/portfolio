import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'EVA',
  kind: 'main',
  order: 3,
  environment: 'blizzard',
  platform: 'web',
  technologies: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL'],
  status: null,
  sampleData: true,
  links: [],
  videos: [{ device: 'browser', file: null }],
  screenshots: [
    { feature: 1, device: 'browser', file: null },
    { feature: 2, device: 'browser', file: null },
    { feature: 3, device: 'browser', file: null },
  ],
  map: {
    shape: 2,
    islands: [
      { id: 'web', piece: 'web', place: [-15, -8], onPhone: [-5, 0] },
      { id: 'ext', piece: 'antenna', place: [-15, 9], onPhone: [5, 0] },
      { id: 'api', piece: 'api', place: [-3, 0], onPhone: [-5, 1] },
      { id: 'rel', piece: 'clock', place: [7, -9], onPhone: [5, 1] },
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
      [['api', 'rel']],
      [['rel', 'api', 'web']],
    ],
  },
};
