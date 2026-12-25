import { type DefinicionMundo, Mundo } from './mundo';
import type { Mirada, Renderizador } from './renderizador';
import { Ritmo } from './ritmo';
import { MARGEN, Vista } from './vista';

export interface OpcionesEscena {
  /** Sección donde vive. Ocupa todo su ancho y su alto. */
  seccion: HTMLElement;
  lienzo: HTMLCanvasElement;
  /** Define el mundo. Se llama de nuevo si la vista pasa a celular. */
  definir(vista: Vista): DefinicionMundo;
  /** Después de cada cuadro, para lo que acompaña a la cámara en la página. */
  alDibujar?(): void;
}

/** Un mundo dibujado en una sección de la página. */
export class Escena {
  readonly seccion: HTMLElement;
  readonly vista: Vista;
  readonly ritmo = new Ritmo();
  pausada = false;
  private readonly definir: OpcionesEscena['definir'];
  private readonly alDibujar: OpcionesEscena['alDibujar'];
  private mundo: Mundo | null = null;
  private mirada: Mirada | null = null;
  /** Con qué medidas se creó el mundo. */
  private creadoPara = '';
  /** Ya se veía la página cuando todavía no se podía dibujar. */
  private tarde = false;

  constructor(
    private readonly renderizador: Renderizador,
    { seccion, lienzo, definir, alDibujar }: OpcionesEscena,
  ) {
    this.seccion = seccion;
    this.vista = new Vista(lienzo);
    this.definir = definir;
    this.alDibujar = alDibujar;
    this.medir();
  }

  /** Crea el mundo si todavía no existe. Sirve para adelantar el trabajo. */
  crear(): Mundo {
    const mundo = (this.mundo ??= this.empezar());
    if (mundo.poblar()) {
      // Después de poblar: ahí el mapa cambia textos, y al revés la página se
      // corre un par de píxeles.
      this.medir();
    }
    return mundo;
  }

  /** Mientras no se puede dibujar: arma el mundo por partes, una por cuadro. */
  adelantar() {
    if (!this.vista.ancho) return;
    this.tarde = true;
    if (this.mundo) this.crear();
    else this.mundo = this.empezar();
  }

  private empezar(): Mundo {
    const def = this.definir(this.vista);
    this.creadoPara = this.medidas(def);
    return new Mundo(def);
  }

  private medidas({ dependeDelAncho }: DefinicionMundo) {
    const { celular, echada, anchoPagina } = this.vista;
    return `${celular} ${echada} ${celular && dependeDelAncho ? anchoPagina : ''}`;
  }

  /** Ajusta el lienzo a la sección. */
  medir() {
    const { clientWidth, clientHeight } = this.seccion;
    if (!clientWidth || !clientHeight) return;
    const { mundo } = this;
    const margen = mundo?.def.camaraMovil ? MARGEN : 0;
    this.vista.ahorro = this.renderizador.ahorro;
    this.vista.medir(clientWidth, clientHeight, margen);
    if (mundo && this.medidas(mundo.def) !== this.creadoPara) {
      this.soltarMundo();
    }
  }

  actualizar(dt: number) {
    if (!this.pausada) this.crear().actualizar(dt);
  }

  dibujar() {
    if (!this.vista.ancho) return;
    const { listo, nubesListas } = this.renderizador;
    const mundo = this.crear();
    // Sin el molde de nubes, la portada aparecería con el cielo vacío.
    if (!listo || (mundo.def.tipo === 'horizonte' && !nubesListas)) {
      this.tarde = true;
      return;
    }
    this.mirada = this.renderizador.dibujar(this.vista, mundo);
    this.alDibujar?.();
    if (this.tarde) this.aparecer();
  }

  /** Entra con suavidad sobre el fondo de espera, en vez de saltar. */
  private aparecer() {
    this.tarde = false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.vista.lienzo.animate(
      { opacity: [0, 1] },
      { duration: 700, easing: 'ease-out' },
    );
  }

  /** Un toque en la página: hace ondas en el agua y alegra a quien esté cerca. */
  tocar(clientX: number, clientY: number) {
    const { mirada, mundo, vista } = this;
    if (!mirada || !mundo || (mundo.def.tipo ?? 'suelo') !== 'suelo') return;
    const { left, top } = vista.lienzo.getBoundingClientRect();
    const px = (clientX - left) / vista.pixel - vista.ancho / 2;
    const py = (clientY - top) / vista.pixel - vista.alto / 2;
    const { x, z, escala, inclinacion } = mirada;
    mundo.tocar(x + px / escala, z + py / escala / Math.sin(inclinacion));
  }

  private soltarMundo() {
    if (!this.mundo) return;
    this.renderizador.soltar(this.mundo);
    this.mundo.destruir();
    this.mundo = null;
    this.mirada = null;
  }

  destruir() {
    this.soltarMundo();
    this.vista.destruir();
  }
}
