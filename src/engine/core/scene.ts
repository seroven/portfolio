import { type WorldDefinition, World } from './world';
import type { Gaze, Renderer } from './renderer';
import { Pace } from './pace';
import { MARGIN, View } from './view';

export interface SceneOptions {
  /** Sección donde vive. Ocupa todo su ancho y su alto. */
  section: HTMLElement;
  canvas: HTMLCanvasElement;
  /** Define el mundo. Se llama de nuevo si la vista pasa a celular. */
  define(view: View): WorldDefinition;
  /** Después de cada cuadro, para lo que acompaña a la cámara en la página. */
  onDraw?(): void;
}

/** Un mundo dibujado en una sección de la página. */
export class SceneView {
  readonly section: HTMLElement;
  readonly view: View;
  readonly pace = new Pace();
  paused = false;
  private readonly define: SceneOptions['define'];
  private readonly onDraw: SceneOptions['onDraw'];
  private world: World | null = null;
  private gaze: Gaze | null = null;
  /** Con qué medidas se creó el mundo. */
  private createdFor = '';
  /** Ya se veía la página cuando todavía no se podía dibujar. */
  private late = false;

  constructor(
    private readonly renderer: Renderer,
    { section, canvas, define, onDraw }: SceneOptions,
  ) {
    this.section = section;
    this.view = new View(canvas);
    this.define = define;
    this.onDraw = onDraw;
    this.measure();
  }

  /** Crea el mundo si todavía no existe. Sirve para adelantar el trabajo. */
  create(): World {
    const world = (this.world ??= this.begin());
    if (world.populate()) {
      // Después de poblar: ahí el mapa cambia textos, y al revés la página se
      // corre un par de píxeles.
      this.measure();
    }
    return world;
  }

  /** Mientras no se puede dibujar: arma el mundo por partes, una por cuadro. */
  prepareAhead() {
    if (!this.view.width) return;
    this.late = true;
    if (this.world) this.create();
    else this.world = this.begin();
  }

  private begin(): World {
    const def = this.define(this.view);
    this.createdFor = this.dimensions(def);
    return new World(def);
  }

  private dimensions({ dependsOnWidth }: WorldDefinition) {
    const { phone, landscape, pageWidth } = this.view;
    return `${phone} ${landscape} ${phone && dependsOnWidth ? pageWidth : ''}`;
  }

  /** Ajusta el lienzo a la sección. */
  measure() {
    const { clientWidth, clientHeight } = this.section;
    if (!clientWidth || !clientHeight) return;
    const { world } = this;
    const margin = world?.def.movingCamera ? MARGIN : 0;
    this.view.saving = this.renderer.saving;
    this.view.measure(clientWidth, clientHeight, margin);
    if (world && this.dimensions(world.def) !== this.createdFor) {
      this.releaseWorld();
    }
  }

  update(dt: number) {
    if (!this.paused) this.create().update(dt);
  }

  draw() {
    if (!this.view.width) return;
    const { ready, cloudsReady } = this.renderer;
    const world = this.create();
    // Sin el molde de nubes, la portada aparecería con el cielo vacío.
    if (!ready || (world.def.kind === 'horizon' && !cloudsReady)) {
      this.late = true;
      return;
    }
    this.gaze = this.renderer.draw(this.view, world);
    this.onDraw?.();
    if (this.late) this.appear();
  }

  /**
   * Un cuadro con el tiempo detenido. La cámara dice al dibujar dónde va la
   * escena de la ficha: si la movió, se repite, porque no habrá otro cuadro.
   */
  drawStill() {
    this.update(0);
    const anchor = this.world?.anchor;
    this.draw();
    if (this.world?.anchor === anchor) return;
    this.update(0);
    this.draw();
  }

  /** Entra con suavidad sobre el fondo de espera, en vez de saltar. */
  private appear() {
    this.late = false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.view.canvas.animate(
      { opacity: [0, 1] },
      { duration: 700, easing: 'ease-out' },
    );
  }

  /** Un toque en la página: hace ondas en el agua y alegra a quien esté cerca. */
  tap(clientX: number, clientY: number) {
    const { gaze, world, view } = this;
    if (!gaze || !world || (world.def.kind ?? 'ground') !== 'ground') return;
    const { left, top } = view.canvas.getBoundingClientRect();
    const px = (clientX - left) / view.pixel - view.width / 2;
    const py = (clientY - top) / view.pixel - view.height / 2;
    const { x, z, scale, tilt } = gaze;
    world.tap(x + px / scale, z + py / scale / Math.sin(tilt));
  }

  private releaseWorld() {
    if (!this.world) return;
    this.renderer.release(this.world);
    this.world.destroy();
    this.world = null;
    this.gaze = null;
  }

  destroy() {
    this.releaseWorld();
    this.view.destroy();
  }
}
