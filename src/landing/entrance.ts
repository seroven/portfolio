/** Dónde se anota. `Dive.astro` lo lee antes de pintar. */
const KEY = 'entrance';

/** Hasta dónde se considera que la portada está arriba del todo. */
const TOP = 10;

const save = (value: 'view' | 'top') => {
  try {
    sessionStorage.setItem(KEY, value);
  } catch {
    // Almacenamiento bloqueado: tampoco se muestra.
  }
};

/**
 * La entrada de nubes es para quien abre la landing: quien ya entró al sitio,
 * por la página que sea, no la ve después. Salvo que recargue la portada
 * estando arriba: empieza de nuevo.
 */
export function initEntrance() {
  save('view');
  // Pasar de una página a otra del sitio no llega aquí: no descarga nada.
  addEventListener('pagehide', () => {
    const onCover =
      document.querySelector('[data-dive]') && !location.hash && scrollY < TOP;
    if (onCover) save('top');
  });
  // Si vuelve tal como estaba, no se recargó.
  addEventListener('pageshow', ({ persisted }) => {
    if (persisted) save('view');
  });
}
