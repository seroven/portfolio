import type { Ambiente } from './escena';

export interface ProyectoLab {
  id: string;
  nombre: string;
  ambiente: Ambiente;
}

export const proyectos: ProyectoLab[] = [
  { id: 'epla', nombre: 'EPLA', ambiente: 'dia' },
  { id: 'erp', nombre: 'ERP', ambiente: 'hielo' },
  { id: 'seima', nombre: 'SEIMA', ambiente: 'atardecer' },
];
