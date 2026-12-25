import { conGrafica } from '../motor/despertar';
import { enColumna } from '../formas';
import { buscar } from '../transiciones/vista';
import type { Atajo, Portada } from '../ambientes/portada/portada';
import type { Escena } from '../motor/nucleo/escena';
import { ENTRADA, FONDO, PARADA } from './paradas';
import { limitar, mostrar } from './textos';

const mezclar = (a: number, b: number, t: number) => a + (b - a) * t;

/** A qué altura está cada nivel en computadora, en altos de pantalla. */
const ALTURAS = [0, 0.42, 0.665, 0.91, 1.155, 1.85];

let meta = 0;
let portada: Portada | null = null;
let escena: Escena | null = null;
/** La escena ya se dibujó: la cámara manda sobre los textos. */
let viva = false;
/** El nombre y la barra siguen ocultos tras las nubes. */
let esperando = false;

/** Cada texto viaja con su sala, según por dónde va la cámara. */
function colocarNiveles(fijo: HTMLElement, avance: number) {
  const alto = fijo.clientHeight;
  const columna = enColumna();
  const entre = limitar(avance - 1, 0, 5);
  const i = Math.min(4, Math.floor(entre));
  const camara = mezclar(ALTURAS[i]!, ALTURAS[i + 1]!, entre - i);

  fijo.querySelectorAll<HTMLElement>('[data-nivel]').forEach((nivel, k) => {
    const distancia = k + 1 - avance;
    const llega = limitar(1.55 - Math.abs(distancia) * 3.4);
    const y = columna
      ? distancia * 70
      : (ALTURAS[k]! - camara) * alto +
        (avance < 1 ? (1 - avance) * alto * 0.3 : 0);
    nivel.style.setProperty('--llega', llega.toFixed(3));
    mostrar(nivel, llega, y);
  });
  const falta = FONDO - avance;
  mostrar(
    fijo.querySelector<HTMLElement>('[data-puente]')!,
    limitar(1.4 - falta * 2.2),
    falta * alto * 0.45,
  );
}

/** Lo que sigue al scroll sin esperar a la cámara. */
function seguirScroll() {
  const seccion = buscar('[data-inmersion]');
  const fijo = seccion?.querySelector<HTMLElement>('[data-fijo]');
  if (!seccion || !fijo) return;
  const bajado = -seccion.getBoundingClientRect().top / innerHeight / PARADA;
  meta = limitar(bajado, 0, FONDO);

  const texto = fijo.querySelector<HTMLElement>('[data-portada]')!;
  const opacidad = limitar(1 - meta * 2.6);
  texto.style.opacity = opacidad.toFixed(3);
  texto.style.transform = `translateY(${(-meta * 160).toFixed(1)}px)`;
  // Sus botones no deben recibir el foco cuando ya no se ven.
  texto.style.visibility = opacidad ? 'visible' : 'hidden';

  const velo = Math.min(
    1,
    limitar(meta * 1.6 - 0.4),
    limitar((5.7 - meta) * 2),
  );
  fijo.style.setProperty('--velo', velo.toFixed(2));
  // Sin escena, el fondo se oscurece para que los niveles se lean.
  fijo.toggleAttribute('data-hondo', !viva && meta > 0.4);

  if (portada) portada.meta = meta;
  if (viva) return;
  // La cámara todavía no se ve: que empiece donde ya están los textos.
  portada?.saltarA(meta);
  colocarNiveles(fijo, meta);
}

/** Muestra el nombre y la barra, que esperan a que se abran las nubes. */
function quitarEspera() {
  esperando = false;
  buscar('[data-inmersion]')?.removeAttribute(`data-${ENTRADA}`);
  for (const evento of SALTAN) removeEventListener(evento, saltarEntrada);
}

const SALTAN = [
  'pointerdown',
  'click',
  'keydown',
  'wheel',
  'touchmove',
] as const;
function saltarEntrada() {
  portada?.saltarEntrada();
  quitarEspera();
}

type Motor3D = typeof import('./escena');
let motor3D: Motor3D | null = null;
/** Trae el motor antes de llegar a la página, para no esperarlo al entrar. */
export const adelantarInmersion = () =>
  conGrafica(import('./escena')).then(
    (modulo) => void (motor3D ??= modulo),
    () => {},
  );

function montar() {
  const fijo = buscar('[data-inmersion] [data-fijo]');
  const lienzo = fijo?.querySelector('canvas');
  if (!fijo || !lienzo || !motor3D || escena) return;
  const seccion = buscar('[data-inmersion]')!;
  const conEntrada = ENTRADA in seccion.dataset;
  const montada = motor3D.montarPortada({
    seccion: fijo,
    lienzo,
    conEntrada,
    alDibujar: (avance) => {
      if (!viva) {
        viva = true;
        seguirScroll();
      }
      if (esperando && portada?.despejada) quitarEspera();
      colocarNiveles(fijo, avance);
    },
  });
  if (!montada) return quitarEspera();
  ({ portada, escena } = montada);
  portada.saltarA(meta);
}

function desmontar() {
  if (escena) motor3D?.desmontar(escena);
  portada = escena = null;
  viva = false;
}

function conectar() {
  desmontar();
  const seccion = buscar('[data-inmersion]');
  if (!seccion) return;
  if (ENTRADA in seccion.dataset) {
    esperando = true;
    for (const evento of SALTAN) {
      addEventListener(evento, saltarEntrada, { passive: true });
    }
  }
  seguirScroll();
  if (motor3D) {
    montar();
    // Se dibuja antes de que el navegador tome la imagen de la página nueva.
    motor3D.pintar();
    return;
  }
  // El texto no espera al 3D: el motor llega aparte.
  conGrafica(import('./escena')).then(
    (modulo) => {
      motor3D = modulo;
      montar();
    },
    () => quitarEspera(),
  );
}

/** Un viaje guiado de la cámara: ver `transiciones/recorrido.ts`. */
export const irDirecto = (atajo: Atajo | null, desdeAqui?: boolean) =>
  portada?.irDirecto(atajo, desdeAqui);
/** La parada por la que va la cámara. */
export const paradaActual = () => portada?.paso ?? meta;

export function iniciarInmersion() {
  addEventListener('scroll', seguirScroll, { passive: true });
  addEventListener('resize', seguirScroll);
  document.addEventListener('astro:after-swap', conectar);
  // Al volver, el scroll se recupera después de cambiar la página.
  document.addEventListener('astro:page-load', () => {
    seguirScroll();
    portada?.saltarA(meta);
  });
  conectar();
}
