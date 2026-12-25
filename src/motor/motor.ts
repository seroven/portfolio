import { SE_FUE } from '../transiciones/saliente';
import { SALIENTE } from '../transiciones/vista';
import { acercar, mezclar } from './nucleo/matematicas';
import { Escena, type OpcionesEscena } from './nucleo/escena';
import { puntero } from './nucleo/puntero';
import { Renderizador } from './nucleo/renderizador';

/** Más de esto entre dos cuadros es un tirón: no se recupera de golpe. */
const DT_MAXIMO = 0.06;
/** Al cargar siempre hay tirones: no cuentan. */
const CALENTAMIENTO = 4000;

/**
 * Mueve y dibuja las escenas de la página. Solo trabaja con lo que se ve, se
 * detiene si la pestaña está oculta y, si el visitante pidió menos
 * movimiento, deja cada escena quieta y ya armada.
 */
export class Motor {
  private readonly renderizador = new Renderizador();
  private readonly escenas: Escena[] = [];
  /** Las de la página que se está yendo: se ven hasta que termine de irse. */
  private readonly salientes = new Set<Escena>();
  private readonly limpieza = new AbortController();
  private readonly quieto = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly medidor = new ResizeObserver(() => this.medir());
  private cuadro = 0;
  private anterior = 0;
  private cuadros = 0;

  constructor() {
    const { signal } = this.limpieza;
    const pasivo = { signal, passive: true };
    const reiniciar = () => this.iniciar();
    document.addEventListener('visibilitychange', reiniciar, { signal });
    this.quieto.addEventListener('change', reiniciar, { signal });
    // Cubre el zoom y el cambio de pantalla, que no cambian la sección.
    addEventListener('resize', () => this.medir(), pasivo);
    addEventListener('scroll', () => this.pedirQuieto(), pasivo);
    addEventListener(
      'pointermove',
      ({ pointerType, clientX }) => {
        if (pointerType === 'mouse') {
          puntero.meta = (clientX / innerWidth) * 2 - 1;
        }
      },
      pasivo,
    );
    document.addEventListener('pointerdown', (e) => this.tocar(e), pasivo);
    document.addEventListener(
      SE_FUE,
      () => {
        for (const escena of this.salientes) this.soltar(escena);
      },
      { signal },
    );
    void this.renderizador.preparar().then(() => this.iniciar());
    void this.renderizador.cargarNubes().then(() => this.pedirQuieto());
  }

  agregar(opciones: OpcionesEscena): Escena {
    const escena = new Escena(this.renderizador, opciones);
    this.escenas.push(escena);
    // En el orden de la página: las de abajo tapan a las de arriba.
    this.escenas.sort((a, b) =>
      a.seccion.compareDocumentPosition(b.seccion) &
      Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1,
    );
    this.medidor.observe(escena.seccion);
    this.iniciar();
    return escena;
  }

  quitar(escena: Escena) {
    if (escena.seccion.closest(SALIENTE)) this.salientes.add(escena);
    else this.soltar(escena);
  }

  private soltar(escena: Escena) {
    this.salientes.delete(escena);
    const i = this.escenas.indexOf(escena);
    if (i < 0) return;
    this.escenas.splice(i, 1);
    this.medidor.unobserve(escena.seccion);
    escena.destruir();
    if (!this.escenas.length) this.detener();
  }

  /** Crea las escenas que haya dentro de `seccion`, sin dibujarlas. */
  preparar(seccion: HTMLElement) {
    for (const escena of this.escenas) {
      if (seccion.contains(escena.seccion)) escena.crear();
    }
  }

  /** Dibuja ahora mismo lo que se ve, sin avanzar el tiempo. */
  pintar() {
    if (!this.renderizador.listo) return this.adelantar();
    for (const escena of this.visibles()) {
      if (this.quieto.matches) escena.actualizar(0);
      escena.dibujar();
    }
    this.cuadros++;
  }

  /** Datos para el laboratorio y las pruebas. */
  estado() {
    return {
      cuadros: this.cuadros,
      aMediaVelocidad: this.visibles().some(({ ritmo }) => ritmo.parejo),
      ahorro: this.renderizador.ahorro,
      ...this.renderizador.medir(),
    };
  }

  destruir() {
    this.detener();
    this.limpieza.abort();
    this.medidor.disconnect();
    for (const escena of this.escenas.splice(0)) escena.destruir();
    this.renderizador.destruir();
  }

