import type { AmbienteProyecto } from '../tipos';
import { erp as escena } from './escena';
import { mapa } from './mapa';

export const erp: AmbienteProyecto = { ambiente: 'hielo', escena, mapa };
