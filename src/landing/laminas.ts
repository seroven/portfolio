import { conGrafica } from '../motor/despertar';
import { CAMBIO_PAUSA, videosEnPausa } from '../animaciones/pausa';
import { buscar, buscarTodos } from '../transiciones/vista';
import type { NombreAmbiente } from '../ambientes/base';
import type { Escena } from '../motor/nucleo/escena';
import { enRatoLibre } from '../motor/ocio';

const limitar = (x: number) => Math.min(1, Math.max(0, x));

interface Capa {
  seccion: HTMLElement;
  fijo: HTMLElement;
  borde: HTMLElement | null;
  sombra: HTMLElement | null;
}

/** Lo que se queda fijo y se va tapando, en el orden de la página. */
let capas: Capa[] = [];
let escenas: Escena[] = [];

const laminas = () =>
  capas.filter(({ seccion }) => 'lamina' in seccion.dataset);

/** Si la lámina es lo que se está viendo, y no asoma ni está ya tapada. */
function enPantalla(seccion: HTMLElement) {
  const { top, height } = seccion.getBoundingClientRect();
  return top < innerHeight * 0.55 && top + height > innerHeight * 1.45;
}

/** La lámina que se está viendo, si ya está casi en su sitio. */
export function laminaActual() {
  const seccion = buscarTodos('[data-lamina]').find(enPantalla);
  const alta = seccion && seccion.getBoundingClientRect().top;
  return seccion && alta! < innerHeight * 0.3 ? seccion : null;
}

/**
 * Borde de hielo en escalones. Se empareja (`fuerza` llega a 0) a medida que
 * la lámina alcanza su sitio. `n` hace que cada una tenga su propio perfil.
 */
function dibujarBorde(n: number, fuerza: number) {
  const paso = innerWidth > 800 ? 12 : 8;
  const altura = (x: number) => {
    const onda =
      2.2 + 1.6 * Math.sin(x * 0.011 + n * 2) + Math.sin(x * 0.043 + n);
    return Math.max(0, Math.round(onda * fuerza * 2) / 2) * paso * 0.8;
  };
  const grosor = paso * fuerza;
  const arriba: string[] = [];
  const abajo: string[] = [];
  let y = 1;
  for (let x = 0; x <= innerWidth + paso * 4;) {
    const nueva = altura(x);
    arriba.push(`${x}px ${y}px`, `${x}px ${nueva}px`);
    abajo.unshift(`${x}px ${nueva + grosor}px`, `${x}px ${y + grosor}px`);
    y = nueva;
    x += paso * (2 + (Math.trunc((x / paso) * 7 + n * 5) % 3));
  }
  return {
    lamina: `polygon(${arriba.join()}, ${innerWidth + 99}px 100%, 0 100%)`,
    borde: `polygon(${[...arriba, ...abajo].join()})`,
  };
}

function seguirScroll() {
  const alto = innerHeight;
  let anterior: Capa | undefined;
  capas.forEach((capa, i) => {
    const { seccion, fijo, borde } = capa;
    // En un viaje guiado las de en medio no están: ver `recorrido.ts`.
    if ('saltada' in seccion.dataset) return;
    const debajo = anterior;
    anterior = capa;
    if (!debajo) return;
    const { top } = seccion.getBoundingClientRect();
    if (top > 0 && top < alto) {
      const corte = dibujarBorde(i - 1, limitar(top / (alto * 0.3)));
      fijo.style.clipPath = corte.lamina;
      if (borde)
        borde.style.cssText = `display: block; clip-path: ${corte.borde}`;
    } else {
      fijo.style.clipPath = '';
      borde?.removeAttribute('style');
    }
    // La anterior se hunde y se oscurece mientras esta la tapa.
    const tapada = limitar(1 - top / alto);
    debajo.fijo.style.transform =
      tapada > 0 && tapada < 1
        ? `translateY(${(-tapada * 7).toFixed(2)}%)`
        : '';
    if (debajo.sombra) {
      debajo.sombra.style.opacity = (tapada * 0.55).toFixed(3);
    }
  });

  const quieto =
    videosEnPausa() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const { seccion } of laminas()) {
    if ('saltada' in seccion.dataset) continue;
    const { top } = seccion.getBoundingClientRect();
    seccion.toggleAttribute('data-aqui', top < alto * 0.55);
    seccion.toggleAttribute('data-segundo', top < -alto * 0.5);
    const seVe = enPantalla(seccion) && !document.hidden && !quieto;
    for (const video of seccion.querySelectorAll('video')) {
      if (!seVe) video.pause();
      else if (video.paused) video.play().catch(() => {});
    }
  }
}

type Motor3D = typeof import('./escena');
let motor3D: Motor3D | null = null;
/** Trae el motor antes de llegar a la página, para no esperarlo al entrar. */
export const adelantarLaminas = () =>
  conGrafica(import('./escena')).then(
    (modulo) => void (motor3D ??= modulo),
    () => {},
  );

/**
 * Arma los paisajes de uno en uno y cuando el navegador está libre: crear uno
 * a mitad del desplazamiento se notaría.
 */
function adelantar([escena, ...resto]: Escena[]) {
  if (!escena) return;
  enRatoLibre(() => {
    // Puede que ya se haya cambiado de página.
    if (!escenas.includes(escena)) return;
    escena.crear();
    adelantar(resto);
  });
}

function montar() {
  if (!motor3D || escenas.length) return;
  const { montarLamina } = motor3D;
  escenas = laminas().flatMap(({ seccion, fijo }) => {
    const lienzo = fijo.querySelector('canvas');
    const ambiente = seccion.dataset.ambiente as NombreAmbiente;
    return (lienzo && montarLamina(fijo, lienzo, ambiente)) || [];
  });
  // Después de la entrada de nubes, para no hacerla saltar.
  setTimeout(adelantar, 4000, escenas);
}

function conectar() {
  for (const escena of escenas) motor3D?.desmontar(escena);
  escenas = [];
  capas = buscarTodos('[data-fijo]').map((fijo) => ({
    fijo,
    seccion: fijo.parentElement!,
    borde: buscar('[data-borde]', fijo),
    sombra: buscar('[data-sombra]', fijo),
  }));
  if (!laminas().length) return;

  for (const { seccion } of laminas()) seccion.dataset.deGolpe = '';
  seguirScroll();
  requestAnimationFrame(() => {
    for (const { seccion } of laminas()) delete seccion.dataset.deGolpe;
  });

  if (motor3D) {
    montar();
    // Se dibuja antes de que el navegador tome la imagen de la página nueva.
    motor3D.pintar();
    return;
  }
  conGrafica(import('./escena')).then(
    (modulo) => {
      motor3D = modulo;
      montar();
    },
    () => {
      // Sin el motor quedan los fondos lisos, que se leen igual.
    },
  );
}

/** Con el teclado se puede llegar al botón de una lámina que está tapada. */
function mostrarEnfocada({ target }: FocusEvent) {
  if (!(target instanceof Element) || !target.matches(':focus-visible')) return;
  const capa = laminas().find(({ seccion }) => seccion.contains(target));
  if (capa && !enPantalla(capa.seccion)) {
    capa.seccion.scrollIntoView({ behavior: 'instant' });
  }
}

export function iniciarLaminas() {
  addEventListener('scroll', seguirScroll, { passive: true });
  addEventListener('resize', seguirScroll);
  document.addEventListener('visibilitychange', seguirScroll);
  document.addEventListener(CAMBIO_PAUSA, seguirScroll);
  document.addEventListener('focusin', mostrarEnfocada);
  document.addEventListener('astro:after-swap', conectar);
  conectar();
}
