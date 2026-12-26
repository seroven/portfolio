import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'Vocalis',
  kind: 'secondary',
  order: 6,
  environment: 'night',
  platform: 'web',
  technologies: [],
  status: null,
  role: 'fullstack',
  sampleData: false,
  links: [],
  videos: [{ device: 'browser', file: null }],
  screenshots: [
    { feature: 1, device: 'browser', file: null },
    { feature: 2, device: 'browser', file: null },
    { feature: 3, device: 'browser', file: null },
  ],
  map: {
    shape: 5,
    islands: [
      { id: 'spo', piece: 'music', place: [-13, -8], onPhone: [-5, 0] },
      { id: 'let', piece: 'lyrics', place: [-13, 9], onPhone: [5, 0] },
      { id: 'ed', piece: 'web', place: [1, 0], onPhone: [-5, 1] },
      { id: 'pra', piece: 'mic', place: [14, 1], onPhone: [5, 1] },
    ],
    steps: [
      [
        ['spo', 'ed'],
        ['let', 'ed'],
      ],
      [['ed']],
      [['ed', 'pra']],
    ],
  },
};
