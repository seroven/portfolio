import { limitar, mezclar } from '../motor/nucleo/matematicas';
import { irDirecto, paradaActual } from '../landing/inmersion';
import { FONDO, PARADA } from '../landing/paradas';
import { guiar } from '../landing/perforacion';
import { mover, terminarMovimiento } from './mover';
import { mostrarTextos, ocultarTextos } from './textos';
import { buscarTodos } from './vista';

const arriba = (e: Element) => e.getBoundingClientRect().top;
const irA = (top: number) => scrollTo({ top, behavior: 'instant' });
const correr = (top: number) => scrollBy({ top, behavior: 'instant' });

/** Hace un cambio en la página sin que `seccion` se mueva de donde se ve. */
function sinMover(seccion: Element, cambiar: () => void) {
  const antes = arriba(seccion);
  cambiar();
  correr(arriba(seccion) - antes);
}

const TECLAS = /^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/;

/** Si el visitante toma el control, el viaje termina donde esté. */
function escucharCortes() {
  const oyente = new AbortController();
  const { signal } = oyente;
  for (const evento of ['wheel', 'touchstart'] as const) {
    addEventListener(evento, terminarMovimiento, { passive: true, signal });
  }
  addEventListener(
    'keydown',
    ({ key }) => TECLAS.test(key) && terminarMovimiento(),
    { signal },
  );
  if ('navigation' in window) {
    (window.navigation as EventTarget).addEventListener(
      'navigate',
      terminarMovimiento,
      { capture: true, signal },
    );
  }
  addEventListener('click', terminarMovimiento, { capture: true, signal });
  return () => oyente.abort();
}

/**
 * Lleva la cámara de la landing desde `desde` hasta donde está ahora la
 * página, que ya saltó a su destino. Va directa: las secciones intermedias se
 * quitan del camino y los textos aparecen al llegar.
 */
export function viajar(desde: number, alTerminar: () => void) {
  const alto = innerHeight;
  const secciones = buscarTodos('[data-fijo]').map((e) => e.parentElement!);
  const enPantalla = () =>
    secciones.findLast((s) => s.offsetHeight && arriba(s) <= alto * 0.5) ??
    secciones[0]!;

  const destino = enPantalla();
  const dentro = -arriba(destino);
  irA(desde);
  const origen = enPantalla();
  const i = secciones.indexOf(origen);
  const j = secciones.indexOf(destino);
  const faltan = () => arriba(destino) + dentro;
  const baja = faltan() > 0;
  const saltadas = secciones.slice(Math.min(i, j) + 1, Math.max(i, j));

  const inmersion = secciones[0]!;
  if (origen === inmersion || destino === inmersion) {
    irDirecto(
      {
        desde: origen === inmersion ? paradaActual() : FONDO,
        hasta:
          destino === inmersion
            ? limitar(dentro / alto / PARADA, 0, FONDO)
            : FONDO,
      },
      origen === inmersion,
    );
  }
  guiar(true);
  ocultarTextos();
  origen.dataset.origen = '';
  sinMover(origen, () => {
    for (const { dataset } of saltadas) dataset.saltada = '';
  });
  // El tramo en que una lámina queda quieta no aporta: se empieza cuando se
  // mueve.
  if (i !== j && origen.matches('[data-lamina]')) {
    const lugar = arriba(origen);
    if (baja && lugar > -alto) correr(lugar + alto);
    if (!baja && lugar < 0) correr(lugar);
  }

  // Crear el paisaje a mitad de camino detendría el viaje.
  void import('../landing/escena').then(
    ({ preparar }) => preparar(destino),
    () => {},
  );

  const y0 = scrollY;
  const y1 = Math.min(
    y0 + faltan(),
    document.documentElement.scrollHeight - alto,
  );
  const segundos = limitar(0.75 + (Math.abs(y1 - y0) / alto) * 0.17, 1, 1.75);
  let dejarDeEscuchar = () => {};
  mover(
    segundos,
    (k) => {
      irA(
        mezclar(y0, y1, k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2),
      );
      if (k > 0.8) mostrarTextos();
    },
    () => {
      dejarDeEscuchar();
      sinMover(enPantalla(), () => {
        for (const { dataset } of saltadas) delete dataset.saltada;
      });
      delete origen.dataset.origen;
      irDirecto(null);
      guiar(false);
      mostrarTextos();
      alTerminar();
    },
  );
  dejarDeEscuchar = escucharCortes();
}
