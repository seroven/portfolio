const raiz = document.documentElement;
/** Lo que dura la aparición en `transiciones.css`, con un margen. */
const APARECEN = 650;
let reloj: ReturnType<typeof setTimeout> | undefined;

/** Mientras la cámara viaja, los textos de la landing no dan tiempo de leerse. */
export function ocultarTextos() {
  clearTimeout(reloj);
  raiz.dataset.textos = 'ocultos';
}

export function mostrarTextos() {
  if (raiz.dataset.textos !== 'ocultos') return;
  raiz.dataset.textos = 'llegan';
  reloj = setTimeout(() => delete raiz.dataset.textos, APARECEN);
}
