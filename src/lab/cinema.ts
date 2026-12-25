const isActive = (e: Element) => e.getAttribute('aria-pressed') === 'true';

/** Deja un solo proyecto elegido: su nombre, su ventana y su video. */
export function choose(id: string, root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-choose]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.choose === id));
  });
  root.querySelectorAll<HTMLElement>('[data-window]').forEach((win) => {
    win.hidden = win.dataset.window !== id;
  });
}

/** Reproduce el video visible y pausa los demás. */
export function play() {
  document.querySelectorAll('video').forEach((video) => {
    if (video.closest('[hidden]')) video.pause();
    else if (video.paused) video.play().catch(() => {});
  });
}

export function initCinema() {
  document.addEventListener('click', (ev) => {
    const button = (ev.target as Element).closest<HTMLElement>('[data-choose]');
    if (!button?.dataset.choose || isActive(button)) return;
    choose(button.dataset.choose);
    play();
  });

  // Al volver de una ficha, el cine conserva ese proyecto.
  document.addEventListener('astro:before-swap', (ev) => {
    const id = ev.from.pathname.match(/\/lab\/projects\/([^/]+)/)?.[1];
    if (id && ev.newDocument.querySelector(`[data-choose="${id}"]`)) {
      choose(id, ev.newDocument);
    }
  });
  document.addEventListener('astro:page-load', play);
}
