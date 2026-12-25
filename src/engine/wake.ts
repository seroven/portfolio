/** Si el equipo tarda más que esto, se sigue sin esperar. En ms. */
const PATIENCE = 1500;

/**
 * Solo se midió en Chromium, y ahí ayuda. En Safari, soltar un contexto justo
 * antes de crear el del motor arriesga perder los dos.
 */
const isUseful = () =>
  'userAgentData' in navigator && 'OffscreenCanvas' in window;

let awake: Promise<void> | undefined;

/**
 * Enciende la tarjeta gráfica desde un hilo aparte, mientras se descarga el
 * motor. Si no, el primer contexto WebGL congela la página cientos de
 * milisegundos en un celular. Donde no se puede, no hace nada.
 */
const wake = () =>
  (awake ??= new Promise<void>((ready) => {
    if (!isUseful()) return ready();
    try {
      const worker = new Worker(new URL('./wake.worker.ts', import.meta.url), {
        type: 'module',
      });
      const finishUp = () => {
        worker.terminate();
        ready();
      };
      worker.onmessage = worker.onerror = finishUp;
      setTimeout(finishUp, PATIENCE);
    } catch {
      ready();
    }
  }));

/** Trae un módulo que usa el motor, con la tarjeta gráfica ya despierta. */
export const withGpu = async <T>(mod: Promise<T>): Promise<T> =>
  (await Promise.all([mod, wake()]))[0];
