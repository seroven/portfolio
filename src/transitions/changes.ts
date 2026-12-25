import { lerp, ease } from '../engine/core/math';
import type { Room } from '../cinema/scene';
import { move, soft } from './move';
import { createFilm, createHeading, between, rectangle } from './pieces';
import { hideTexts, showTexts } from './texts';
import type { View } from './types';

/** Lo que se necesita para ir de una página a otra. */
export interface Change {
  leaves: View;
  enters: View;
  /** Quita la página que se va. */
  release(): void;
}

const stretch = ease;
/** Lo que asoma el borde de hielo por encima de la página que sube. */
const PEEK = 40;

const piece = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!;

/** Dice cuál de las dos va encima. Lo usan los estilos. */
function stack(onTop: 'new' | 'old') {
  document.documentElement.dataset.onTop = onTop;
}

function cleanUp(...pages: HTMLElement[]) {
  delete document.documentElement.dataset.onTop;
  for (const { style, dataset } of pages) {
    delete dataset.noTexts;
    style.opacity = style.transform = '';
    for (const v of ['--media', '--body', '--ready']) {
      style.removeProperty(v);
    }
  }
}

/** Los textos del encabezado de una ficha llegan cuando ya casi está. */
const waitTexts = ({ main }: View) => {
  main.dataset.noTexts = '';
  return () => delete main.dataset.noTexts;
};

/** El borde de hielo y la sombra que acompañan a la página que sube o baja. */
function putRim() {
  const rim = piece('[data-rim]');
  const shadow = piece('[data-view-shadow]');
  rim.hidden = shadow.hidden = false;
  return {
    /** `x`: 0 con la página fuera, 1 en su sitio. Devuelve cuánto falta. */
    put(x: number, currentPage: HTMLElement) {
      const isMissing = (1 - x) * (innerHeight + PEEK);
      const place = `translateY(${isMissing.toFixed(1)}px)`;
      currentPage.style.transform = rim.style.transform = place;
      shadow.style.opacity = (x * 0.5).toFixed(3);
      return isMissing;
    },
    remove() {
      rim.hidden = shadow.hidden = true;
      rim.style.transform = shadow.style.opacity = '';
    },
  };
}

/**
 * Entre una lámina y su ficha, o el cine: la aplicación y el nombre van de una
 * a otra, y lo demás se funde.
 */
export function fly({ leaves, enters, release }: Change, panel: HTMLElement) {
  const opens = leaves.kind === 'landing';
  const counterpart = opens ? enters : leaves;
  const isSheet = counterpart.kind === 'sheet';
  stack(opens ? 'new' : 'old');

  const find = (selector: string) =>
    panel.querySelector<HTMLElement>(selector)!;
  const onPanel = find('[data-film]');
  const onOther = counterpart.film()!;
  const fading = [find('.middle'), find('.texts'), find('.actions')];
  const video =
    enters.film()?.querySelector('video') ??
    leaves.film()?.querySelector('video') ??
    null;
  const film = createFilm(video);
  const panelName = find('[data-name]');
  const title = opens
    ? createHeading(panelName, counterpart.name()!)
    : createHeading(counterpart.name()!, panelName);
  if (!isSheet) onOther.style.visibility = 'hidden';
  for (const { style } of fading) style.transition = 'none';
  const arriving = opens && isSheet ? waitTexts(counterpart) : null;

  move(
    opens ? 0.95 : 0.85,
    (k) => {
      const x = opens ? k : 1 - k;
      const m = opens ? soft(k) : 1 - soft(k);
      film.put(
        between(rectangle(onPanel), rectangle(onOther), m),
        stretch(0, 0.16, x),
      );
      title.put(soft(k));
      const [middle, ...texts] = fading;
      middle!.style.opacity = String(1 - stretch(0.1, 0.24, x));
      for (const { style } of texts) {
        style.opacity = String(1 - stretch(0, 0.24, x));
      }
      const { style } = counterpart.main;
      style.opacity = String(stretch(0.14, 0.72, x));
      if (isSheet) {
        const arrives = String(stretch(0.62, 1, x));
        style.setProperty('--media', arrives);
        style.setProperty('--body', arrives);
        if (k > 0.6) arriving?.();
      } else {
        style.setProperty('--ready', String(stretch(0.55, 1, x)));
      }
    },
    () => {
      film.remove();
      title.remove();
      onOther.style.visibility = '';
      for (const { style } of fading) style.opacity = '';
      // Los estilos se aplican sin transición antes de devolvérsela.
      void panel.offsetWidth;
      for (const { style } of fading) style.transition = '';
      release();
      cleanUp(leaves.main, enters.main);
    },
  );
}

