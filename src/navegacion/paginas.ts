import { adelantarCine, iniciarCine } from '../cine/cine';
import { adelantarFicha, iniciarFicha } from '../ficha/ficha';
import { iniciarMapa } from '../ficha/mapa';
import { adelantarInmersion, iniciarInmersion } from '../landing/inmersion';
import { adelantarLaminas, iniciarLaminas } from '../landing/laminas';
import {
  adelantarPerforacion,
  iniciarPerforacion,
} from '../landing/perforacion';
import { iniciarLugar } from '../landing/lugar';
import type { Vista } from '../transiciones/tipos';

let iniciadas = false;

/**
 * El comportamiento de todas las páginas, desde la primera que se abre: así
 * la siguiente ya está lista al empezar su transición. El motor 3D llega
 * aparte.
 */
export function iniciarPaginas() {
  if (iniciadas) return;
  iniciadas = true;
  // Primero: lo demás se coloca según dónde quedó la página.
  iniciarLugar();
  iniciarInmersion();
  iniciarLaminas();
  iniciarPerforacion();
  iniciarCine();
  iniciarMapa();
  iniciarFicha();
}

/** Trae las escenas de una página antes de llegar a ella. */
export async function adelantarPagina(tipo: Vista['tipo']) {
  await {
    landing: () =>
      Promise.all([
        adelantarInmersion(),
        adelantarLaminas(),
        adelantarPerforacion(),
      ]),
    cine: adelantarCine,
    ficha: adelantarFicha,
  }[tipo]();
}
