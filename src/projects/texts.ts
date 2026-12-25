import type { Language } from '../i18n/languages';
import type { ProjectTexts } from './schema';

type InBoth = Record<Language, string | null>;

/** Para leer un mismo texto de un proyecto en los dos idiomas. */
export const inBoth =
  (texts: Record<Language, ProjectTexts>) =>
  (read: (t: ProjectTexts) => string | null): InBoth => ({
    es: read(texts.es),
    en: read(texts.en),
  });
