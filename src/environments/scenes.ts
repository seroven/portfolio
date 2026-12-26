import { epla } from './epla/scene';
import { fbs } from './fbs/scene';
import { eva } from './eva/scene';
import { profy } from './profy/scene';
import { seima } from './seima/scene';
import { seroven } from './seroven/scene';
import { taskia } from './taskia/scene';
import type { ProjectScene } from './types';

/** Para sumar una escena: su carpeta y una línea aquí. */
export const SCENES: Record<string, ProjectScene> = {
  epla,
  fbs,
  eva,
  seima,
  taskia,
  seroven,
  profy,
};

const nothing = () => {};

/** Un proyecto sin escena propia se ve igual, solo con su ambiente. */
export const sceneOf = (id: string): ProjectScene =>
  SCENES[id] ?? { shore: nothing, trail: nothing, cinema: nothing };
