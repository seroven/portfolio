import type { Taller } from '../../../motor/elementos/taller';
import type { NombrePieza } from '../../../proyectos/arquitectura';
import { ponerReloj } from './reloj';
import { ponerCorreo } from './correo';
import { ponerAntena } from './antena';
import { ponerWeb } from './web';
import { ponerMovil } from './movil';
import { ponerChat } from './chat';
import { ponerIa } from './ia';
import { ponerApi } from './api';
import { ponerDb } from './db';
import { ponerFotos } from './fotos';
import { ponerGrua } from './grua';
import { ponerFaro } from './faro';
import { ponerReglas } from './reglas';
import { ponerMusica } from './musica';
import { ponerMicro } from './micro';
import { ponerLetra } from './letra';
import { ponerForm } from './form';
import { ponerDoc } from './doc';

/** El dibujo de cada pieza del catálogo: si falta uno, no compila. */
export const PIEZAS: Record<NombrePieza, (taller: Taller) => void> = {
  reloj: ponerReloj,
  correo: ponerCorreo,
  antena: ponerAntena,
  web: ponerWeb,
  movil: ponerMovil,
  chat: ponerChat,
  ia: ponerIa,
  api: ponerApi,
  db: ponerDb,
  fotos: ponerFotos,
  grua: ponerGrua,
  faro: ponerFaro,
  reglas: ponerReglas,
  musica: ponerMusica,
  micro: ponerMicro,
  letra: ponerLetra,
  form: ponerForm,
  doc: ponerDoc,
};
export type { NombrePieza };
