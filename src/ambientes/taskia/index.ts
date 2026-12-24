import type { AmbienteProyecto } from '../tipos';
import { taskia as escena } from './escena';
import { mapa } from './mapa';

export const taskia: AmbienteProyecto = { ambiente: 'noche', escena, mapa };
