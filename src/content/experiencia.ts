import type { EnIdiomas } from '../i18n/idiomas';

export interface Puesto {
  id: string;
  fechas: EnIdiomas;
  cargo: EnIdiomas;
  /** Un texto solo es un nombre propio, que no se traduce. */
  empresa: string | EnIdiomas;
  logros: { titulo: EnIdiomas; texto: EnIdiomas }[];
}

/** Con qué gestiona el trabajo. Va en la superficie, sin rótulo. */
export const GESTION = ['Scrum', 'Jira', 'Notion'];

/**
 * Un puesto por capa de hielo, del más nuevo al más antiguo. El CV junta los
 * dos de Grupo Flesan en uno a propósito: aquí van separados. La escena tiene
 * tres capas dibujadas: ver `src/ambientes/perforacion/etapas.ts`.
 */
export const EXPERIENCIA: Puesto[] = [
  {
    id: 'especialista',
    fechas: { es: 'Nov 2026 – hoy', en: 'Nov 2026 – today' },
    cargo: {
      es: 'Especialista en Desarrollo y Arquitectura',
      en: 'Development & Architecture Specialist',
    },
    empresa: 'Grupo Flesan',
    logros: [
      {
        titulo: { es: 'Estándares', en: 'Standards' },
        texto: {
          es: 'definí el stack y las plantillas en Vue 3 y Django que usa la empresa.',
          en: 'I defined the stack and the Vue 3 and Django templates the company uses.',
        },
      },
      {
        titulo: { es: 'ERP con IA', en: 'ERP with AI' },
        texto: {
          es: 'proyectos de 3 o 4 meses, ahora en 3 o 4 semanas, con un harness para agentes de código.',
          en: 'projects that took 3 or 4 months now take 3 or 4 weeks, with a harness for coding agents.',
        },
      },
      {
        titulo: { es: 'CI/CD', en: 'CI/CD' },
        texto: {
          es: 'cada aplicación del ERP se publica sin afectar a las demás.',
          en: 'each ERP app ships without affecting the others.',
        },
      },
      {
        titulo: { es: 'Equipo', en: 'Team' },
        texto: {
          es: 'oriento a los nuevos en buenas prácticas.',
          en: 'I guide new members on good practices.',
        },
      },
    ],
  },
  {
    id: 'analista',
    fechas: { es: 'Oct 2023 – nov 2026', en: 'Oct 2023 – Nov 2026' },
    cargo: { es: 'Analista de Sistemas', en: 'Systems Analyst' },
    empresa: 'Grupo Flesan',
    logros: [
      {
        titulo: { es: 'Solicitud de fondos', en: 'Fund requests' },
        texto: {
          es: 'aprobaciones de 4 o 5 días a menos de uno, y 90 % menos errores en pagos.',
          en: 'approvals went from 4 or 5 days to less than one, with 90% fewer payment errors.',
        },
      },
      {
        titulo: { es: 'EPLA', en: 'EPLA' },
        texto: {
          es: 'reemplazó el Excel de Seguridad y Salud. 3.000 usuarios y unos 5.000 reportes al mes.',
          en: 'replaced the Health and Safety spreadsheets. 3,000 users and about 5,000 reports a month.',
        },
      },
      {
        titulo: { es: 'App y bot con IA', en: 'App and AI bot' },
        texto: {
          es: 'EPLA en Android, iOS y WhatsApp.',
          en: 'EPLA on Android, iOS and WhatsApp.',
        },
      },
      {
        titulo: { es: 'Préstamos entre empresas', en: 'Intercompany loans' },
        texto: {
          es: 'de hojas de cálculo a un solo sistema para el grupo en Chile.',
          en: 'from spreadsheets to a single system for the group in Chile.',
        },
      },
    ],
  },
  {
    id: 'freelance',
    fechas: { es: 'Ene – ago 2023', en: 'Jan – Aug 2023' },
    cargo: { es: 'Backend freelance', en: 'Freelance backend' },
    empresa: { es: 'Proyectos por contrato', en: 'Contract projects' },
    logros: [
      {
        titulo: { es: 'Agua potable', en: 'Drinking water' },
        texto: {
          es: 'monitoreo nacional para una entidad de gobierno.',
          en: 'nationwide monitoring for a government agency.',
        },
      },
      {
        titulo: { es: 'Sistema inmobiliario', en: 'Real estate system' },
        texto: {
          es: 'de la adquisición a la liquidación.',
          en: 'from acquisition to settlement.',
        },
      },
    ],
  },
];

/** Los del CV. Se ven en la capa más honda, con el puesto más antiguo. */
export const ESTUDIOS: {
  fechas: EnIdiomas;
  estudio: EnIdiomas;
  lugar: string;
}[] = [
  {
    fechas: { es: '2023', en: '2023' },
    estudio: { es: 'Gestión de Proyectos', en: 'Project Management' },
    lugar: 'ZEGEL IPAE',
  },
  {
    fechas: { es: '2021 – 2022', en: '2021 – 2022' },
    estudio: {
      es: 'Desarrollo de Sistemas de Información',
      en: 'Information Systems Development',
    },
    lugar: 'IDAT',
  },
];
