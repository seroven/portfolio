import { mezclar, suavizar } from '../motor/nucleo/matematicas';
import type { Sala } from '../cine/escena';
import { mover, suave } from './mover';
import { crearPelicula, crearTitulo, entre, rectangulo } from './piezas';
import { ocultarTextos, mostrarTextos } from './textos';
import type { Vista } from './tipos';

/** Lo que se necesita para ir de una página a otra. */
export interface Cambio {
  sale: Vista;
  entra: Vista;
  /** Quita la página que se va. */
  soltar(): void;
}

const tramo = suavizar;
/** Lo que asoma el borde de hielo por encima de la página que sube. */
const ASOMA = 40;

const pieza = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!;

/** Dice cuál de las dos va encima. Lo usan los estilos. */
function apilar(encima: 'nueva' | 'vieja') {
  document.documentElement.dataset.encima = encima;
}

function limpiar(...paginas: HTMLElement[]) {
  delete document.documentElement.dataset.encima;
  for (const { style, dataset } of paginas) {
    delete dataset.sinTextos;
    style.opacity = style.transform = '';
    for (const v of ['--medios', '--cuerpo', '--lista']) {
      style.removeProperty(v);
    }
  }
}

/** Los textos del encabezado de una ficha llegan cuando ya casi está. */
const esperarTextos = ({ main }: Vista) => {
  main.dataset.sinTextos = '';
  return () => delete main.dataset.sinTextos;
};

/** El borde de hielo y la sombra que acompañan a la página que sube o baja. */
function ponerCanto() {
  const canto = pieza('[data-canto]');
  const sombra = pieza('[data-sombra-vista]');
  canto.hidden = sombra.hidden = false;
  return {
    /** `x`: 0 con la página fuera, 1 en su sitio. Devuelve cuánto falta. */
    poner(x: number, pagina: HTMLElement) {
      const falta = (1 - x) * (innerHeight + ASOMA);
      const lugar = `translateY(${falta.toFixed(1)}px)`;
      pagina.style.transform = canto.style.transform = lugar;
      sombra.style.opacity = (x * 0.5).toFixed(3);
      return falta;
    },
    quitar() {
      canto.hidden = sombra.hidden = true;
      canto.style.transform = sombra.style.opacity = '';
    },
  };
}

/**
 * Entre una lámina y su ficha, o el cine: la aplicación y el nombre van de una
 * a otra, y lo demás se funde.
 */
export function volar({ sale, entra, soltar }: Cambio, lamina: HTMLElement) {
  const abre = sale.tipo === 'landing';
  const otra = abre ? entra : sale;
  const esFicha = otra.tipo === 'ficha';
  apilar(abre ? 'nueva' : 'vieja');

  const buscar = (selector: string) =>
    lamina.querySelector<HTMLElement>(selector)!;
  const enLamina = buscar('[data-pelicula]');
  const enOtra = otra.pelicula()!;
  const seVan = [buscar('.medio'), buscar('.textos'), buscar('.acciones')];
  const video =
    entra.pelicula()?.querySelector('video') ??
    sale.pelicula()?.querySelector('video') ??
    null;
  const pelicula = crearPelicula(video);
  const nombreLamina = buscar('[data-nombre]');
  const titulo = abre
    ? crearTitulo(nombreLamina, otra.nombre()!)
    : crearTitulo(otra.nombre()!, nombreLamina);
  if (!esFicha) enOtra.style.visibility = 'hidden';
  for (const { style } of seVan) style.transition = 'none';
  const llegan = abre && esFicha ? esperarTextos(otra) : null;

  mover(
    abre ? 0.95 : 0.85,
    (k) => {
      const x = abre ? k : 1 - k;
      const m = abre ? suave(k) : 1 - suave(k);
      pelicula.poner(
        entre(rectangulo(enLamina), rectangulo(enOtra), m),
        tramo(0, 0.16, x),
      );
      titulo.poner(suave(k));
      const [medio, ...textos] = seVan;
      medio!.style.opacity = String(1 - tramo(0.1, 0.24, x));
      for (const { style } of textos) {
        style.opacity = String(1 - tramo(0, 0.24, x));
      }
      const { style } = otra.main;
      style.opacity = String(tramo(0.14, 0.72, x));
      if (esFicha) {
        const llega = String(tramo(0.62, 1, x));
        style.setProperty('--medios', llega);
        style.setProperty('--cuerpo', llega);
        if (k > 0.6) llegan?.();
      } else {
        style.setProperty('--lista', String(tramo(0.55, 1, x)));
      }
    },
    () => {
      pelicula.quitar();
      titulo.quitar();
      enOtra.style.visibility = '';
      for (const { style } of seVan) style.opacity = '';
      // Los estilos se aplican sin transición antes de devolvérsela.
      void lamina.offsetWidth;
      for (const { style } of seVan) style.transition = '';
      soltar();
      limpiar(sale.main, entra.main);
    },
  );
}

