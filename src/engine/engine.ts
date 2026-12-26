import { GONE } from '../transitions/outgoing';
import { OUTGOING } from '../transitions/view';
import { approach, lerp } from './core/math';
import { SceneView, type SceneOptions } from './core/scene';
import { pointer } from './core/pointer';
import { Renderer } from './core/renderer';

/** Más de esto entre dos cuadros es un tirón: no se recupera de golpe. */
const MAX_DT = 0.06;
/** Al cargar siempre hay tirones: no cuentan. */
const WARM_UP = 4000;

/**
 * Mueve y dibuja las escenas de la página. Solo trabaja con lo que se ve, se
 * detiene si la pestaña está oculta y, si el visitante pidió menos
 * movimiento, deja cada escena quieta y ya armada.
 */
export class Engine {
  private readonly renderer = new Renderer();
  private readonly scenes: SceneView[] = [];
  /** Las de la página que se está yendo: se ven hasta que termine de irse. */
  private readonly leavingScenes = new Set<SceneView>();
  private readonly cleanup = new AbortController();
  private readonly still = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly meter = new ResizeObserver(() => this.measure());
  private frame = 0;
  private previous = 0;
  private frames = 0;

  constructor() {
    const { signal } = this.cleanup;
    const passiveOption = { signal, passive: true };
    const restart = () => this.init();
    document.addEventListener('visibilitychange', restart, { signal });
    this.still.addEventListener('change', restart, { signal });
    // Cubre el zoom y el cambio de pantalla, que no cambian la sección.
    addEventListener('resize', () => this.measure(), passiveOption);
    addEventListener('scroll', () => this.askStill(), passiveOption);
    addEventListener(
      'pointermove',
      ({ pointerType, clientX }) => {
        if (pointerType === 'mouse') {
          pointer.goal = (clientX / innerWidth) * 2 - 1;
        }
      },
      passiveOption,
    );
    document.addEventListener('pointerdown', (e) => this.tap(e), passiveOption);
    document.addEventListener(
      GONE,
      () => {
        for (const scene of this.leavingScenes) this.release(scene);
      },
      { signal },
    );
    void this.renderer.prepare().then(() => this.init());
    void this.renderer.loadClouds().then(() => this.askStill());
  }

  add(options: SceneOptions): SceneView {
    const scene = new SceneView(this.renderer, options);
    this.scenes.push(scene);
    // En el orden de la página: las de abajo tapan a las de arriba.
    this.scenes.sort((a, b) =>
      a.section.compareDocumentPosition(b.section) &
      Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1,
    );
    this.meter.observe(scene.section);
    this.init();
    return scene;
  }

  remove(scene: SceneView) {
    if (scene.section.closest(OUTGOING)) this.leavingScenes.add(scene);
    else this.release(scene);
  }

  private release(scene: SceneView) {
    this.leavingScenes.delete(scene);
    const i = this.scenes.indexOf(scene);
    if (i < 0) return;
    this.scenes.splice(i, 1);
    this.meter.unobserve(scene.section);
    scene.destroy();
    if (!this.scenes.length) this.halt();
  }

  /** Crea las escenas que haya dentro de `section`, sin dibujarlas. */
  prepare(section: HTMLElement) {
    for (const scene of this.scenes) {
      if (section.contains(scene.section)) scene.create();
    }
  }

  /** Dibuja ahora mismo lo que se ve, sin avanzar el tiempo. */
  paint() {
    if (!this.renderer.ready) return this.prepareAhead();
    for (const scene of this.visibleScenes()) {
      if (this.still.matches) scene.drawStill();
      else scene.draw();
    }
    this.frames++;
  }

  /** Datos para el laboratorio y las pruebas. */
  state() {
    return {
      frames: this.frames,
      atHalfSpeed: this.visibleScenes().some(({ pace }) => pace.steady),
      saving: this.renderer.saving,
      ...this.renderer.measure(),
    };
  }

  destroy() {
    this.halt();
    this.cleanup.abort();
    this.meter.disconnect();
    for (const scene of this.scenes.splice(0)) scene.destroy();
    this.renderer.destroy();
  }

