/** Una página con transición propia. Las demás cambian al instante. */
export interface View {
  kind: 'landing' | 'cinema' | 'sheet';
  main: HTMLElement;
  /** El proyecto que se ve, o el elegido en el cine. */
  id: string | undefined;
  /** Donde se proyecta la aplicación. */
  film(): HTMLElement | null;
  name(): HTMLElement | null;
}

/** Reconoce la página por lo que contiene. */
export function describe(main: HTMLElement | null): View | null {
  if (!main) return null;
  const find = (selector: string) => main.querySelector<HTMLElement>(selector);
  const shore = find('[data-shore]');
  if (shore) {
    return {
      kind: 'sheet',
      main,
      id: shore.dataset.shore,
      film: () => find('header [data-film]'),
      name: () => find('h1 [data-name]'),
    };
  }
  if (find('[data-cinema]')) {
    const chosen = () => find('[data-row][aria-current]');
    return {
      kind: 'cinema',
      main,
      get id() {
        return chosen()?.dataset.row;
      },
      film: () => find('[data-screen]'),
      name: () => chosen()?.querySelector<HTMLElement>('h2') ?? null,
    };
  }
  if (find('[data-dive], [data-panel]')) {
    return {
      kind: 'landing',
      main,
      id: undefined,
      film: () => null,
      name: () => null,
    };
  }
  return null;
}
