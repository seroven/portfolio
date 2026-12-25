import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'ERP',
  kind: 'main',
  order: 2,
  environment: 'ice',
  platform: 'web',
  technologies: ['TypeScript', 'GitHub Actions', 'Cursor'],
  status: 'production',
  sampleData: true,
  links: [],
  videos: [{ device: 'browser', file: null }],
  screenshots: [
    { feature: 1, device: 'browser', file: null },
    { feature: 2, device: 'browser', file: null },
    { feature: 3, device: 'browser', file: null },
  ],
  map: {
    shape: 1,
    islands: [
      { id: 'reg', piece: 'rules', place: [-15, -5], onPhone: [-5, 0] },
      { id: 'ag', piece: 'ai', place: [-6, 5], onPhone: [5, 0] },
      { id: 'ci', piece: 'crane', place: [3, -5], onPhone: [-5, 1] },
      { id: 'ini', piece: 'lighthouse', place: [14, -15], onPhone: [5, 1] },
      { id: 'fon', piece: 'web', place: [16, 2], onPhone: [-5, 2] },
      { id: 'pre', piece: 'web', place: [5, 14], onPhone: [5, 2] },
    ],
    steps: [
      [['reg', 'ag']],
      [['ag', 'ci']],
      [['ci', 'fon']],
      [['ini'], ['pre']],
    ],
    connections: [
      ['ci', 'ini'],
      ['ci', 'pre'],
    ],
  },
};
