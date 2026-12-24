import { laminaVisible } from '../landing/laminas';

const proyectoDe = ({ pathname }: URL) =>
  /^\/projects\/([^/]+)\/?$/.exec(pathname)?.[1];

const buscar = (raiz: ParentNode, selector: string) => [
  ...raiz.querySelectorAll<HTMLElement>(selector),
];

/** El nombre y la ventana de un proyecto, si se están viendo. */
function piezasDe(id: string) {
  const lamina = laminaVisible(id);
  return lamina
    ? buscar(lamina, '[data-viaja]')
    : buscar(document, `[data-cine] [data-de="${id}"][data-viaja]`);
}

/**
 * Da nombre a las piezas de un solo proyecto. Si lo llevaran todas, las
 * láminas tapadas saldrían por encima durante la transición.
 */
function marcar(id?: string) {
  for (const pieza of buscar(
    document,
    ':is([data-lamina], [data-cine]) [data-viaja]',
  )) {
    pieza.style.viewTransitionName = '';
  }
  if (!id) return;
  for (const pieza of piezasDe(id)) {
    pieza.style.viewTransitionName = `${pieza.dataset.viaja}-${id}`;
  }
}

/** El nombre y la ventana viajan entre la landing o el cine y la ficha. */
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
