import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'Profy',
  kind: 'secondary',
  order: 7,
  environment: 'sunset',
  platform: 'web',
  technologies: [],
  status: null,
  sampleData: false,
  links: [],
  videos: [{ device: 'browser', file: null }],
  screenshots: [
    { feature: 1, device: 'browser', file: null },
    { feature: 2, device: 'browser', file: null },
    { feature: 3, device: 'browser', file: null },
  ],
  map: {
    shape: 6,
    islands: [
      { id: 'con', piece: 'form', place: [-13, -3], onPhone: [-5, 0] },
      { id: 'for', piece: 'web', place: [0, 4], onPhone: [5, 1] },
      { id: 'doc', piece: 'doc', place: [13, -3], onPhone: [-5, 2] },
    ],
    steps: [[['con', 'for']], [['for']], [['for', 'doc']]],
  },
};
