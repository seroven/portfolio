import { STAGES_MOVED } from '../landing/stops';
import { finishMovement } from '../transitions/move';
import { travel } from '../transitions/journey';
import { GONE } from '../transitions/outgoing';
import { bar as shift, calmly } from '../transitions/view';
import { CONTACT, SECTIONS } from './sections';

const IDS = [...SECTIONS, CONTACT].map(({ id }) => id);
const one = (selector: string) => document.querySelector<HTMLElement>(selector);
const onLanding = () => location.pathname === '/';

const openMenu = () => one('[data-menu]')?.dataset.menu === 'isOpen';

/** La última sección que ya pasó de la mitad de la pantalla. */
function currentSection() {
  if (!onLanding()) {
    return location.pathname.startsWith('/projects') ? 'projects' : undefined;
  }
  return IDS.flatMap((id) => {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    return top !== undefined && top < innerHeight / 2 ? [{ id, top }] : [];
  }).sort((a, b) => b.top - a.top)[0]?.id;
}

function markSection() {
  const current = currentSection();
  for (const link of document.querySelectorAll<HTMLElement>(
    '[data-section-link]',
  )) {
    if (link.dataset.sectionLink !== current) {
      link.removeAttribute('aria-current');
    } else {
      const isPage = link.getAttribute('href') === location.pathname;
      link.setAttribute('aria-current', isPage ? 'page' : 'true');
    }
  }
}

/** Dice si el botón quedaría encima de un texto, un control o una captura. */
function coversSomething(button: HTMLElement) {
  // Su sitio final, sin contar el desplazamiento con el que entra.
  const leftSide = button.offsetLeft;
  const above = button.offsetTop;
  const rightSide = leftSide + button.offsetWidth;
  const below = above + button.offsetHeight;
  const collides = (r: DOMRect) =>
    r.right > leftSide &&
    r.left < rightSide &&
    r.bottom > above &&
    r.top < below;

  const points = [above + 1, (above + below) / 2, below - 1].flatMap((y) =>
    [leftSide + 1, (leftSide + rightSide) / 2, rightSide - 1].map(
      (x) => [x, y] as const,
    ),
  );
  // Lo que quedó debajo de una lámina ya no se ve: no cuenta.
  const underneath = new Set(
    points.flatMap(([x, y]) => {
      const pile = document.elementsFromPoint(x, y);
      const cap = pile.findIndex((e) => e.matches('[data-fixed]'));
      return cap < 0 ? pile : pile.slice(0, cap);
    }),
  );
  return [...underneath].some((item) => {
    if (!item.closest('main')) return false;
    if (item.matches('a, button, img, video')) return true;
    // La caja de un párrafo ocupa todo el ancho: cuenta solo donde hay letras.
    return [...item.childNodes].some((treeNode) => {
      if (
        treeNode.nodeType !== Node.TEXT_NODE ||
        !treeNode.textContent?.trim()
      ) {
        return false;
      }
      const rangeOf = document.createRange();
      rangeOf.selectNode(treeNode);
      return [...rangeOf.getClientRects()].some(collides);
    });
  });
}

let before = 0;
let positionAt = 0;
let rising = false;
/** Mientras la página va sola a un lugar, la barra se queda a la vista. */
let travelling = false;
/** Es un viaje con la cámara, que sí avisa cuándo termina. */
let withCamera = false;
let clock: ReturnType<typeof setTimeout> | undefined;
/** No todos los navegadores avisan cuándo termina el desplazamiento. */
const NOTIFIES = 'onscrollend' in globalThis;

function finishTrip() {
  clearTimeout(clock);
  travelling = withCamera = false;
  // Lo que falte por contar del viaje no debe esconder la barra.
  before = positionAt = scrollY;
}

/**
 * Solo termina al llegar: crear un paisaje a mitad de camino puede detener la
 * página, y con un tiempo fijo la barra se escondía.
 */
function accompany() {
  travelling = true;
  one('[data-bar]')?.removeAttribute('data-concealed');
  waitArrival();
}

/**
 * Con la página ya en su destino, vuelve a `from` y hace el recorrido con la
 * cámara. Así la dirección y el historial los lleva el router, como siempre.
 */
function traverse(from: number) {
  if (calmly() || !onLanding() || Math.abs(scrollY - from) < 4) return;
  withCamera = true;
  accompany();
  travel(from, finishTrip);
}

/** Si lo que se ve es la landing: al volver, la dirección cambia antes. */
const landingIsSeen = () =>
  onLanding() && document.documentElement.dataset.route === '/';

/** El router atiende el clic en `document`; después se hace el recorrido. */
function traverseOnArrival() {
  if (!landingIsSeen()) return;
  finishMovement();
  const from = scrollY;
  addEventListener('click', () => landingIsSeen() && traverse(from), {
    once: true,
  });
}

