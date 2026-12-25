import { enRatoLibre } from '../motor/ocio';
import { buscar as uno, buscarTodos as todos } from '../transiciones/vista';
import type { montarMapa } from './escena';

let mapa: ReturnType<typeof montarMapa> = null;

/**
 * Le pone a cada pingüino uno de sus nombres, al azar en cada visita. Se sortea
 * una vez por pieza: las islas iguales traen su lista corrida y no coinciden.
 */
function nombrarPinguinos() {
  const sorteo = new Map<string, number>();
  for (const isla of todos('[data-isla]')) {
    const pieza = isla.dataset.pieza!;
    const azar = sorteo.get(pieza) ?? Math.random();
    sorteo.set(pieza, azar);
    const nombres = isla.querySelectorAll<HTMLElement>('[data-pinguino]');
    nombres.forEach((nombre, i) => {
      nombre.hidden = i !== Math.floor(azar * nombres.length);
    });
  }
}

/** Pasa el texto de "Por dentro" a carteles sobre las islas. */
export function ponerMapa() {
  nombrarPinguinos();
  uno('[data-dentro]')?.toggleAttribute('data-con-mapa', true);
  for (const boton of todos('[data-dentro] button')) boton.hidden = false;
}

/** Sin escena no hay nada que tocar: queda todo el texto a la vista. */
export function quitarMapa() {
  uno('[data-dentro]')?.removeAttribute('data-con-mapa');
  for (const boton of todos('[data-dentro] button')) boton.hidden = true;
}

function marcarPaso(paso: number) {
  todos('[data-paso]').forEach((boton, i) => {
    if (i === paso) boton.setAttribute('aria-current', 'step');
    else boton.removeAttribute('aria-current');
  });
  // Las islas de ese paso, que el HTML ya trae.
  const islas = todos('[data-paso]')[paso]?.dataset.paso?.split(' ') ?? [];
  for (const isla of todos('[data-isla]')) {
    isla.toggleAttribute('data-activa', islas.includes(isla.dataset.isla!));
  }
}

/** Cambia de escena al cambiar de ficha. Con `null` solo suelta la anterior. */
export function conectarMapa(montar: typeof montarMapa | null) {
  mapa?.desmontar();
  mapa = null;
  const seccion = uno('[data-mapa]');
  const lienzo = seccion?.querySelector('canvas');
  if (!montar || !seccion || !lienzo) return;
  const nuevo = montar(seccion, lienzo, seccion.dataset.mapa!, marcarPaso);
  mapa = nuevo;
  // Después de la entrada a la ficha: armarlo al llegar se notaría.
  setTimeout(() => {
    enRatoLibre(() => mapa === nuevo && nuevo?.adelantar());
  }, 1500);
}

/** Para que no se abran todas al cruzar el mapa con el mouse. */
const ESPERA_MOUSE = 80;
let espera = 0;

/** El pingüino de una isla cuenta qué hace su pieza, y los demás se callan. */
function abrir(elegida?: Element | null) {
  clearTimeout(espera);
  for (const boton of todos('[data-isla] button')) {
    boton.setAttribute('aria-expanded', String(boton === elegida));
  }
}

const botonDe = (objetivo: EventTarget | null) =>
  objetivo instanceof Element
    ? objetivo.closest<HTMLElement>('[data-dentro] button')
    : null;
const islaDe = (objetivo: EventTarget | null) => {
  const boton = botonDe(objetivo);
  return boton?.matches('[data-isla] *') ? boton : null;
};

/** Con el mouse basta pasar por la isla; con el dedo se toca. */
function escucharIslas() {
  let conMouse = false;
  document.addEventListener('pointerover', ({ target, pointerType }) => {
    const boton = pointerType === 'mouse' && islaDe(target);
    if (!boton) return;
    clearTimeout(espera);
    espera = window.setTimeout(() => abrir(boton), ESPERA_MOUSE);
  });
  document.addEventListener('pointerout', ({ target, pointerType }) => {
    if (pointerType === 'mouse' && islaDe(target)) abrir();
  });
  document.addEventListener('pointerdown', ({ pointerType }) => {
    conMouse = pointerType === 'mouse';
  });
  document.addEventListener('focusin', ({ target }) => {
    const boton = islaDe(target);
    if (boton?.matches(':focus-visible')) abrir(boton);
  });
  document.addEventListener('focusout', ({ target }) => {
    if (islaDe(target)) abrir();
  });
  document.addEventListener('click', ({ target, detail }) => {
    const boton = islaDe(target);
    // Sin puntero (teclado o lector de pantalla), activarla siempre la abre.
    if (boton && detail === 0) return abrir(boton);
    if (boton && conMouse) return;
    const abierta = boton?.getAttribute('aria-expanded') === 'true';
    abrir(abierta ? null : boton);
  });
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape') abrir();
  });
}

export function iniciarMapa() {
  escucharIslas();
  document.addEventListener('click', ({ target }) => {
    const boton = botonDe(target);
    if (!boton?.matches('[data-paso]')) return;
    const paso = todos('[data-paso]').indexOf(boton);
    marcarPaso(paso);
    mapa?.irAPaso(paso);
  });
}
