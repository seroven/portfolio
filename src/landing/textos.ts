export const limitar = (x: number, minimo = 0, maximo = 1) =>
  Math.min(maximo, Math.max(minimo, x));

/** Pone un texto en su lugar mientras la cámara pasa por él. */
export function mostrar(elemento: HTMLElement, opacidad: number, y: number) {
  const { style } = elemento;
  style.opacity = opacidad.toFixed(3);
  style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
  // Lo que no se ve se puede leer con un lector de pantalla, pero no estorba.
  style.pointerEvents = opacidad ? 'auto' : 'none';
}