/** Lo que no comparte nada con la landing entra desde abajo, y al irse baja. */
export function subirLamina({ sale, entra, soltar }: Cambio) {
  const abre = sale.tipo === 'landing';
  const pagina = abre ? entra.main : sale.main;
  apilar(abre ? 'nueva' : 'vieja');
  const canto = ponerCanto();
  if (!abre) ocultarTextos();
  const llegan = entra.tipo === 'ficha' ? esperarTextos(entra) : null;

  mover(
    abre ? 0.85 : 0.8,
    (k) => {
      canto.poner(abre ? 1 - Math.pow(1 - k, 3) : 1 - suave(k), pagina);
      if (abre) {
        pagina.style.setProperty('--lista', String(tramo(0.45, 0.95, k)));
        if (k > 0.5) llegan?.();
      } else if (k > 0.45) {
        mostrarTextos();
      }
    },
    () => {
      canto.quitar();
      if (!abre) mostrarTextos();
      soltar();
      limpiar(sale.main, entra.main);
    },
  );
}

/**
 * De una ficha a la siguiente: la nueva sube empujando a la anterior. Si se
 * veía su nombre al pie, ese mismo nombre pasa a ser el encabezado.
 */
export function pasarASiguiente({ sale, entra, soltar }: Cambio) {
  apilar('nueva');
  const canto = ponerCanto();
  const pie = sale.main.querySelector<HTMLElement>(
    `[data-siguiente="${entra.id}"]`,
  );
  const lugar = pie && rectangulo(pie);
  const seVe =
    lugar && lugar.top < innerHeight - 10 && lugar.top + lugar.height > 0;
  const llegan = esperarTextos(entra);
  const titulo = seVe ? crearTitulo(pie, entra.nombre()!) : null;

  mover(
    1,
    (k) => {
      const x = suave(k);
      const falta = canto.poner(x, entra.main);
      const sube = -x * innerHeight * 0.32;
      sale.main.style.transform = `translateY(${sube.toFixed(1)}px)`;
      titulo?.poner(x, falta);
      if (k > 0.62) llegan();
    },
    () => {
      canto.quitar();
      titulo?.quitar();
      soltar();
      limpiar(sale.main, entra.main);
    },
  );
}

/**
 * Entre el cine y una ficha: la cámara se acerca a la pantalla hasta que la
 * película queda en la ventana de la ficha. Al volver, al revés.
 */
export function acercarse({ sale, entra, soltar }: Cambio, sala: Sala | null) {
  const abre = entra.tipo === 'ficha';
  const [cine, ficha] = abre ? [sale, entra] : [entra, sale];
  apilar(abre ? 'nueva' : 'vieja');

  const pantalla = cine.pelicula()!;
  const ventana = ficha.pelicula()!;
  const pelicula = crearPelicula(
    entra.pelicula()?.querySelector('video') ??
      sale.pelicula()?.querySelector('video') ??
      null,
  );
  // Al entrar, los textos llegan al terminar: ver `limpiar`.
  if (abre) esperarTextos(ficha);
  const enReposo = rectangulo(pantalla);
  const seguir = () => pelicula.poner(rectangulo(pantalla));

  mover(
    abre ? 0.95 : 0.85,
    (k) => {
      const cerca = abre ? suave(k) : 1 - suave(k);
      const meta = rectangulo(ventana);
      // La ventana puede haber quedado arriba si ya se había bajado.
      const top = Math.max(-1.5 * meta.height, meta.top);
      const destino = { ...meta, top };
      if (sala?.acercar(cerca, destino, seguir)) seguir();
      else pelicula.poner(entre(enReposo, destino, cerca));

      const { style } = ficha.main;
      style.opacity = String(
        abre ? tramo(0.3, 0.8, k) : 1 - tramo(0.2, 0.65, k),
      );
      style.setProperty(
        '--medios',
        String(abre ? tramo(0.72, 0.98, k) : 1 - tramo(0, 0.22, k)),
      );
      cine.main.style.setProperty(
        '--lista',
        String(abre ? mezclar(1, 0, tramo(0, 0.35, k)) : tramo(0.6, 1, k)),
      );
    },
    () => {
      sala?.alejar();
      pelicula.quitar();
      soltar();
      limpiar(sale.main, entra.main);
    },
  );
}
