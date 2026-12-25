/**
 * Durante una transición hay dos páginas a la vez: la nueva y la que se va,
 * que sigue viva dentro de `[data-saliente]`. Lo que busca elementos de la
 * página usa esto para no tocar la que se va.
 */
export const SALIENTE = '[data-saliente]';

export const buscarTodos = (selector: string, raiz: ParentNode = document) =>
  [...raiz.querySelectorAll<HTMLElement>(selector)].filter(
    (e) => raiz !== document || !e.closest(SALIENTE),
  );

export const buscar = (selector: string, raiz: ParentNode = document) =>
  buscarTodos(selector, raiz)[0] ?? null;

/**
 * Al salir de la landing, la barra y "Volver arriba" esperan a que termine el
 * cambio: hasta entonces lo que tienen debajo es casi todo landing.
 */
export const barra = { espera: false };

export const conCalma = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;
