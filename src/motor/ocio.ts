/** Corre algo pesado cuando el navegador está libre, para que no se note. */
export function enRatoLibre(tarea: () => void) {
  // Safari no tiene requestIdleCallback.
  if ('requestIdleCallback' in window) requestIdleCallback(tarea);
  else setTimeout(tarea, 200);
}
