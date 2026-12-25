import { terminarMovimiento } from '../transiciones/mover';
import { viajar } from '../transiciones/recorrido';
import { SE_FUE } from '../transiciones/saliente';
import { barra as cambio, conCalma } from '../transiciones/vista';
import { CONTACTO, SECCIONES } from './secciones';

const IDS = [...SECCIONES, CONTACTO].map(({ id }) => id);
const uno = (selector: string) => document.querySelector<HTMLElement>(selector);
const enLanding = () => location.pathname === '/';

const menuAbierto = () => uno('[data-menu]')?.dataset.menu === 'abierto';

/** La última sección que ya pasó de la mitad de la pantalla. */
function seccionActual() {
  if (!enLanding()) {
    return location.pathname.startsWith('/projects') ? 'projects' : undefined;
  }
  return IDS.flatMap((id) => {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    return top !== undefined && top < innerHeight / 2 ? [{ id, top }] : [];
  }).sort((a, b) => b.top - a.top)[0]?.id;
}

function marcarSeccion() {
  const actual = seccionActual();
  for (const enlace of document.querySelectorAll<HTMLElement>(
    '[data-seccion-enlace]',
  )) {
    if (enlace.dataset.seccionEnlace !== actual) {
      enlace.removeAttribute('aria-current');
    } else {
      const esPagina = enlace.getAttribute('href') === location.pathname;
      enlace.setAttribute('aria-current', esPagina ? 'page' : 'true');
    }
  }
}

/** Dice si el botón quedaría encima de un texto, un control o una captura. */
function tapaAlgo(boton: HTMLElement) {
  // Su sitio final, sin contar el desplazamiento con el que entra.
  const izquierda = boton.offsetLeft;
  const arriba = boton.offsetTop;
  const derecha = izquierda + boton.offsetWidth;
  const abajo = arriba + boton.offsetHeight;
  const choca = (r: DOMRect) =>
    r.right > izquierda &&
    r.left < derecha &&
    r.bottom > arriba &&
    r.top < abajo;

  const puntos = [arriba + 1, (arriba + abajo) / 2, abajo - 1].flatMap((y) =>
    [izquierda + 1, (izquierda + derecha) / 2, derecha - 1].map(
      (x) => [x, y] as const,
    ),
  );
  // Lo que quedó debajo de una lámina ya no se ve: no cuenta.
  const debajo = new Set(
    puntos.flatMap(([x, y]) => {
      const pila = document.elementsFromPoint(x, y);
      const tope = pila.findIndex((e) => e.matches('[data-fijo]'));
      return tope < 0 ? pila : pila.slice(0, tope);
    }),
  );
  return [...debajo].some((elemento) => {
    if (!elemento.closest('main')) return false;
    if (elemento.matches('a, button, img, video')) return true;
    // La caja de un párrafo ocupa todo el ancho: cuenta solo donde hay letras.
    return [...elemento.childNodes].some((nodo) => {
      if (nodo.nodeType !== Node.TEXT_NODE || !nodo.textContent?.trim()) {
        return false;
      }
      const rango = document.createRange();
      rango.selectNode(nodo);
      return [...rango.getClientRects()].some(choca);
    });
  });
}

let antes = 0;
let posicion = 0;
let subiendo = false;
/** Mientras la página va sola a un lugar, la barra se queda a la vista. */
let viajando = false;
/** Es un viaje con la cámara, que sí avisa cuándo termina. */
let conCamara = false;
let reloj: ReturnType<typeof setTimeout> | undefined;
/** No todos los navegadores avisan cuándo termina el desplazamiento. */
const AVISA = 'onscrollend' in globalThis;

function terminarViaje() {
  clearTimeout(reloj);
  viajando = conCamara = false;
  // Lo que falte por contar del viaje no debe esconder la barra.
  antes = posicion = scrollY;
}

/**
 * Solo termina al llegar: crear un paisaje a mitad de camino puede detener la
 * página, y con un tiempo fijo la barra se escondía.
 */
function acompanar() {
  viajando = true;
  uno('[data-barra]')?.removeAttribute('data-oculta');
  esperarLlegada();
}

/**
 * Con la página ya en su destino, vuelve a `desde` y hace el recorrido con la
 * cámara. Así la dirección y el historial los lleva el router, como siempre.
 */
function recorrer(desde: number) {
  if (conCalma() || !enLanding() || Math.abs(scrollY - desde) < 4) return;
  conCamara = true;
  acompanar();
  viajar(desde, terminarViaje);
}

/** Si lo que se ve es la landing: al volver, la dirección cambia antes. */
const seVeLanding = () =>
  enLanding() && document.documentElement.dataset.ruta === '/';

/** El router atiende el clic en `document`; después se hace el recorrido. */
function recorrerAlLlegar() {
  if (!seVeLanding()) return;
  terminarMovimiento();
  const desde = scrollY;
  addEventListener('click', () => seVeLanding() && recorrer(desde), {
    once: true,
  });
}

