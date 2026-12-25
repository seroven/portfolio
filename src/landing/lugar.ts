import { buscarTodos } from '../transiciones/vista';

const SECCIONES = '[data-inmersion], [data-lamina], [data-perforacion]';

/** Sección a la vista, su largo y qué parte de ella se lleva bajada. */
let lugar: { seccion: HTMLElement; largo: number; parte: number } | null = null;
let ventana = '';

const medirVentana = () => `${innerWidth} ${innerHeight}`;

function anotar() {
  // El navegador mueve la página al girar: eso no es un lugar elegido.
  if (medirVentana() !== ventana) return;
  const seccion = [...buscarTodos(SECCIONES)].findLast(
    (s) => s.getBoundingClientRect().top <= innerHeight / 2,
  );
  if (!seccion) {
    lugar = null;
    return;
  }
  const { top, height: largo } = seccion.getBoundingClientRect();
  lugar = { seccion, largo, parte: -top / largo };
}

function recuperar() {
  ventana = medirVentana();
  if (!lugar?.seccion.isConnected) return;
  const { top, height } = lugar.seccion.getBoundingClientRect();
  // La barra del navegador también cambia la ventana, pero no las secciones.
  if (Math.abs(height - lugar.largo) < 1) return;
  lugar.largo = height;
  scrollTo({ top: top + scrollY + lugar.parte * height, behavior: 'instant' });
}

/**
 * Las secciones miden varios altos de pantalla. Al girar el celular cambian de
 * largo y, sin esto, se acaba en otra parte de la página.
 */
export function iniciarLugar() {
  ventana = medirVentana();
  addEventListener('scroll', anotar, { passive: true });
  addEventListener('resize', recuperar);
  document.addEventListener('astro:page-load', anotar);
}
