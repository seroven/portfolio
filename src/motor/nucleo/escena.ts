import { type DefinicionMundo, Mundo } from './mundo';
import type { Mirada, Renderizador } from './renderizador';
import { MARGEN, Vista } from './vista';

export interface OpcionesEscena {
  /** Sección donde vive. Ocupa todo su ancho y su alto. */
  seccion: HTMLElement;
  lienzo: HTMLCanvasElement;
  /** Define el mundo. Se llama de nuevo si la vista pasa a celular. */
  definir(vista: Vista): DefinicionMundo;
}

/** Un mundo dibujado en una sección de la página. */
export class Escena {
  readonly seccion: HTMLElement;
  readonly vista: Vista;
  pausada = false;
  private readonly definir: OpcionesEscena['definir'];
  private mundo: Mundo | null = null;
  private mirada: Mirada | null = null;
  /** Con qué medidas se creó el mundo. */
  private creadoPara = '';

  constructor(
    private readonly renderizador: Renderizador,
    { seccion, lienzo, definir }: OpcionesEscena,
  ) {
    this.seccion = seccion;
    this.vista = new Vista(lienzo);
    this.definir = definir;
    this.medir();
  }

  /** Crea el mundo si todavía no existe. Sirve para adelantar el trabajo. */
  crear(): Mundo {
    if (!this.mundo) {
      const { vista } = this;
      const def = this.definir(vista);
      this.mundo = new Mundo(def);
      this.creadoPara = this.medidas(def);
      this.medir();
    }
    return this.mundo;
  }

  private medidas({ dependeDelAncho }: DefinicionMundo) {
    const { celular, anchoPagina } = this.vista;
    return `${celular} ${celular && dependeDelAncho ? anchoPagina : ''}`;
  }

  /** Ajusta el lienzo a la sección. */
  medir() {
    const { clientWidth, clientHeight } = this.seccion;
    if (!clientWidth || !clientHeight) return;
    const { mundo } = this;
    const margen = mundo?.def.camaraMovil ? MARGEN : 0;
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
    const mundo = this.crear();
    // Sin el molde de nubes, la portada aparecería con el cielo vacío.
    if (mundo.def.tipo === 'horizonte' && !this.renderizador.nubesListas) {
      return;
    }
    this.mirada = this.renderizador.dibujar(this.vista, mundo);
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
