import { isLandscape, inColumn } from '../../shapes';
import {
  DepthTexture,
  NearestFilter,
  UnsignedIntType,
  WebGLRenderTarget,
} from 'three';

/** Hasta este ancho, en píxeles de página, se usa el encuadre de celular. */
export const PHONE_WIDTH = 800;
/** Píxeles extra para que una cámara móvil se desplace sin saltos. */
export const MARGIN = 2;

/** Cuánto crece el píxel grande en un equipo que no llega a 30 cuadros. */
const SAVING_PIXEL = 1.5;

/** Color, normales y profundidad de cada píxel, para el acabado. */
export const createLayers = (width: number, height: number) =>
  new WebGLRenderTarget(width, height, {
    count: 2,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    depthTexture: new DepthTexture(width, height, UnsignedIntType),
  });

/** El lienzo 2D de una sección y sus medidas en píxeles grandes. */
export class View {
  width = 0;
  height = 0;
  /** Tamaño de un píxel grande, en píxeles de página. */
  pixel = 1;
  phone = false;
  /** Menos resolución, para equipos que no dan más. */
  saving = false;
  /** Pantalla baja y ancha: ver `shapes.ts`. */
  landscape = false;
  /** El texto va debajo de lo que se dibuja. */
  inColumn = false;
  /** Ancho y alto de la sección, en píxeles de página. */
  pageWidth = 0;
  pageHeight = 0;
  /** Ancho de celular, y de pie. */
  get narrow() {
    return this.phone && !this.landscape;
  }
  readonly context: CanvasRenderingContext2D;
  private layers: WebGLRenderTarget | null = null;

  constructor(readonly canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('El lienzo no admite dibujo 2D');
    this.context = context;
  }

  measure(
    pageWidth: number,
    pageHeight: number,
    margin: number,
    density = devicePixelRatio || 1,
  ) {
    this.pageWidth = pageWidth;
    this.pageHeight = pageHeight;
    this.phone = pageWidth <= PHONE_WIDTH;
    this.landscape = isLandscape();
    this.inColumn = inColumn();
    const css =
      this.phone || this.landscape ? 1.25 : Math.max(2, pageWidth / 640);
    // El píxel grande ocupa un número entero de píxeles de la pantalla.
    this.pixel =
      Math.max(
        1,
        Math.round(css * density * (this.saving ? SAVING_PIXEL : 1)),
      ) / density;
    const width = Math.ceil(pageWidth / this.pixel) + margin;
    const height = Math.ceil(pageHeight / this.pixel) + margin;
    this.canvas.style.width = `${width * this.pixel}px`;
    this.canvas.style.height = `${height * this.pixel}px`;
    if (width === this.width && height === this.height) return;
    this.width = this.canvas.width = width;
    this.height = this.canvas.height = height;
    this.destroy();
  }

  getLayers() {
    return (this.layers ??= createLayers(this.width, this.height));
  }

  destroy() {
    this.layers?.depthTexture?.dispose();
    this.layers?.dispose();
    this.layers = null;
  }
}
