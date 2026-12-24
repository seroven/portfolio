import type { AmbienteProyecto } from '../tipos';
import { epla as escena } from './escena';
import { mapa } from './mapa';

export const epla: AmbienteProyecto = { ambiente: 'dia', escena, mapa };
