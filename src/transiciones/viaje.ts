import { laminaVisible } from '../landing/laminas';

const proyectoDe = ({ pathname }: URL) =>
  /^\/projects\/([^/]+)\/?$/.exec(pathname)?.[1];

/**
 * Da nombre al título y a la ventana de una sola lámina. Si lo llevaran todas,
 * las que están tapadas saldrían por encima durante la transición.
 */
function marcar(id?: string) {
  for (const pieza of document.querySelectorAll<HTMLElement>(
    '[data-lamina] [data-viaja]',
  )) {
    pieza.style.viewTransitionName = '';
  }
  const lamina = id && laminaVisible(id);
  if (!lamina) return;
  for (const pieza of lamina.querySelectorAll<HTMLElement>('[data-viaja]')) {
    pieza.style.viewTransitionName = `${pieza.dataset.viaja}-${id}`;
  }
}

/** El nombre y la ventana viajan entre la lámina de un proyecto y su ficha. */
export function iniciarViaje() {
  let origen: string | undefined;
  document.addEventListener('astro:before-preparation', ({ to }) =>
    marcar(proyectoDe(to)),
  );
  document.addEventListener('astro:before-swap', ({ from }) => {
    origen = proyectoDe(from);
  });
  document.addEventListener('astro:after-swap', () => marcar(origen));
}
