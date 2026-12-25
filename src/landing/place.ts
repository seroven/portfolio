import { findAll } from '../transitions/view';

const SECTIONS = '[data-dive], [data-panel], [data-drill]';

/** Sección a la vista, su largo y qué parte de ella se lleva bajada. */
let place: { section: HTMLElement; len: number; part: number } | null = null;
let win = '';

const measureWindow = () => `${innerWidth} ${innerHeight}`;

function note() {
  // El navegador mueve la página al girar: eso no es un lugar elegido.
  if (measureWindow() !== win) return;
  const section = [...findAll(SECTIONS)].findLast(
    (s) => s.getBoundingClientRect().top <= innerHeight / 2,
  );
  if (!section) {
    place = null;
    return;
  }
  const { top, height: len } = section.getBoundingClientRect();
  place = { section, len, part: -top / len };
}

function recover() {
  win = measureWindow();
  if (!place?.section.isConnected) return;
  const { top, height } = place.section.getBoundingClientRect();
  // La barra del navegador también cambia la ventana, pero no las secciones.
  if (Math.abs(height - place.len) < 1) return;
  place.len = height;
  scrollTo({ top: top + scrollY + place.part * height, behavior: 'instant' });
}

/**
 * Las secciones miden varios altos de pantalla. Al girar el celular cambian de
 * largo y, sin esto, se acaba en otra parte de la página.
 */
export function initPlace() {
  win = measureWindow();
  addEventListener('scroll', note, { passive: true });
  addEventListener('resize', recover);
  document.addEventListener('astro:page-load', note);
}
