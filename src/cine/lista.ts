import { laminaActual } from '../landing/laminas';
import { buscar, buscarTodos } from '../transiciones/vista';
import { POR_PAGINA } from './paginas';

export { buscar as uno, buscarTodos as todos };
export const filas = (raiz?: ParentNode) => buscarTodos('[data-fila]', raiz);
export const elegida = () => buscar('[data-fila][aria-current]')?.dataset.fila;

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
  for (const pieza of buscarTodos('[data-solo]', raiz)) {
    pieza.hidden = pieza.dataset.solo !== id;
  }

  const numero = buscar('[data-pagina]', raiz);
  if (!numero) return;
  const antes = Number(numero.textContent) - 1;
  numero.textContent = String(pagina + 1);
  const ultima = Math.ceil(lista.length / POR_PAGINA) - 1;
  for (const boton of buscarTodos(
    '[data-pasar]',
    raiz,
  ) as HTMLButtonElement[]) {
    boton.disabled = pagina === (boton.dataset.pasar === '1' ? ultima : 0);
  }
  if (pagina !== antes) {
    buscar('[data-lista]', raiz)!.dataset.entra =
      pagina > antes ? 'der' : 'izq';
  }
}

/**
 * El cine se abre en el proyecto que se estaba viendo, en su ficha o en su
 * lámina. Se inicia en
 * todo el sitio: a la ficha se puede haber llegado sin pasar por el cine.
 */
export function recordarElegido() {
  document.addEventListener('astro:before-swap', ({ from, newDocument }) => {
    const id =
      /^\/projects\/([^/]+)/.exec(from.pathname)?.[1] ??
      laminaActual()?.dataset.lamina;
    if (id && buscar(`[data-fila="${id}"]`, newDocument))
      marcar(id, newDocument);
  });
}
