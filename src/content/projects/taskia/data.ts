import type { ProjectData } from '../../../projects/schema';

export const data: ProjectData = {
  name: 'Taskia',
  kind: 'main',
  order: 5,
  environment: 'night',
  platform: 'web',
  technologies: ['React', 'Express', 'Gemini', 'Supabase'],
  status: 'beta',
  sampleData: false,
  links: [],
  videos: [{ device: 'browser', file: null }],
  screenshots: [
    { feature: 1, device: 'browser', file: null },
    { feature: 2, device: 'browser', file: null },
    { feature: 3, device: 'browser', file: null },
  ],
  map: {
    shape: 4,
    islands: [
      { id: 'web', piece: 'web', place: [-15, 0], onPhone: [-5, 0] },
      { id: 'api', piece: 'api', place: [-4, 3], onPhone: [5, 0] },
      { id: 'ia', piece: 'ai', place: [6, -8], onPhone: [-5, 1] },
      { id: 'fot', piece: 'photos', place: [5, 11], onPhone: [5, 1] },
      { id: 'db', piece: 'db', place: [15, 3], onPhone: [0, 2] },
    ],
    steps: [
      [
        ['web', 'api'],
        ['api', 'fot'],
      ],
      [['api', 'ia']],
      [['ia', 'api', 'web']],
      [['api', 'db']],
    ],
  },
};
