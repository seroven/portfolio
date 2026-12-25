import { currentPanel } from '../landing/panels';
import { find, findAll } from '../transitions/view';
import { PER_PAGE } from './pages';

export { find as one, findAll as all };
export const rows = (root?: ParentNode) => findAll('[data-row]', root);
export const chosen = () => find('[data-row][aria-current]')?.dataset.row;

/** Deja un solo proyecto elegido, con la lista en su página. */
export function mark(id: string, root: ParentNode = document) {
  const list = rows(root);
  const currentPage = Math.floor(
    list.findIndex(({ dataset }) => dataset.row === id) / PER_PAGE,
  );
  list.forEach((row, i) => {
    row.toggleAttribute(
      'data-outside',
      Math.floor(i / PER_PAGE) !== currentPage,
    );
    if (row.dataset.row === id) row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  });
  for (const piece of findAll('[data-only]', root)) {
    piece.hidden = piece.dataset.only !== id;
  }

  const num = find('[data-page]', root);
  if (!num) return;
  const before = Number(num.textContent) - 1;
  num.textContent = String(currentPage + 1);
  const lastPage = Math.ceil(list.length / PER_PAGE) - 1;
  for (const button of findAll(
    '[data-turn-page]',
    root,
  ) as HTMLButtonElement[]) {
    button.disabled =
      currentPage === (button.dataset.turnPage === '1' ? lastPage : 0);
  }
  if (currentPage !== before) {
    find('[data-list]', root)!.dataset.enters =
      currentPage > before ? 'right' : 'left';
  }
}

/**
 * El cine se abre en el proyecto que se estaba viendo, en su ficha o en su
 * lámina. Se inicia en
 * todo el sitio: a la ficha se puede haber llegado sin pasar por el cine.
 */
export function rememberChosen() {
  document.addEventListener('astro:before-swap', ({ from, newDocument }) => {
    const id =
      /^\/projects\/([^/]+)/.exec(from.pathname)?.[1] ??
      currentPanel()?.dataset.panel;
    if (id && find(`[data-row="${id}"]`, newDocument)) mark(id, newDocument);
  });
}