  private iniciar() {
    this.detener();
    if (document.hidden || !this.escenas.length) return;
    if (this.quieto.matches) this.pedirQuieto();
    else this.cuadro = requestAnimationFrame(this.ciclo);
  }

  private detener() {
    cancelAnimationFrame(this.cuadro);
    this.cuadro = 0;
    this.anterior = 0;
  }

  /** En modo quieto no hay ciclo: se dibuja una vez cuando algo cambia. */
  private pedirQuieto() {
    if (!this.quieto.matches || this.cuadro || document.hidden) return;
    this.cuadro = requestAnimationFrame(() => {
      this.cuadro = 0;
      this.pintar();
    });
  }

  private medir() {
    for (const escena of this.escenas) escena.medir();
    // Cambiar el tamaño borra el lienzo: se dibuja antes de que se note.
    if (!document.hidden) this.pintar();
  }

  private readonly ciclo = (ahora: number) => {
    this.cuadro = requestAnimationFrame(this.ciclo);
    if (!this.renderizador.listo) {
      this.adelantar();
      return;
    }
    const pasaron = this.anterior ? ahora - this.anterior : 0;
    const visibles = this.visibles();
    if (visibles.some(({ ritmo }) => ritmo.espera(pasaron))) return;
    this.anterior = ahora;
    if (pasaron && ahora > CALENTAMIENTO) this.cuidarRitmo(visibles, pasaron);

    const dt = Math.min(DT_MAXIMO, pasaron / 1000);
    puntero.x = mezclar(puntero.x, puntero.meta, acercar(dt, 3));
    this.renderizador.nevada.actualizar(dt);
    for (const escena of visibles) {
      if (dt) escena.actualizar(dt);
      escena.dibujar();
    }
    this.cuadros++;
  };

  /** Mientras no se puede dibujar, se arma lo que se va a ver. */
  private adelantar() {
    for (const escena of this.visibles()) escena.adelantar();
  }

  private cuidarRitmo(visibles: Escena[], pasaron: number) {
    // Si una frena a las demás, el tiempo entre cuadros solo habla de ella.
    const parejo = visibles.some(({ ritmo }) => ritmo.parejo);
    for (const { ritmo } of visibles) {
      if (ritmo.parejo === parejo) ritmo.anotar(pasaron);
    }
    if (this.renderizador.ahorro) return;
    if (!visibles.some(({ ritmo }) => ritmo.corto)) return;
    this.renderizador.ahorro = true;
    this.medir();
  }

  /**
   * De abajo hacia arriba, hasta la primera que cubre toda la pantalla. En un
   * cambio de página hay dos, y ninguna cuenta para tapar a la otra.
   */
  private visibles() {
    const alto = innerHeight;
    const lista: Escena[] = [];
    const cubiertas = new Set<Element | null>();
    for (const escena of this.escenas.toReversed()) {
      const pagina = escena.seccion.closest(SALIENTE);
      if (cubiertas.has(pagina)) continue;
      const { top, bottom, height } = escena.seccion.getBoundingClientRect();
      if (!height || bottom <= 0 || top >= alto) continue;
      lista.push(escena);
      if (top <= 0 && bottom >= alto) cubiertas.add(pagina);
    }
    return lista;
  }

  private tocar({ target, clientX, clientY }: PointerEvent) {
    if (!(target instanceof Element) || target.closest('a, button')) return;
    const escena = this.visibles().find((e) => e.seccion.contains(target));
    if (!this.quieto.matches) escena?.tocar(clientX, clientY);
  }
}

let motor: Motor | null | undefined;

/** Los estilos ponen en su lugar una imagen de cada escena. */
function marcarSin3D() {
  const marcar = ({ dataset }: HTMLElement) => void (dataset.sin3d = '');
  marcar(document.documentElement);
  // Al navegar, la página nueva trae sus propios atributos.
  document.addEventListener('astro:before-swap', ({ newDocument }) =>
    marcar(newDocument.documentElement),
  );
}

/**
 * El motor del sitio, uno solo. Devuelve `null` si el navegador no tiene
 * WebGL: la página debe entenderse igual sin las escenas.
 */
export function obtenerMotor() {
  if (motor === undefined) {
    try {
      motor = new Motor();
    } catch (error) {
      console.warn('Sin WebGL, las escenas no se dibujan.', error);
      motor = null;
      marcarSin3D();
    }
  }
  return motor;
}
