import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'Seroven',
  kind: 'secondary',
  order: 6,
  environment: 'night',
  platform: 'web',
  technologies: ['Astro', 'TypeScript', 'Three.js', 'Playwright'],
  status: 'development',
  role: 'fullstack',
  sampleData: false,
  links: [{ kind: 'repository', url: 'https://github.com/seroven/portfolio' }],
  videos: [{ device: 'browser', file: null }],
  screenshots: [
    { feature: 1, device: 'browser', file: null },
    { feature: 2, device: 'browser', file: null },
    { feature: 3, device: 'browser', file: null },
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
