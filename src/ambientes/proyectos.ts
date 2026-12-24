import { epla } from './epla';
import { erp } from './erp';
import { eva } from './eva';
import { profy } from './profy';
import { seima } from './seima';
import { taskia } from './taskia';
import { vocalis } from './vocalis';

/** Para sumar un proyecto: su carpeta y una línea aquí. */
export const PROYECTOS = { epla, erp, eva, seima, taskia, vocalis, profy };
export type IdProyecto = keyof typeof PROYECTOS;
