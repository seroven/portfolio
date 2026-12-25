import type { Localized } from '../i18n/languages';

export interface Level {
  id: string;
  title: Localized;
  phrase: Localized;
  /** Un texto solo es un nombre propio, que no se traduce. */
  technologies: (string | Localized)[];
}

/**
 * Un nivel del iceberg por área, de arriba abajo. Son las del CV, salvo
 * Go, que se dejó fuera a propósito: si cambia uno, se cambia el otro.
 */
export const SKILLS: Level[] = [
  {
    id: 'web',
    title: { es: 'Web y móvil', en: 'Web & mobile' },
    phrase: {
      es: 'La primera versión de una app móvil, lista en un día.',
      en: 'The first version of a mobile app, ready in one day.',
    },
    technologies: [
      'React',
      'Vue 3',
      'Angular',
      'TypeScript',
      'JavaScript',
      'Tailwind CSS',
      'shadcn/ui',
      'Pinia',
      'PrimeVue',
      'Flutter',
      'Firebase',
    ],
  },
  {
    id: 'backend',
    title: { es: 'Backend', en: 'Backend' },
    phrase: {
      es: 'Cargas que tomaban de 3 a 5 minutos ahora toman de 3 a 4 segundos.',
      en: 'Loads that took 3 to 5 minutes now take 3 to 4 seconds.',
    },
    technologies: [
      'Node.js',
      'Express',
      'ASP.NET',
      'Django',
      'Laravel',
      { es: 'APIs REST', en: 'REST APIs' },
      'JWT',
      'DDD',
      { es: 'Patrón repository', en: 'Repository pattern' },
    ],
  },
  {
    id: 'ai',
    title: { es: 'IA', en: 'AI' },
    phrase: {
      es: 'Un tutor para niños y un bot que recibe reportes por WhatsApp.',
      en: 'A tutor for kids and a bot that takes reports over WhatsApp.',
    },
    technologies: [
      { es: 'API de Gemini', en: 'Gemini API' },
      'Bots',
      { es: 'Agentes de código', en: 'Coding agents' },
      { es: 'Ingeniería de contexto', en: 'Context engineering' },
      'Harness',
      { es: 'Control de tokens', en: 'Token control' },
    ],
  },
  {
    id: 'data',
    title: { es: 'Datos', en: 'Data' },
    phrase: {
      es: 'Procesos que vivían en Excel, ahora en un solo sistema.',
      en: 'Processes that lived in Excel, now in a single system.',
    },
    technologies: ['PostgreSQL', 'SQL Server', 'MySQL', 'Supabase'],
  },
  {
    id: 'deployment',
    title: { es: 'Despliegue', en: 'Deployment' },
    phrase: {
      es: 'Cada aplicación se publica sola, sin tocar a las demás.',
      en: 'Each app ships on its own, without touching the others.',
    },
    technologies: [
      'GitHub Actions',
      { es: 'Pruebas', en: 'Testing' },
      'Git',
      'GitLab',
      'Render',
      'Cloudinary',
      { es: 'Docker básico', en: 'Basic Docker' },
    ],
  },
];
