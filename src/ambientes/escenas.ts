import { epla } from './epla/escena';
import { erp } from './erp/escena';
import { eva } from './eva/escena';
import { profy } from './profy/escena';
import { seima } from './seima/escena';
import { taskia } from './taskia/escena';
import { vocalis } from './vocalis/escena';
import type { EscenaProyecto } from './tipos';

/** Para sumar una escena: su carpeta y una línea aquí. */
export const ESCENAS: Record<string, EscenaProyecto> = {
  epla,
  erp,
  eva,
  seima,
  taskia,
  vocalis,
  profy,
};

const nada = () => {};

/** Un proyecto sin escena propia se ve igual, solo con su ambiente. */
export const escenaDe = (id: string): EscenaProyecto =>
  ESCENAS[id] ?? { orilla: nada, rastro: nada, cine: nada };