/**
 * Atrás y adelante dentro de la landing también son un recorrido. El router ya
 * movió la página, así que se parte de la última posición que se vio.
 */
function onReturn({ state }: PopStateEvent) {
  if (!state || !landingIsSeen()) return;
  const from = positionAt;
  if (withCamera) {
    // Las secciones que faltaban ya están: ahora sí se puede ir a su lugar.
    finishMovement();
    scrollTo({ top: state.scrollY, behavior: 'instant' });
  }
  traverse(from);
}

function waitArrival() {
  if (!travelling || withCamera || NOTIFIES) return;
  clearTimeout(clock);
  clock = setTimeout(finishTrip, 1500);
}

function update() {
  const bar = one('[data-bar]');
  if (!bar || shift.wait) return;
  const y = scrollY;
  const isOpen = openMenu();
  const light = onLanding() && y < innerHeight * 0.3 && !isOpen;
  bar.toggleAttribute('data-light', light);

  if (Math.abs(y - before) > 6) {
    rising = y < before;
    waitArrival();
    const concealed = !rising && y > 160 && !isOpen && !travelling;
    bar.toggleAttribute('data-concealed', concealed);
    before = y;
  }

  const back = one('[data-back]');
  back?.toggleAttribute(
    'data-visible',
    y > innerHeight * 0.45 && !isOpen && (rising || !coversSomething(back)),
  );
  markSection();
}

function putMenu(isOpen: boolean) {
  const menu = one('[data-menu]');
  if (!menu) return;
  menu.dataset.menu = isOpen ? 'isOpen' : 'closed';
  one('[data-open-menu]')?.setAttribute('aria-expanded', String(isOpen));
  // Lo de atrás no se puede enfocar ni leer: el foco se queda en barra y menú.
  for (const behind of document.querySelectorAll('main, [data-jump]')) {
    behind.toggleAttribute('inert', isOpen);
  }
  if (shift.wait) return;
  one('[data-bar]')?.removeAttribute('data-concealed');
  update();
}

function raise() {
  finishMovement();
  if (onLanding()) {
    const from = scrollY;
    scrollTo({ top: 0, behavior: 'instant' });
    return traverse(from);
  }
  accompany();
  scrollTo({ top: 0, behavior: calmly() ? 'instant' : 'smooth' });
}

function onTouch(ev: MouseEvent) {
  const { target } = ev;
  if (!(target instanceof Element) || ev.button) return;
  if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) {
    return;
  }

  if (target.closest('[data-open-menu]')) return putMenu(!openMenu());
  if (target.closest('[data-back]')) {
    raise();
    // El botón se esconde al llegar: el foco no puede quedarse en él.
    return one('[data-home]')?.focus({ preventScroll: true });
  }
  // Tocar cualquier parte del menú lo cierra, sea un enlace o el fondo.
  if (target.closest('[data-menu]')) putMenu(false);

  const link = target.closest('a');
  if (!link || link.origin !== location.origin || !onLanding()) return;
  if (link.pathname !== '/') return;
  if (link.hash) {
    traverseOnArrival();
  } else {
    // Ya se está en el inicio: subir en vez de cargar la misma página.
    ev.preventDefault();
    history.replaceState(history.state, '', '/');
    raise();
  }
}

/** Barra, menú y volver arriba. Se inicia una vez para todas las páginas. */
export function initNavigation() {
  let requested = false;
  const ask = () => {
    if (requested) return;
    requested = true;
    requestAnimationFrame(() => {
      requested = false;
      update();
    });
  };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  // Lo que entra con movimiento puede acabar debajo de "Volver arriba".
  document.addEventListener('transitionend', ask);
  document.addEventListener(STAGES_MOVED, ask);
  // Si el visitante toma el control, deja de ser un viaje.
  for (const ev of ['wheel', 'touchmove', 'scrollend']) {
    addEventListener(ev, () => travelling && !withCamera && finishTrip(), {
      passive: true,
    });
  }
  addEventListener('scroll', () => (positionAt = scrollY), { passive: true });
  addEventListener('popstate', onReturn);
  // Antes que el router de Astro, para poder detenerlo.
  document.addEventListener('click', onTouch, { capture: true });
  document.addEventListener('keydown', ({ key }) => {
    if (key !== 'Escape' || !openMenu()) return;
    putMenu(false);
    one('[data-open-menu]')?.focus();
  });
  // Al girar o agrandar la pantalla el menú deja de existir.
  matchMedia('(min-width: 801px)').addEventListener('change', () =>
    putMenu(false),
  );

  document.addEventListener('astro:after-swap', () => putMenu(false));
  for (const ev of ['astro:page-load', GONE]) {
    document.addEventListener(ev, () => {
      before = scrollY;
      rising = false;
      putMenu(false);
    });
  }
}
