/** Corre algo pesado cuando el navegador está libre, para que no se note. */
export function whenIdle(task: () => void) {
  // Safari no tiene requestIdleCallback.
  if ('requestIdleCallback' in window) requestIdleCallback(task);
  else setTimeout(task, 200);
}
