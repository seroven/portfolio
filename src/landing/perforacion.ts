import { conGrafica } from '../motor/despertar';
import { enColumna } from '../formas';
import { buscar, buscarTodos } from '../transiciones/vista';
import type { Perforacion } from '../ambientes/perforacion/perforacion';
import { enRatoLibre } from '../motor/ocio';
import type { Escena } from '../motor/nucleo/escena';
import { ETAPAS, TRAMO } from './paradas';
import { limitar, mostrar } from './textos';

let meta = 0;
let perforacion: Perforacion | null = null;
let escena: Escena | null = null;
/** La escena ya se dibujó: la cámara manda sobre los textos. */
let viva = false;

/** Cada texto baja con su capa de hielo. */
function colocarEtapas(avance: number) {
  const recorrido = enColumna() ? 80 : innerHeight * 0.68;
  buscarTodos('[data-etapa]').forEach((etapa, k) => {
    const distancia = k - avance;
    const llega = limitar(1.55 - Math.abs(distancia) * 3.4);
    mostrar(etapa, llega, distancia * recorrido);
  });
}

function seguirScroll() {
  const seccion = buscar('[data-perforacion]');
  if (!seccion) return;
  const bajado = -seccion.getBoundingClientRect().top / innerHeight / TRAMO;
  meta = limitar(bajado, 0, ETAPAS);
  if (perforacion) perforacion.meta = meta;
  if (viva) return;
  // La cámara todavía no se ve: que empiece donde ya están los textos.
  perforacion?.saltarA(meta);
  colocarEtapas(meta);
}

type Motor3D = typeof import('./escena');
let motor3D: Motor3D | null = null;
/** Trae el motor antes de llegar a la página, para no esperarlo al entrar. */
export const adelantarPerforacion = () =>
  conGrafica(import('./escena')).then(
    (modulo) => void (motor3D ??= modulo),
    () => {},
  );

function montar() {
  const fijo = buscar('[data-perforacion] [data-fijo]');
  const lienzo = fijo?.querySelector('canvas');
  if (!fijo || !lienzo || !motor3D || escena) return;
  const montada = motor3D.montarPerforacion(fijo, lienzo, (avance) => {
    viva = true;
    colocarEtapas(avance);
  });
  if (!montada) return;
  ({ perforacion, escena } = montada);
  perforacion.saltarA(meta);
  // Después de las láminas, que se ven antes: ver `laminas.ts`.
  const nueva = escena;
  setTimeout(() => {
    enRatoLibre(() => {
      if (escena === nueva) nueva.crear();
    });
  }, 6000);
}

function conectar() {
  if (escena) motor3D?.desmontar(escena);
  perforacion = escena = null;
  viva = false;
  if (!buscar('[data-perforacion]')) return;
  seguirScroll();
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
      // Sin el motor queda el fondo liso, que se lee igual.
    },
  );
}

/** Con el teclado se llega a los botones de contacto antes que la cámara. */
function mostrarEnfocado({ target }: FocusEvent) {
  if (!(target instanceof Element) || !target.matches(':focus-visible')) return;
  if (!target.closest('[data-perforacion]') || meta > ETAPAS - 0.3) return;
  document.getElementById('contact')?.scrollIntoView({ behavior: 'instant' });
}

let reloj: ReturnType<typeof setTimeout> | undefined;

async function copiarCorreo(boton: HTMLElement) {
  const enlace = buscar('[data-correo]')!;
  let estado = 'copiado';
  try {
    await navigator.clipboard.writeText(enlace.textContent.trim());
  } catch {
    // Queda marcado: basta copiar.
    estado = 'fallo';
    getSelection()?.selectAllChildren(enlace);
  }
  const decir = (cual: string) => {
    for (const texto of boton.querySelectorAll<HTMLElement>('[data-dice]')) {
      texto.hidden = texto.dataset.dice !== cual;
    }
  };
  decir(estado);
  clearTimeout(reloj);
  reloj = setTimeout(decir, 3000, 'copiar');
}

export function guiar(guiado: boolean) {
  if (perforacion) perforacion.guiado = guiado;
}

/** Experiencia y contacto: la cámara baja con el scroll. */
export function iniciarPerforacion() {
  addEventListener('scroll', seguirScroll, { passive: true });
  addEventListener('resize', seguirScroll);
  document.addEventListener('focusin', mostrarEnfocado);
  document.addEventListener('click', ({ target }) => {
    const boton =
      target instanceof Element &&
      target.closest<HTMLElement>('[data-copiar-correo]');
    if (boton) void copiarCorreo(boton);
  });
  document.addEventListener('astro:after-swap', conectar);
  // Al volver, el scroll se recupera después de cambiar la página.
  document.addEventListener('astro:page-load', () => {
    seguirScroll();
    perforacion?.saltarA(meta);
  });
  conectar();
}
