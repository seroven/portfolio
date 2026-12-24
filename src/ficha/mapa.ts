import { enRatoLibre } from '../motor/ocio';
import type { montarMapa } from './escena';

const uno = (selector: string) => document.querySelector<HTMLElement>(selector);
const todos = (selector: string) => [
  ...document.querySelectorAll<HTMLElement>(selector),
];

let mapa: ReturnType<typeof montarMapa> = null;

/** Pasa el texto de "Por dentro" a carteles sobre las islas, que se tocan. */
export function ponerMapa() {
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

/** Muestra lo que hace una isla y cierra las demás. */
function abrir(elegida?: Element) {
  for (const boton of todos('[data-isla] button')) {
    const abierta =
      boton === elegida && boton.getAttribute('aria-expanded') !== 'true';
    boton.setAttribute('aria-expanded', String(abierta));
  }
}

export function iniciarMapa() {
  document.addEventListener('click', ({ target }) => {
    const boton =
      target instanceof Element && target.closest('[data-dentro] button');
    if (!boton) return;
    if (!boton.matches('[data-paso]')) return abrir(boton);
    const paso = todos('[data-paso]').indexOf(boton as HTMLElement);
    marcarPaso(paso);
    mapa?.irAPaso(paso);
  });
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape') abrir();
  });
}
