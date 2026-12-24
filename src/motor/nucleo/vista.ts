import {
  DepthTexture,
  NearestFilter,
  UnsignedIntType,
  WebGLRenderTarget,
} from 'three';

/** Hasta este ancho, en píxeles de página, se usa el encuadre de celular. */
export const ANCHO_CELULAR = 800;
/** Píxeles extra para que una cámara móvil se desplace sin saltos. */
export const MARGEN = 2;

/** El lienzo 2D de una sección y sus medidas en píxeles grandes. */
export class Vista {
  ancho = 0;
  alto = 0;
  /** Tamaño de un píxel grande, en píxeles de página. */
  pixel = 1;
  celular = false;
  /** Ancho y alto de la sección, en píxeles de página. */
  anchoPagina = 0;
  altoPagina = 0;
  readonly contexto: CanvasRenderingContext2D;
  private capas: WebGLRenderTarget | null = null;

  constructor(readonly lienzo: HTMLCanvasElement) {
    const contexto = lienzo.getContext('2d');
    if (!contexto) throw new Error('El lienzo no admite dibujo 2D');
    this.contexto = contexto;
  }

  medir(
    anchoPagina: number,
    altoPagina: number,
    margen: number,
    densidad = devicePixelRatio || 1,
  ) {
    this.anchoPagina = anchoPagina;
    this.altoPagina = altoPagina;
    this.celular = anchoPagina <= ANCHO_CELULAR;
    const css = this.celular ? 1.25 : Math.max(2, anchoPagina / 640);
    // El píxel grande ocupa un número entero de píxeles de la pantalla.
    this.pixel = Math.max(1, Math.round(css * densidad)) / densidad;
    const ancho = Math.ceil(anchoPagina / this.pixel) + margen;
    const alto = Math.ceil(altoPagina / this.pixel) + margen;
    this.lienzo.style.width = `${ancho * this.pixel}px`;
    this.lienzo.style.height = `${alto * this.pixel}px`;
    if (ancho === this.ancho && alto === this.alto) return;
    this.ancho = this.lienzo.width = ancho;
    this.alto = this.lienzo.height = alto;
    this.destruir();
  }

  /** Color, normales y profundidad de cada píxel, para el acabado. */
  obtenerCapas() {
    return (this.capas ??= new WebGLRenderTarget(this.ancho, this.alto, {
      count: 2,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      depthTexture: new DepthTexture(this.ancho, this.alto, UnsignedIntType),
    }));
  }

  destruir() {
    this.capas?.depthTexture?.dispose();
    this.capas?.dispose();
    this.capas = null;
  }
}
