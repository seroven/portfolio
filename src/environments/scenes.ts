import { epla } from './epla/scene';
import { erp } from './erp/scene';
import { eva } from './eva/scene';
import { profy } from './profy/scene';
import { seima } from './seima/scene';
import { taskia } from './taskia/scene';
import { vocalis } from './vocalis/scene';
import type { ProjectScene } from './types';

/** Para sumar una escena: su carpeta y una línea aquí. */
export const SCENES: Record<string, ProjectScene> = {
  epla,
  erp,
  eva,
  seima,
  taskia,
  vocalis,
  profy,
};

const nothing = () => {};

/** Un proyecto sin escena propia se ve igual, solo con su ambiente. */
export const sceneOf = (id: string): ProjectScene =>
  SCENES[id] ?? { shore: nothing, trail: nothing, cinema: nothing };
