import { conGrafica } from '../motor/despertar';
import type { NombreAmbiente } from '../ambientes/base';
import { CAMBIO_PAUSA, videosEnPausa } from '../animaciones/pausa';
import { buscar } from '../transiciones/vista';
import { conectarMapa, ponerMapa, quitarMapa } from './mapa';

type Motor3D = typeof import('./escena');
let motor3D: Motor3D | null = null;
/** Trae el motor antes de llegar a la página, para no esperarlo al entrar. */
export const adelantarFicha = () =>
  conGrafica(import('./escena')).then(
    (modulo) => void (motor3D ??= modulo),
    () => {},
  );
/** Se sabe al intentarlo: sin él, las fichas siguientes ya no lo esperan. */
let sinMotor = false;
let orilla: ReturnType<Motor3D['montarOrilla']> = null;

function montar() {
  const seccion = buscar('[data-orilla]');
  const lienzo = seccion?.querySelector('canvas');
  if (!seccion || !lienzo || !motor3D || orilla) return;
  const { orilla: id, ambiente } = seccion.dataset;
  orilla = motor3D.montarOrilla(
    seccion,
    lienzo,
    id!,
    ambiente as NombreAmbiente,
  );
  if (orilla) return conectarMapa(motor3D.montarMapa);
  sinMotor = true;
  quitarMapa();
}

/** Los videos corren solo mientras se ven. */
const observador = new IntersectionObserver((entradas) => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const { target, isIntersecting } of entradas) {
    const video = target as HTMLVideoElement;
    // Con menos movimiento no arranca solo, pero se puede ver.
    video.controls = quieto;
    if (!isIntersecting || videosEnPausa()) video.pause();
    else if (!quieto) video.play().catch(() => {});
  }
});

/** Mover un video de una página a otra puede pausarlo: se mira otra vez. */
function reproducir() {
  observador.disconnect();
  for (const video of document.querySelectorAll('[data-ficha] video')) {
    observador.observe(video);
  }
}

const pintar = () => orilla?.pintar();

function conectar() {
  orilla?.desmontar();
  orilla = null;
  conectarMapa(null);
  if (!buscar('[data-orilla]')) return;
  if (!sinMotor) ponerMapa();
  if (motor3D) {
    montar();
    // Se dibuja antes de que el navegador tome la imagen de la página nueva.
    pintar();
    return;
  }
  conGrafica(import('./escena')).then(
    (modulo) => {
      motor3D = modulo;
      montar();
    },
    () => {
      // Sin el motor quedan el fondo liso y el texto, que se leen igual.
      sinMotor = true;
      quitarMapa();
    },
  );
}

function alTocar(evento: MouseEvent) {
  const { target } = evento;
  if (!(target instanceof Element)) return;
  const visor = document.querySelector<HTMLDialogElement>('[data-visor]');
  if (!visor) return;
  // Un clic en cualquier parte lo cierra. Escape ya lo hace el navegador.
  if (visor.contains(target)) return visor.close();

  const enlace = target.closest<HTMLAnchorElement>('[data-ampliar]');
  if (!enlace || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
  evento.preventDefault();
  const grande = visor.querySelector('img')!;
  grande.src = enlace.href;
  grande.alt = enlace.querySelector('img')?.alt ?? '';
  visor.showModal();
}

/** La orilla, los videos y las capturas ampliadas de una ficha. */
export function iniciarFicha() {
  // Antes que el router de Astro, para que no intente abrir la imagen.
  document.addEventListener('click', alTocar, { capture: true });
  document.addEventListener('astro:after-swap', conectar);
  document.addEventListener('astro:page-load', reproducir);
  document.addEventListener(CAMBIO_PAUSA, reproducir);
  conectar();
}
