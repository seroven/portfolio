const random = (minimum: number, rangeOf: number) =>
  minimum + Math.random() * rangeOf;

/**
 * El pingüino pasea por la barra: elige un punto, camina hasta él, descansa y a
 * veces da un saltito.
 */
export function initStroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let x = 30;

  const stroll = () => {
    // Se busca cada vez: hay páginas sin barra.
    const penguin = document.querySelector<HTMLElement>('[data-penguin]');
    const bar = penguin?.parentElement;
    const isSeen =
      !document.hidden &&
      penguin?.checkVisibility({ visibilityProperty: true }) &&
      !('concealed' in bar!.dataset);
    if (!penguin || !bar || !isSeen) return void setTimeout(stroll, 1500);

    if (Math.random() < 0.18) {
      penguin.dataset.gesture = 'hops';
      setTimeout(() => delete penguin.dataset.gesture, 420);
      return void setTimeout(stroll, random(900, 2200));
    }

    const cap = bar.clientWidth - penguin.offsetWidth - 8;
    let step = random(50, 230) * (Math.random() < 0.5 ? -1 : 1);
    if (x + step < 8 || x + step > cap) step = -step;
    const target = Math.max(8, Math.min(cap, Math.round(x + step)));
    const distance = Math.abs(target - x);
    const seconds = distance / 46;
    const frames = Math.max(2, Math.round(distance / 4));

    penguin.style.transition = `translate ${seconds}s steps(${frames})`;
    penguin.style.translate = `${target}px`;
    penguin.style.setProperty('--side', target > x ? '1' : '-1');
    penguin.dataset.gesture = 'walks';
    x = target;
    setTimeout(() => {
      delete penguin.dataset.gesture;
      setTimeout(stroll, random(700, 3200));
    }, seconds * 1000);
  };
  setTimeout(stroll, 3500);
}
