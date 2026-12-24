const activo = (e: Element) => e.getAttribute('aria-pressed') === 'true';

/** Deja un solo proyecto elegido: su nombre, su ventana y su video. */
export function elegir(id: string, raiz: ParentNode = document) {
  raiz.querySelectorAll<HTMLElement>('[data-elige]').forEach((boton) => {
    boton.setAttribute('aria-pressed', String(boton.dataset.elige === id));
  });
  raiz.querySelectorAll<HTMLElement>('[data-ventana]').forEach((ventana) => {
    ventana.hidden = ventana.dataset.ventana !== id;
  });
}

/** Reproduce el video visible y pausa los demás. */
export function reproducir() {
  document.querySelectorAll('video').forEach((video) => {
    if (video.closest('[hidden]')) video.pause();
    else if (video.paused) video.play().catch(() => {});
  });
}

export function iniciarCine() {
  document.addEventListener('click', (evento) => {
    const boton = (evento.target as Element).closest<HTMLElement>(
      '[data-elige]',
    );
    if (!boton?.dataset.elige || activo(boton)) return;
    elegir(boton.dataset.elige);
    reproducir();
  });

  // Al volver de una ficha, el cine conserva ese proyecto.
  document.addEventListener('astro:before-swap', (evento) => {
    const id = evento.from.pathname.match(/\/lab\/projects\/([^/]+)/)?.[1];
    if (id && evento.newDocument.querySelector(`[data-elige="${id}"]`)) {
      elegir(id, evento.newDocument);
    }
  });
  document.addEventListener('astro:page-load', reproducir);
}
