import type { EnIdiomas } from '../i18n/idiomas';

export interface Nivel {
  id: string;
  titulo: EnIdiomas;
  frase: EnIdiomas;
  /** Un texto solo es un nombre propio, que no se traduce. */
  tecnologias: (string | EnIdiomas)[];
}

/**
 * Un nivel del iceberg por área, de arriba abajo. Son las del CV, salvo
 * Go, que se dejó fuera a propósito: si cambia uno, se cambia el otro.
 */
export const HABILIDADES: Nivel[] = [
  {
    id: 'web',
    titulo: { es: 'Web y móvil', en: 'Web & mobile' },
    frase: {
      es: 'La primera versión de una app móvil, lista en un día.',
      en: 'The first version of a mobile app, ready in one day.',
    },
    tecnologias: [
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
    titulo: { es: 'Backend', en: 'Backend' },
    frase: {
      es: 'Cargas que tomaban de 3 a 5 minutos ahora toman de 3 a 4 segundos.',
      en: 'Loads that took 3 to 5 minutes now take 3 to 4 seconds.',
    },
    tecnologias: [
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
    id: 'ia',
    titulo: { es: 'IA', en: 'AI' },
    frase: {
      es: 'Un tutor para niños y un bot que recibe reportes por WhatsApp.',
      en: 'A tutor for kids and a bot that takes reports over WhatsApp.',
    },
    tecnologias: [
      { es: 'API de Gemini', en: 'Gemini API' },
      'Bots',
      { es: 'Agentes de código', en: 'Coding agents' },
      { es: 'Ingeniería de contexto', en: 'Context engineering' },
      'Harness',
      { es: 'Control de tokens', en: 'Token control' },
    ],
  },
  {
    id: 'datos',
    titulo: { es: 'Datos', en: 'Data' },
    frase: {
      es: 'Procesos que vivían en Excel, ahora en un solo sistema.',
      en: 'Processes that lived in Excel, now in a single system.',
    },
    tecnologias: ['PostgreSQL', 'SQL Server', 'MySQL', 'Supabase'],
  },
  {
    id: 'despliegue',
    titulo: { es: 'Despliegue', en: 'Deployment' },
    frase: {
      es: 'Cada aplicación se publica sola, sin tocar a las demás.',
      en: 'Each app ships on its own, without touching the others.',
    },
    tecnologias: [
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
