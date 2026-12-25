import { currentRoom } from '../cinema/cinema';
import { preparePage } from '../navigation/pages';
import { currentPanel } from '../landing/panels';
import { moveCloser, goNext, raisePanel, fly, type Change } from './changes';
import { finishMovement } from './move';
import { prepareStyles, keep } from './outgoing';
import { describe } from './types';
import { bar, find, calmly } from './view';

/**
 * Elige la transición según de dónde se viene y adónde se va. Las dos páginas
 * ya están puestas: la nueva en su sitio y la otra en su caja.
 */
function choose(shift: Change, { onReturn, panel, room }: Context): () => void {
  const { leaves, enters } = shift;
  if (leaves.kind === 'landing') {
    return panel && panel.dataset.panel === enters.id
      ? () => fly(shift, panel)
      : () => raisePanel(shift);
  }
  if (enters.kind === 'landing') {
    // Con un enlace se va a su sección; volviendo, a la lámina que se dejó.
    const left = onReturn ? currentPanel() : null;
    return left && left.dataset.panel === leaves.id
      ? () => fly(shift, left)
      : () => raisePanel(shift);
  }
  if (leaves.kind === enters.kind) return () => goNext(shift);
  return () =>
    moveCloser(shift, leaves.kind === 'cinema' ? room : currentRoom());
}

/** Si el motor tarda, la página entra sin él y su escena aparece después. */
const MAX_WAIT = 400;
const withCap = (task: Promise<void>) =>
  Promise.race([task, new Promise((ready) => setTimeout(ready, MAX_WAIT))]);

interface Context {
  onReturn: boolean;
  /** La lámina que se veía al salir de la landing. */
  panel: HTMLElement | null;
  /** La del cine que se deja. */
  room: ReturnType<typeof currentRoom>;
}

export function initTransitions() {
  let begin: (() => void) | null = null;
  // En Safari, el gesto de volver ya trae su propia animación.
  let animatedByBrowser = false;
  addEventListener(
    'popstate',
    (ev) => {
      animatedByBrowser = ev.hasUAVisualTransition;
    },
    { capture: true },
  );

  document.addEventListener('astro:before-preparation', (ev) => {
    const carry = ev.loader;
    ev.loader = async () => {
      await carry();
      if (ev.defaultPrevented || ev.signal.aborted) return;
      const { newDocument } = ev;
      const enters = describe(newDocument.querySelector('main'));
      await Promise.all([
        prepareStyles(newDocument),
        enters && withCap(preparePage(enters.kind)),
      ]);
    };
  });

  document.addEventListener('astro:before-swap', (ev) => {
    finishMovement();
    begin = null;
    const alreadyAnimated =
      ev.navigationType === 'traverse' && animatedByBrowser;
    const leaves = describe(find('main'));
    const enters = describe(ev.newDocument.querySelector('main'));
    // La transición es nuestra: la del navegador congelaría las dos páginas.
    ev.viewTransition.ready.catch(() => {});
    ev.viewTransition.skipTransition();
    if (!leaves || !enters || alreadyAnimated || calmly() || document.hidden)
      return;
    if (leaves.kind === enters.kind && leaves.kind !== 'sheet') return;

    const context: Context = {
      onReturn: ev.navigationType === 'traverse',
      panel: currentPanel(),
      room: currentRoom(),
    };
    const remove = keep(ev, leaves.main);
    bar.wait = leaves.kind === 'landing';
    const release = () => {
      bar.wait = false;
      remove();
    };
    begin = () => {
      // La página nueva ya es la del documento.
      const placed = describe(find('main'))!;
      choose({ leaves, enters: placed, release }, context)();
    };
  });

  document.addEventListener('astro:after-swap', () => {
    // Cuando todos los demás hayan preparado la página, antes de que se vea.
    queueMicrotask(() => {
      begin?.();
      begin = null;
    });
  });
}