/**
 * Atrás y adelante dentro de la landing también son un recorrido. El router ya
 * movió la página, así que se parte de la última posición que se vio.
 */
function alVolver({ state }: PopStateEvent) {
  if (!state || !seVeLanding()) return;
  const desde = posicion;
  if (conCamara) {
    // Las secciones que faltaban ya están: ahora sí se puede ir a su lugar.
    terminarMovimiento();
    scrollTo({ top: state.scrollY, behavior: 'instant' });
  }
  recorrer(desde);
}

function esperarLlegada() {
  if (!viajando || conCamara || AVISA) return;
  clearTimeout(reloj);
  reloj = setTimeout(terminarViaje, 1500);
}

function actualizar() {
  const barra = uno('[data-barra]');
  if (!barra || cambio.espera) return;
  const y = scrollY;
  const abierto = menuAbierto();
  const clara = enLanding() && y < innerHeight * 0.3 && !abierto;
  barra.toggleAttribute('data-clara', clara);

  if (Math.abs(y - antes) > 6) {
    subiendo = y < antes;
    esperarLlegada();
    const oculta = !subiendo && y > 160 && !abierto && !viajando;
    barra.toggleAttribute('data-oculta', oculta);
    antes = y;
  }

  const volver = uno('[data-volver]');
  volver?.toggleAttribute(
    'data-visible',
    y > innerHeight * 0.45 && !abierto && (subiendo || !tapaAlgo(volver)),
  );
  marcarSeccion();
}

function ponerMenu(abierto: boolean) {
  const menu = uno('[data-menu]');
  if (!menu) return;
  menu.dataset.menu = abierto ? 'abierto' : 'cerrado';
  uno('[data-abrir-menu]')?.setAttribute('aria-expanded', String(abierto));
  // Lo de atrás no se puede enfocar ni leer: el foco se queda en barra y menú.
  for (const atras of document.querySelectorAll('main, [data-saltar]')) {
    atras.toggleAttribute('inert', abierto);
  }
  if (cambio.espera) return;
  uno('[data-barra]')?.removeAttribute('data-oculta');
  actualizar();
}

function subir() {
  terminarMovimiento();
  if (enLanding()) {
    const desde = scrollY;
    scrollTo({ top: 0, behavior: 'instant' });
    return recorrer(desde);
  }
  acompanar();
  scrollTo({ top: 0, behavior: conCalma() ? 'instant' : 'smooth' });
}

function alTocar(evento: MouseEvent) {
  const { target } = evento;
  if (!(target instanceof Element) || evento.button) return;
  if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) {
    return;
  }

  if (target.closest('[data-abrir-menu]')) return ponerMenu(!menuAbierto());
  if (target.closest('[data-volver]')) {
    subir();
    // El botón se esconde al llegar: el foco no puede quedarse en él.
    return uno('[data-inicio]')?.focus({ preventScroll: true });
  }
  // Tocar cualquier parte del menú lo cierra, sea un enlace o el fondo.
  if (target.closest('[data-menu]')) ponerMenu(false);

  const enlace = target.closest('a');
  if (!enlace || enlace.origin !== location.origin || !enLanding()) return;
  if (enlace.pathname !== '/') return;
  if (enlace.hash) {
    recorrerAlLlegar();
  } else {
    // Ya se está en el inicio: subir en vez de cargar la misma página.
    evento.preventDefault();
    history.replaceState(history.state, '', '/');
    subir();
  }
}

/** Barra, menú y volver arriba. Se inicia una vez para todas las páginas. */
export function iniciarNavegacion() {
  let pedido = false;
  const pedir = () => {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(() => {
      pedido = false;
      actualizar();
    });
  };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  // Lo que entra con movimiento puede acabar debajo de "Volver arriba".
  document.addEventListener('transitionend', pedir);
  // Si el visitante toma el control, deja de ser un viaje.
  for (const evento of ['wheel', 'touchmove', 'scrollend']) {
    addEventListener(evento, () => viajando && !conCamara && terminarViaje(), {
      passive: true,
    });
  }
  addEventListener('scroll', () => (posicion = scrollY), { passive: true });
  addEventListener('popstate', alVolver);
  // Antes que el router de Astro, para poder detenerlo.
  document.addEventListener('click', alTocar, { capture: true });
  document.addEventListener('keydown', ({ key }) => {
    if (key !== 'Escape' || !menuAbierto()) return;
    ponerMenu(false);
    uno('[data-abrir-menu]')?.focus();
  });
  // Al girar o agrandar la pantalla el menú deja de existir.
  matchMedia('(min-width: 801px)').addEventListener('change', () =>
    ponerMenu(false),
  );

  document.addEventListener('astro:after-swap', () => ponerMenu(false));
  for (const evento of ['astro:page-load', SE_FUE]) {
    document.addEventListener(evento, () => {
      antes = scrollY;
      subiendo = false;
      ponerMenu(false);
    });
  }
}
