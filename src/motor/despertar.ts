/** Si el equipo tarda más que esto, se sigue sin esperar. En ms. */
const PACIENCIA = 1500;

let despierta: Promise<void> | undefined;

/**
 * Enciende la tarjeta gráfica desde un hilo aparte, mientras se descarga el
 * motor. Si no, el primer contexto WebGL congela la página cientos de
 * milisegundos en un celular. Donde no se puede, no hace nada.
 */
const despertar = () =>
  (despierta ??= new Promise<void>((listo) => {
    if (!('OffscreenCanvas' in window)) return listo();
    try {
      const trabajador = new Worker(
        new URL('./despertar.trabajador.ts', import.meta.url),
        { type: 'module' },
      );
      const terminar = () => {
        trabajador.terminate();
        listo();
      };
      trabajador.onmessage = trabajador.onerror = terminar;
      setTimeout(terminar, PACIENCIA);
    } catch {
      listo();
    }
  }));

/** Trae un módulo que usa el motor, con la tarjeta gráfica ya despierta. */
export const conGrafica = async <T>(modulo: Promise<T>): Promise<T> =>
  (await Promise.all([modulo, despertar()]))[0];