/** Lo que no comparte nada con la landing entra desde abajo, y al irse baja. */
export function raisePanel({ leaves, enters, release }: Change) {
  const opens = leaves.kind === 'landing';
  const currentPage = opens ? enters.main : leaves.main;
  stack(opens ? 'new' : 'old');
  const rim = putRim();
  if (!opens) hideTexts();
  const arriving = enters.kind === 'sheet' ? waitTexts(enters) : null;

  move(
    opens ? 0.85 : 0.8,
    (k) => {
      rim.put(opens ? 1 - Math.pow(1 - k, 3) : 1 - soft(k), currentPage);
      if (opens) {
        currentPage.style.setProperty(
          '--ready',
          String(stretch(0.45, 0.95, k)),
        );
        if (k > 0.5) arriving?.();
      } else if (k > 0.45) {
        showTexts();
      }
    },
    () => {
      rim.remove();
      if (!opens) showTexts();
      release();
      cleanUp(leaves.main, enters.main);
    },
  );
}

/**
 * De una ficha a la siguiente: la nueva sube empujando a la anterior. Si se
 * veía su nombre al pie, ese mismo nombre pasa a ser el encabezado.
 */
export function goNext({ leaves, enters, release }: Change) {
  stack('new');
  const rim = putRim();
  const foot = leaves.main.querySelector<HTMLElement>(
    `[data-next="${enters.id}"]`,
  );
  const place = foot && rectangle(foot);
  const isSeen =
    place && place.top < innerHeight - 10 && place.top + place.height > 0;
  const arriving = waitTexts(enters);
  const title = isSeen ? createHeading(foot, enters.name()!) : null;

  move(
    1,
    (k) => {
      const x = soft(k);
      const isMissing = rim.put(x, enters.main);
      const rises = -x * innerHeight * 0.32;
      leaves.main.style.transform = `translateY(${rises.toFixed(1)}px)`;
      title?.put(x, isMissing);
      if (k > 0.62) arriving();
    },
    () => {
      rim.remove();
      title?.remove();
      release();
      cleanUp(leaves.main, enters.main);
    },
  );
}

/**
 * Entre el cine y una ficha: la cámara se acerca a la pantalla hasta que la
 * película queda en la ventana de la ficha. Al volver, al revés.
 */
export function moveCloser(
  { leaves, enters, release }: Change,
  room: Room | null,
) {
  const opens = enters.kind === 'sheet';
  const [cinema, sheet] = opens ? [leaves, enters] : [enters, leaves];
  stack(opens ? 'new' : 'old');

  const screen = cinema.film()!;
  const win = sheet.film()!;
  const film = createFilm(
    enters.film()?.querySelector('video') ??
      leaves.film()?.querySelector('video') ??
      null,
  );
  // Al entrar, los textos llegan al terminar: ver `cleanUp`.
  if (opens) waitTexts(sheet);
  const atRest = rectangle(screen);
  const follow = () => film.put(rectangle(screen));

  move(
    opens ? 0.95 : 0.85,
    (k) => {
      const near = opens ? soft(k) : 1 - soft(k);
      const goal = rectangle(win);
      // La ventana puede haber quedado arriba si ya se había bajado.
      const top = Math.max(-1.5 * goal.height, goal.top);
      const target = { ...goal, top };
      if (room?.approach(near, target, follow)) follow();
      else film.put(between(atRest, target, near));

      const { style } = sheet.main;
      style.opacity = String(
        opens ? stretch(0.3, 0.8, k) : 1 - stretch(0.2, 0.65, k),
      );
      style.setProperty(
        '--media',
        String(opens ? stretch(0.72, 0.98, k) : 1 - stretch(0, 0.22, k)),
      );
      cinema.main.style.setProperty(
        '--ready',
        String(opens ? lerp(1, 0, stretch(0, 0.35, k)) : stretch(0.6, 1, k)),
      );
    },
    () => {
      room?.moveAway();
      film.remove();
      release();
      cleanUp(leaves.main, enters.main);
    },
  );
}
