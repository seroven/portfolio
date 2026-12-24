import type { IdProyecto } from '../ambientes/proyectos';

export interface ProyectoLab {
  id: IdProyecto;
  nombre: string;
}

export const proyectos: ProyectoLab[] = [
  { id: 'epla', nombre: 'EPLA' },
  { id: 'erp', nombre: 'ERP' },
  { id: 'seima', nombre: 'SEIMA' },
];
