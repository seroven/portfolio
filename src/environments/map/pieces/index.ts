import type { Workshop } from '../../../engine/elements/workshop';
import type { PieceName } from '../../../projects/architecture';
import { putClock } from './clock';
import { putEmail } from './email';
import { putAntenna } from './antenna';
import { putWeb } from './web';
import { putMobile } from './mobile';
import { putChat } from './chat';
import { putAi } from './ai';
import { putApi } from './api';
import { putDb } from './db';
import { putPhotos } from './photos';
import { putCrane } from './crane';
import { putLighthouse } from './lighthouse';
import { putRules } from './rules';
import { putMusic } from './music';
import { putMic } from './mic';
import { putLyrics } from './lyrics';
import { putForm } from './form';
import { putDoc } from './doc';
import { putGate } from './gate';

/** El dibujo de cada pieza del catálogo: si falta uno, no compila. */
export const PIECES: Record<PieceName, (workshop: Workshop) => void> = {
  clock: putClock,
  email: putEmail,
  antenna: putAntenna,
  web: putWeb,
  mobile: putMobile,
  chat: putChat,
  ai: putAi,
  api: putApi,
  db: putDb,
  photos: putPhotos,
  crane: putCrane,
  lighthouse: putLighthouse,
  rules: putRules,
  music: putMusic,
  mic: putMic,
  lyrics: putLyrics,
  form: putForm,
  doc: putDoc,
  gate: putGate,
};
export type { PieceName };
