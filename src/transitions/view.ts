/**
 * Durante una transición hay dos páginas a la vez: la nueva y la que se va,
 * que sigue viva dentro de `[data-outgoing]`. Lo que busca elementos de la
 * página usa esto para no tocar la que se va.
 */
export const OUTGOING = '[data-outgoing]';

export const findAll = (selector: string, root: ParentNode = document) =>
  [...root.querySelectorAll<HTMLElement>(selector)].filter(
    (e) => root !== document || !e.closest(OUTGOING),
  );

export const find = (selector: string, root: ParentNode = document) =>
  findAll(selector, root)[0] ?? null;

/**
 * Al salir de la landing, la barra y "Volver arriba" esperan a que termine el
 * cambio: hasta entonces lo que tienen debajo es casi todo landing.
 */
export const bar = { wait: false };

export const calmly = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;
