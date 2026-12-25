const root = document.documentElement;
/** Lo que dura la aparición en `transitions.css`, con un margen. */
const APPEARING = 650;
let clock: ReturnType<typeof setTimeout> | undefined;

/** Mientras la cámara viaja, los textos de la landing no dan tiempo de leerse. */
export function hideTexts() {
  clearTimeout(clock);
  root.dataset.texts = 'hidden';
}

export function showTexts() {
  if (root.dataset.texts !== 'hidden') return;
  root.dataset.texts = 'arriving';
  clock = setTimeout(() => delete root.dataset.texts, APPEARING);
}
