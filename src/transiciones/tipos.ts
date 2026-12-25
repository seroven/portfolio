/** Una página con transición propia. Las demás cambian al instante. */
export interface Vista {
  tipo: 'landing' | 'cine' | 'ficha';
  main: HTMLElement;
  /** El proyecto que se ve, o el elegido en el cine. */
  id: string | undefined;
  /** Donde se proyecta la aplicación. */
  pelicula(): HTMLElement | null;
  nombre(): HTMLElement | null;
}

/** Reconoce la página por lo que contiene. */
export function describir(main: HTMLElement | null): Vista | null {
  if (!main) return null;
  const buscar = (selector: string) =>
    main.querySelector<HTMLElement>(selector);
  const orilla = buscar('[data-orilla]');
  if (orilla) {
    return {
      tipo: 'ficha',
      main,
      id: orilla.dataset.orilla,
      pelicula: () => buscar('header [data-pelicula]'),
      nombre: () => buscar('h1 [data-nombre]'),
    };
  }
  if (buscar('[data-cine]')) {
    const elegida = () => buscar('[data-fila][aria-current]');
    return {
      tipo: 'cine',
      main,
      get id() {
        return elegida()?.dataset.fila;
      },
      pelicula: () => buscar('[data-pantalla]'),
      nombre: () => elegida()?.querySelector<HTMLElement>('h2') ?? null,
    };
  }
  if (buscar('[data-inmersion], [data-lamina]')) {
    return {
      tipo: 'landing',
      main,
      id: undefined,
      pelicula: () => null,
      nombre: () => null,
    };
  }
  return null;
}
