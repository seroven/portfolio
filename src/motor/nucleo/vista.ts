import { echado, enColumna } from '../../formas';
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

/** Cuánto crece el píxel grande en un equipo que no llega a 30 cuadros. */
const PIXEL_DE_AHORRO = 1.5;

/** Color, normales y profundidad de cada píxel, para el acabado. */
export const crearCapas = (ancho: number, alto: number) =>
  new WebGLRenderTarget(ancho, alto, {
    count: 2,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    depthTexture: new DepthTexture(ancho, alto, UnsignedIntType),
  });

/** El lienzo 2D de una sección y sus medidas en píxeles grandes. */
export class Vista {
  ancho = 0;
  alto = 0;
  /** Tamaño de un píxel grande, en píxeles de página. */
  pixel = 1;
  celular = false;
  /** Menos resolución, para equipos que no dan más. */
  ahorro = false;
  /** Pantalla baja y ancha: ver `formas.ts`. */
  echada = false;
  /** El texto va debajo de lo que se dibuja. */
  enColumna = false;
  /** Ancho y alto de la sección, en píxeles de página. */
  anchoPagina = 0;
  altoPagina = 0;
  /** Ancho de celular, y de pie. */
  get estrecha() {
    return this.celular && !this.echada;
  }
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
    this.echada = echado();
    this.enColumna = enColumna();
    const css =
      this.celular || this.echada ? 1.25 : Math.max(2, anchoPagina / 640);
    // El píxel grande ocupa un número entero de píxeles de la pantalla.
    this.pixel =
      Math.max(
        1,
        Math.round(css * densidad * (this.ahorro ? PIXEL_DE_AHORRO : 1)),
      ) / densidad;
    const ancho = Math.ceil(anchoPagina / this.pixel) + margen;
    const alto = Math.ceil(altoPagina / this.pixel) + margen;
    this.lienzo.style.width = `${ancho * this.pixel}px`;
    this.lienzo.style.height = `${alto * this.pixel}px`;
    if (ancho === this.ancho && alto === this.alto) return;
    this.ancho = this.lienzo.width = ancho;
    this.alto = this.lienzo.height = alto;
    this.destruir();
  }

  obtenerCapas() {
    return (this.capas ??= crearCapas(this.ancho, this.alto));
  }

  destruir() {
    this.capas?.depthTexture?.dispose();
    this.capas?.dispose();
    this.capas = null;
  }
}
