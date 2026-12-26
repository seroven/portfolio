import type { Localized } from '../i18n/languages';

export interface Job {
  id: string;
  dates: Localized;
  jobTitle: Localized;
  /** Un texto solo es un nombre propio, que no se traduce. */
  company: string | Localized;
  achievements: { title: Localized; text: Localized }[];
}

/** Con qué gestiona el trabajo. Va en la superficie, sin rótulo. */
export const MANAGEMENT = ['Scrum', 'Jira', 'Notion'];

/**
 * Un puesto por capa de hielo, del más nuevo al más antiguo. El CV junta los
 * dos de Grupo Flesan en uno a propósito: aquí van separados. La escena tiene
 * tres capas dibujadas: ver `src/environments/drill/stages.ts`.
 */
export const EXPERIENCE: Job[] = [
  {
    id: 'specialist',
    dates: { es: 'Nov 2026 – hoy', en: 'Nov 2026 – today' },
    jobTitle: {
      es: 'Especialista en Desarrollo y Arquitectura',
      en: 'Development & Architecture Specialist',
    },
    company: 'Grupo Flesan',
    achievements: [
      {
        title: { es: 'Estándares', en: 'Standards' },
        text: {
          es: 'definí el stack y las plantillas en Vue 3 y Django que usa la empresa.',
          en: 'I defined the stack and the Vue 3 and Django templates the company uses.',
        },
      },
      {
        title: { es: 'FBS con IA', en: 'FBS with AI' },
        text: {
          es: 'proyectos de 3 o 4 meses, ahora en 3 o 4 semanas, con un harness para agentes de código.',
          en: 'projects that took 3 or 4 months now take 3 or 4 weeks, with a harness for coding agents.',
        },
      },
      {
        title: { es: 'CI/CD', en: 'CI/CD' },
        text: {
          es: 'cada aplicación de FBS puede publicarse sin arrastrar a las demás.',
          en: 'each FBS app can ship without dragging the others along.',
        },
      },
      {
        title: { es: 'Equipo', en: 'Team' },
        text: {
          es: 'oriento a los nuevos en buenas prácticas.',
          en: 'I guide new members on good practices.',
        },
      },
    ],
  },
  {
    id: 'analista',
    dates: { es: 'Oct 2023 – nov 2026', en: 'Oct 2023 – Nov 2026' },
    jobTitle: { es: 'Analista de Sistemas', en: 'Systems Analyst' },
    company: 'Grupo Flesan',
    achievements: [
      {
        title: { es: 'Solicitud de fondos', en: 'Fund requests' },
        text: {
          es: 'aprobaciones de 4 o 5 días a menos de uno, y 90 % menos errores en pagos.',
          en: 'approvals went from 4 or 5 days to less than one, with 90% fewer payment errors.',
        },
      },
      {
        title: { es: 'EPLA', en: 'EPLA' },
        text: {
          es: 'reemplazó el Excel de Seguridad y Salud. 3.000 usuarios y unos 5.000 reportes al mes.',
          en: 'replaced the Health and Safety spreadsheets. 3,000 users and about 5,000 reports a month.',
        },
      },
      {
        title: { es: 'App y bot con IA', en: 'App and AI bot' },
        text: {
          es: 'EPLA en Android, iOS y WhatsApp.',
          en: 'EPLA on Android, iOS and WhatsApp.',
        },
      },
      {
        title: { es: 'Préstamos entre empresas', en: 'Intercompany loans' },
        text: {
          es: 'de hojas de cálculo a un solo sistema para el grupo en Chile.',
          en: 'from spreadsheets to a single system for the group in Chile.',
        },
      },
    ],
  },
  {
    id: 'freelance',
    dates: { es: 'Ene – ago 2023', en: 'Jan – Aug 2023' },
    jobTitle: { es: 'Backend freelance', en: 'Freelance backend' },
    company: { es: 'Proyectos por contrato', en: 'Contract projects' },
    achievements: [
      {
        title: { es: 'Agua potable', en: 'Drinking water' },
        text: {
          es: 'monitoreo nacional para una entidad de gobierno.',
          en: 'nationwide monitoring for a government agency.',
        },
      },
      {
        title: { es: 'Sistema inmobiliario', en: 'Real estate system' },
        text: {
          es: 'de la adquisición a la liquidación.',
          en: 'from acquisition to settlement.',
        },
      },
    ],
  },
];

/** Los del CV. Se ven en la capa más honda, con el puesto más antiguo. */
export const EDUCATION: {
  dates: Localized;
  study: Localized;
  place: string;
}[] = [
  {
    dates: { es: '2023', en: '2023' },
    study: { es: 'Gestión de Proyectos', en: 'Project Management' },
    place: 'ZEGEL IPAE',
  },
  {
    dates: { es: '2021 – 2022', en: '2021 – 2022' },
    study: {
      es: 'Desarrollo de Sistemas de Información',
      en: 'Information Systems Development',
    },
    place: 'IDAT',
  },
];