  private init() {
    this.halt();
    if (document.hidden || !this.scenes.length) return;
    if (this.still.matches) this.askStill();
    else this.frame = requestAnimationFrame(this.cycle);
  }

  private halt() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.previous = 0;
  }

  /** En modo quieto no hay ciclo: se dibuja una vez cuando algo cambia. */
  private askStill() {
    if (!this.still.matches || this.frame || document.hidden) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.paint();
    });
  }

  private measure() {
    for (const scene of this.scenes) scene.measure();
    // Cambiar el tamaño borra el lienzo: se dibuja antes de que se note.
    if (!document.hidden) this.paint();
  }

  private readonly cycle = (now: number) => {
    this.frame = requestAnimationFrame(this.cycle);
    if (!this.renderer.ready) {
      this.prepareAhead();
      return;
    }
    const passed = this.previous ? now - this.previous : 0;
    const visibleScenes = this.visibleScenes();
    if (visibleScenes.some(({ pace }) => pace.wait(passed))) return;
    this.previous = now;
    if (passed && now > WARM_UP) this.guardPace(visibleScenes, passed);

    const dt = Math.min(MAX_DT, passed / 1000);
    pointer.x = lerp(pointer.x, pointer.goal, approach(dt, 3));
    this.renderer.snowfall.update(dt);
    for (const scene of visibleScenes) {
      if (dt) scene.update(dt);
      scene.draw();
    }
    this.frames++;
  };

  /** Mientras no se puede dibujar, se arma lo que se va a ver. */
  private prepareAhead() {
    for (const scene of this.visibleScenes()) scene.prepareAhead();
  }

  private guardPace(visibleScenes: SceneView[], passed: number) {
    // Si una frena a las demás, el tiempo entre cuadros solo habla de ella.
    const steady = visibleScenes.some(({ pace }) => pace.steady);
    for (const { pace } of visibleScenes) {
      if (pace.steady === steady) pace.note(passed);
    }
    if (this.renderer.saving) return;
    if (!visibleScenes.some(({ pace }) => pace.short)) return;
    this.renderer.saving = true;
    this.measure();
  }

  /**
   * De abajo hacia arriba, hasta la primera que cubre toda la pantalla. En un
   * cambio de página hay dos, y ninguna cuenta para tapar a la otra.
   */
  private visibleScenes() {
    const tall = innerHeight;
    const list: SceneView[] = [];
    const covered = new Set<Element | null>();
    for (const scene of this.scenes.toReversed()) {
      const currentPage = scene.section.closest(OUTGOING);
      if (covered.has(currentPage)) continue;
      const { top, bottom, height } = scene.section.getBoundingClientRect();
      if (!height || bottom <= 0 || top >= tall) continue;
      list.push(scene);
      if (top <= 0 && bottom >= tall) covered.add(currentPage);
    }
    return list;
  }

  private tap({ target, clientX, clientY }: PointerEvent) {
    if (!(target instanceof Element) || target.closest('a, button')) return;
    const scene = this.visibleScenes().find((e) => e.section.contains(target));
    if (!this.still.matches) scene?.tap(clientX, clientY);
  }
}

let engine: Engine | null | undefined;

/** Los estilos ponen en su lugar una imagen de cada escena. */
function markNo3D() {
  const mark = ({ dataset }: HTMLElement) => void (dataset.no3d = '');
  mark(document.documentElement);
  // Al navegar, la página nueva trae sus propios atributos.
  document.addEventListener('astro:before-swap', ({ newDocument }) =>
    mark(newDocument.documentElement),
  );
}

/**
 * El motor del sitio, uno solo. Devuelve `null` si el navegador no tiene
 * WebGL: la página debe entenderse igual sin las escenas.
 */
export function getEngine() {
  if (engine === undefined) {
    try {
      engine = new Engine();
    } catch (error) {
      console.warn('Sin WebGL, las escenas no se dibujan.', error);
      engine = null;
      markNo3D();
    }
  }
  return engine;
}
