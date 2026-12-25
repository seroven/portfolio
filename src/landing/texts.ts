export const clamp = (x: number, minimum = 0, maximum = 1) =>
  Math.min(maximum, Math.max(minimum, x));

/** Pone un texto en su lugar mientras la cámara pasa por él. */
export function show(item: HTMLElement, opacityValue: number, y: number) {
  const { style } = item;
  style.opacity = opacityValue.toFixed(3);
  style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
  // Lo que no se ve se puede leer con un lector de pantalla, pero no estorba.
  style.pointerEvents = opacityValue ? 'auto' : 'none';
}
