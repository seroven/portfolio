import { salaActual } from '../cine/cine';
import { adelantarPagina } from '../navegacion/paginas';
import { laminaActual } from '../landing/laminas';
import {
  acercarse,
  pasarASiguiente,
  subirLamina,
  volar,
  type Cambio,
} from './cambios';
import { terminarMovimiento } from './mover';
import { adelantarEstilos, conservar } from './saliente';
import { describir } from './tipos';
import { barra, buscar, conCalma } from './vista';

/**
 * Elige la transición según de dónde se viene y adónde se va. Las dos páginas
 * ya están puestas: la nueva en su sitio y la otra en su caja.
 */
function elegir(
  cambio: Cambio,
  { alVolver, lamina, sala }: Contexto,
): () => void {
  const { sale, entra } = cambio;
  if (sale.tipo === 'landing') {
    return lamina && lamina.dataset.lamina === entra.id
      ? () => volar(cambio, lamina)
      : () => subirLamina(cambio);
  }
  if (entra.tipo === 'landing') {
    // Con un enlace se va a su sección; volviendo, a la lámina que se dejó.
    const dejada = alVolver ? laminaActual() : null;
    return dejada && dejada.dataset.lamina === sale.id
      ? () => volar(cambio, dejada)
      : () => subirLamina(cambio);
  }
  if (sale.tipo === entra.tipo) return () => pasarASiguiente(cambio);
  return () => acercarse(cambio, sale.tipo === 'cine' ? sala : salaActual());
}

/** Si el motor tarda, la página entra sin él y su escena aparece después. */
const ESPERA_MAXIMA = 400;
const conTope = (tarea: Promise<void>) =>
  Promise.race([
    tarea,
    new Promise((listo) => setTimeout(listo, ESPERA_MAXIMA)),
  ]);

interface Contexto {
  alVolver: boolean;
  /** La lámina que se veía al salir de la landing. */
  lamina: HTMLElement | null;
  /** La del cine que se deja. */
  sala: ReturnType<typeof salaActual>;
}

export function iniciarTransiciones() {
  let empezar: (() => void) | null = null;
  // En Safari, el gesto de volver ya trae su propia animación.
  let animadoPorElNavegador = false;
  addEventListener(
    'popstate',
    (evento) => {
      animadoPorElNavegador = evento.hasUAVisualTransition;
    },
    { capture: true },
  );

  document.addEventListener('astro:before-preparation', (evento) => {
    const cargar = evento.loader;
    evento.loader = async () => {
      await cargar();
      if (evento.defaultPrevented || evento.signal.aborted) return;
      const { newDocument } = evento;
      const entra = describir(newDocument.querySelector('main'));
      await Promise.all([
        adelantarEstilos(newDocument),
        entra && conTope(adelantarPagina(entra.tipo)),
      ]);
    };
  });

  document.addEventListener('astro:before-swap', (evento) => {
    terminarMovimiento();
    empezar = null;
    const yaAnimado =
      evento.navigationType === 'traverse' && animadoPorElNavegador;
    const sale = describir(buscar('main'));
    const entra = describir(evento.newDocument.querySelector('main'));
    // La transición es nuestra: la del navegador congelaría las dos páginas.
    evento.viewTransition.ready.catch(() => {});
    evento.viewTransition.skipTransition();
    if (!sale || !entra || yaAnimado || conCalma() || document.hidden) return;
    if (sale.tipo === entra.tipo && sale.tipo !== 'ficha') return;

    const contexto: Contexto = {
      alVolver: evento.navigationType === 'traverse',
      lamina: laminaActual(),
      sala: salaActual(),
    };
    const quitar = conservar(evento, sale.main);
    barra.espera = sale.tipo === 'landing';
    const soltar = () => {
      barra.espera = false;
      quitar();
    };
    empezar = () => {
      // La página nueva ya es la del documento.
      const puesta = describir(buscar('main'))!;
      elegir({ sale, entra: puesta, soltar }, contexto)();
    };
  });

  document.addEventListener('astro:after-swap', () => {
    // Cuando todos los demás hayan preparado la página, antes de que se vea.
    queueMicrotask(() => {
      empezar?.();
      empezar = null;
    });
  });
}
