const azar = (minimo: number, rango: number) => minimo + Math.random() * rango;

/**
 * El pingüino pasea por la barra: elige un punto, camina hasta él, descansa y a
 * veces da un saltito.
 */
export function iniciarPaseo() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let x = 30;

  const pasear = () => {
    // Se busca cada vez: hay páginas sin barra.
    const pinguino = document.querySelector<HTMLElement>('[data-pinguino]');
    const barra = pinguino?.parentElement;
    const seVe =
      !document.hidden &&
      pinguino?.checkVisibility({ visibilityProperty: true }) &&
      !('oculta' in barra!.dataset);
    if (!pinguino || !barra || !seVe) return void setTimeout(pasear, 1500);

    if (Math.random() < 0.18) {
      pinguino.dataset.gesto = 'salta';
      setTimeout(() => delete pinguino.dataset.gesto, 420);
      return void setTimeout(pasear, azar(900, 2200));
    }

    const tope = barra.clientWidth - pinguino.offsetWidth - 8;
    let paso = azar(50, 230) * (Math.random() < 0.5 ? -1 : 1);
    if (x + paso < 8 || x + paso > tope) paso = -paso;
    const destino = Math.max(8, Math.min(tope, Math.round(x + paso)));
    const distancia = Math.abs(destino - x);
    const segundos = distancia / 46;
    const cuadros = Math.max(2, Math.round(distancia / 4));

    pinguino.style.transition = `translate ${segundos}s steps(${cuadros})`;
    pinguino.style.translate = `${destino}px`;
    pinguino.style.setProperty('--lado', destino > x ? '1' : '-1');
    pinguino.dataset.gesto = 'camina';
    x = destino;
    setTimeout(() => {
      delete pinguino.dataset.gesto;
      setTimeout(pasear, azar(700, 3200));
    }, segundos * 1000);
  };
  setTimeout(pasear, 3500);
}
