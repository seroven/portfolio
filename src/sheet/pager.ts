/** Cuenta en un control cuál de todos se ve. */
export function markCurrent(box: Element, current: number) {
  const number = box.querySelector('[data-current]');
  // Escribirlo igual haría que un lector de pantalla lo repita.
  if (!number || number.textContent?.trim() === String(current + 1)) return;
  number.textContent = String(current + 1);
  box.querySelectorAll<HTMLElement>('[data-title]').forEach((title, i) => {
    title.hidden = i !== current;
  });
}

/** Cuánto pide moverse un clic: 1, -1, o 0 si no fue en sus botones. */
export const stepOf = (target: Element) =>
  Number(target.closest<HTMLElement>('[data-step-by]')?.dataset.stepBy ?? 0);
