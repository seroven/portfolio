import { POR_PAGINA } from './paginas';

export const uno = (selector: string, raiz: ParentNode = document) =>
  raiz.querySelector<HTMLElement>(selector);
export const todos = (selector: string, raiz: ParentNode = document) => [
  ...raiz.querySelectorAll<HTMLElement>(selector),
];
export const filas = (raiz?: ParentNode) => todos('[data-fila]', raiz);
export const elegida = () => uno('[data-fila][aria-current]')?.dataset.fila;

/** Deja un solo proyecto elegido, con la lista en su página. */
export function marcar(id: string, raiz: ParentNode = document) {
  const lista = filas(raiz);
  const pagina = Math.floor(
    lista.findIndex(({ dataset }) => dataset.fila === id) / POR_PAGINA,
  );
  lista.forEach((fila, i) => {
    fila.toggleAttribute('data-fuera', Math.floor(i / POR_PAGINA) !== pagina);
    if (fila.dataset.fila === id) fila.setAttribute('aria-current', 'true');
    else fila.removeAttribute('aria-current');
  });
  for (const pieza of todos('[data-solo]', raiz)) {
    pieza.hidden = pieza.dataset.solo !== id;
  }

  const numero = uno('[data-pagina]', raiz);
  if (!numero) return;
  const antes = Number(numero.textContent) - 1;
  numero.textContent = String(pagina + 1);
  const ultima = Math.ceil(lista.length / POR_PAGINA) - 1;
  for (const boton of todos('[data-pasar]', raiz) as HTMLButtonElement[]) {
    boton.disabled = pagina === (boton.dataset.pasar === '1' ? ultima : 0);
  }
  if (pagina !== antes) {
    uno('[data-lista]', raiz)!.dataset.entra = pagina > antes ? 'der' : 'izq';
  }
}

/**
 * Al volver de una ficha se conserva ese proyecto, en su página. Se inicia en
 * todo el sitio: a la ficha se puede haber llegado sin pasar por el cine.
 */
export function recordarElegido() {
  document.addEventListener('astro:before-swap', ({ from, newDocument }) => {
    const id = /^\/projects\/([^/]+)/.exec(from.pathname)?.[1];
    if (id && uno(`[data-fila="${id}"]`, newDocument)) marcar(id, newDocument);
  });
}
