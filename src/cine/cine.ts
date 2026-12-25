import { conGrafica } from '../motor/despertar';
import PANTALLAS from '../ambientes/fijas/cine.json';
import { enColumna } from '../formas';
import type { Sala } from './escena';
import { CAMBIO_PAUSA, videosEnPausa } from '../animaciones/pausa';
import { elegida, filas, marcar, todos, uno } from './lista';
import { POR_PAGINA } from './paginas';

const conCalma = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function reproducir() {
  const quieto = conCalma() || videosEnPausa() || document.hidden;
  for (const video of todos('[data-cine] video') as HTMLVideoElement[]) {
    if (quieto || video.closest('[hidden]')) video.pause();
    else if (video.paused) video.play().catch(() => {});
  }
}

let sala: Sala | null = null;
/** Para acercar su cámara al pasar a una ficha o al volver. */
export const salaActual = () => sala;

function elegir(id: string) {
  if (id === elegida()) return;
  marcar(id);
  reproducir();
  sala?.elegir(id);
}

/** Pasa de página y elige su primer proyecto. */
function pasar(sentido: number) {
  const lista = filas();
  const actual = lista.findIndex((f) => f.dataset.fila === elegida());
  const primero = (Math.floor(actual / POR_PAGINA) + sentido) * POR_PAGINA;
  const fila = lista[primero];
  if (!fila) return;
  const conFoco = lista.includes(document.activeElement as HTMLElement);
  elegir(fila.dataset.fila!);
  if (conFoco) fila.focus();
}

const filaDe = ({ target }: Event) =>
  target instanceof Element ? target.closest<HTMLElement>('[data-fila]') : null;

/** Con el dedo, el primer toque elige y el segundo entra. */
function cuidarToques(lista: HTMLElement) {
  let soloElige = false;
  let inicio = { x: 0, y: 0 };
  lista.addEventListener('pointerdown', (evento) => {
    const fila = filaDe(evento);
    soloElige =
      evento.pointerType !== 'mouse' && fila?.dataset.fila !== elegida();
  });
  lista.addEventListener('click', (evento) => {
    const fila = filaDe(evento);
    if (!fila || !soloElige) return;
    soloElige = false;
    evento.preventDefault();
    elegir(fila.dataset.fila!);
  });
  lista.addEventListener(
    'touchstart',
    ({ touches }) => {
      inicio = { x: touches[0]!.clientX, y: touches[0]!.clientY };
    },
    { passive: true },
  );
  lista.addEventListener(
    'touchend',
    ({ changedTouches }) => {
      const x = changedTouches[0]!.clientX - inicio.x;
      const y = changedTouches[0]!.clientY - inicio.y;
      if (Math.abs(x) > 56 && Math.abs(x) > Math.abs(y) * 1.6) {
        pasar(x < 0 ? 1 : -1);
      }
    },
    { passive: true },
  );
}

function escuchar(cine: HTMLElement) {
  cuidarToques(uno('[data-lista]', cine)!);
  cine.addEventListener('pointermove', (evento) => {
    const fila = filaDe(evento);
    if (fila && evento.pointerType === 'mouse') elegir(fila.dataset.fila!);
  });
  // Al recorrer la lista con Tab se elige, aunque el nombre sea de otra página.
  cine.addEventListener('focusin', (evento) => {
    const fila = filaDe(evento);
    if (fila?.matches(':focus-visible')) elegir(fila.dataset.fila!);
  });
  cine.addEventListener('click', ({ target }) => {
    const boton =
      target instanceof Element &&
      target.closest<HTMLButtonElement>('[data-pasar]');
    if (!boton) return;
    pasar(Number(boton.dataset.pasar));
    // Un botón apagado pierde el foco: pasa al otro.
    if (boton.disabled) {
      uno('[data-pasar]:not(:disabled)', cine)?.focus();
    }
  });
}

function alTeclear(evento: KeyboardEvent) {
  const { key, altKey, ctrlKey, metaKey } = evento;
  // Alt con las flechas es volver y avanzar en el navegador.
  if (!uno('[data-cine]') || altKey || ctrlKey || metaKey) return;
  if (uno('main')?.inert) return;
  const lados: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
  if (lados[key]) return pasar(lados[key]);

  const alturas: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };
  const fila = filaDe(evento);
  if (!alturas[key] || !fila) return;
  evento.preventDefault();
  const lista = filas();
  const i = lista.indexOf(fila) + alturas[key] + lista.length;
  const nueva = lista[i % lista.length]!;
  elegir(nueva.dataset.fila!);
  nueva.focus();
}

type Motor3D = typeof import('./escena');
let motor3D: Motor3D | null = null;
/** Trae el motor antes de llegar a la página, para no esperarlo al entrar. */
export const adelantarCine = () =>
  conGrafica(import('./escena')).then(
    (modulo) => void (motor3D ??= modulo),
    () => {},
  );

/** Sin WebGL, pone la imagen de la sala con su pantalla detrás de la nuestra. */
function colocarFija() {
  const cine = uno('[data-cine]');
  const lienzo = cine?.querySelector('canvas');
  const pantalla = cine && uno('[data-pantalla]', cine);
  if (!lienzo || !pantalla || !('sin3d' in document.documentElement.dataset)) {
    return;
  }
  const forma = innerWidth <= 800 && enColumna() ? 'alta' : 'ancha';
  const { x, y, ancho } = PANTALLAS[forma];
  const total = pantalla.offsetWidth / ancho;
  Object.assign(lienzo.style, {
    backgroundImage: `var(--fija-${forma})`,
    backgroundSize: `${total}px auto`,
    backgroundPosition: `${pantalla.offsetLeft - x * total}px ${pantalla.offsetTop - y * total}px`,
  });
}

function montar() {
  const cine = uno('[data-cine]');
  const lienzo = cine?.querySelector('canvas');
  const pantalla = cine && uno('[data-pantalla]', cine);
  if (!cine || !lienzo || !pantalla || !motor3D || sala) return;
  let puesta = '';
  sala = motor3D.montarSala({
    seccion: cine,
    lienzo,
    proyectos: filas(cine).map((f) => f.dataset.fila!),
    elegido: elegida()!,
    alDibujar: ({ x, y, ancho, alto }) => {
      const lugar = [x, y, ancho, alto].map((n) => `${n.toFixed(1)}px`);
      if (lugar.join() === puesta) return;
      puesta = lugar.join();
      [
        pantalla.style.left,
        pantalla.style.top,
        pantalla.style.width,
        pantalla.style.height,
      ] = lugar as [string, string, string, string];
    },
  });
}

function conectar() {
  sala?.desmontar();
  sala = null;
  const cine = uno('[data-cine]');
  if (!cine) return;
  escuchar(cine);
  reproducir();
  if (motor3D) {
    montar();
    colocarFija();
    // Se dibuja antes de que el navegador tome la imagen de la página nueva.
    (sala as Sala | null)?.pintar();
    return;
  }
  conGrafica(import('./escena')).then(
    (modulo) => {
      motor3D = modulo;
      montar();
      colocarFija();
    },
    () => {
      // Sin el motor, la pantalla queda en su sitio sobre un fondo liso.
    },
  );
}

export function iniciarCine() {
  document.addEventListener('keydown', alTeclear);
  addEventListener('resize', colocarFija);
  document.addEventListener('visibilitychange', reproducir);
  document.addEventListener(CAMBIO_PAUSA, reproducir);
  document.addEventListener('astro:after-swap', conectar);
  // Mover un video de una página a otra puede pausarlo.
  document.addEventListener('astro:page-load', reproducir);
  conectar();
}
