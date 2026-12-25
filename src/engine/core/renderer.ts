import {
  BufferAttribute,
  BufferGeometry,
  Camera,
  DepthTexture,
  DoubleSide,
  GLSL3,
  Mesh,
  MeshDepthMaterial,
  NearestFilter,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  TextureLoader,
  UnsignedIntType,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
  type Texture,
} from 'three';
import { finish } from '../shaders/finish';
import { SHADOWLESS_LAYER, mesh, withoutShadow } from './shapes';
import {
  createMaterial,
  createSamples,
  STEP,
  FAR,
  releaseMaterials,
  flat,
  uniformSet,
} from './materials';
import { createRandom } from './math';
import type { World } from './world';
import { PALETTES } from './palettes';
import { CELL } from './terrain';
import { createLayers, type View } from './view';

const TILT = 0.61;
const DEPTH = 150;
const FLAKES = 150;

/** Nieve suelta alrededor de la cámara, igual para todos los mundos. */
class Snowfall {
  readonly points: Points;
  private readonly places = new Float32Array(FLAKES * 3);
  private readonly attribute: BufferAttribute;

  constructor() {
    const random = createRandom(7);
    for (let i = 0; i < FLAKES; i++) {
      this.places[i * 3] = (random() - 0.5) * 52;
      this.places[i * 3 + 1] = random() * 10;
      this.places[i * 3 + 2] = (random() - 0.5) * 60;
    }
    const shape = new BufferGeometry();
    this.attribute = new BufferAttribute(this.places, 3);
    shape.setAttribute('position', this.attribute);
    this.points = withoutShadow(new Points(shape, flat('white', 3)));
    this.points.frustumCulled = false;
  }

  update(dt: number) {
    const { places } = this;
    for (let i = 0; i < FLAKES; i++) {
      places[i * 3] += dt * (1.6 + (i % 4) * 0.35);
      places[i * 3 + 1] -= dt * (0.6 + (i % 3) * 0.2);
      if (places[i * 3 + 1] < 0) places[i * 3 + 1] = 10;
      if (places[i * 3] > 26) places[i * 3] = -26;
    }
    this.attribute.needsUpdate = true;
  }
}

/** Qué se vio en el último dibujo: sirve para saber dónde cae un toque. */
export interface Gaze {
  scale: number;
  x: number;
  y: number;
  z: number;
  tilt: number;
}

/**
 * Dibuja un mundo en baja resolución y copia el resultado al lienzo de su
 * vista. Hay uno solo para todo el sitio, con su contexto WebGL fuera del
 * documento.
 */
export class Renderer {
  readonly snowfall = new Snowfall();
  /** Los sombreadores ya están compilados: dibujar no congela la página. */
  ready = false;
  /** Ya se cargó el molde de nubes, o se sabe que no va a llegar. */
  cloudsReady = false;
  /** Las sombras se dibujan un cuadro sí y uno no. */
  saving = false;
  private withShadows = true;
  private readonly gl: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly sea: Mesh;
  private readonly depth: Mesh;
  private readonly sky: Mesh;

  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, DEPTH);
  private readonly behind = new Vector3();

  private readonly lightCamera = new OrthographicCamera(
    -30,
    30,
    26,
    -26,
    1,
    130,
  );
  private readonly shadows: WebGLRenderTarget;
  private readonly shadowMaterial = new MeshDepthMaterial({ side: DoubleSide });

  private readonly finishScene = new Scene();
  private readonly finishCamera = new Camera();
  private readonly finishData = {
    colors: { value: null as Texture | null },
    normals: { value: null as Texture | null },
    depths: { value: null as Texture | null },
    palette: { value: PALETTES.day },
    /** Avance de la entrada, tiempo, proporción y alto del lienzo. */
    entrance: { value: new Vector4(1, 0, 1, 1) },
  };

  private width = 0;
  private height = 0;
  private current: World | null = null;

  constructor() {
    this.gl = new WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    });
    this.gl.setPixelRatio(1);

    const lyingDown = [-Math.PI / 2, 0, 0] as const;
    const plane = (height: number) => new PlaneGeometry(420, height);
    this.sea = mesh(plane(260), createMaterial('sea'), [0, 0, 0], lyingDown);
    this.depth = mesh(plane(60), createMaterial('depth'), [0, -30, -5.4]);
    this.sky = mesh(plane(130), createMaterial('sky'), [0, 65, -16]);
    this.scene.add(
      withoutShadow(this.sea),
      withoutShadow(this.depth),
      withoutShadow(this.sky),
      this.snowfall.points,
    );

    this.camera.layers.enable(SHADOWLESS_LAYER);
    const side = innerWidth > 800 ? 2048 : 1024;
    this.shadows = new WebGLRenderTarget(side, side, {
      depthTexture: new DepthTexture(side, side, UnsignedIntType),
      minFilter: NearestFilter,
      magFilter: NearestFilter,
    });
    uniformSet.shadows.value = this.shadows.depthTexture;

    this.finishScene.add(
      new Mesh(
        new PlaneGeometry(2, 2),
        new ShaderMaterial({
          glslVersion: GLSL3,
          depthTest: false,
          uniforms: this.finishData,
          vertexShader: /* glsl */ `void main() { gl_Position = vec4(position.xy, 0., 1.); }`,
          fragmentShader: `#define FAR ${DEPTH}.\n${finish}`,
        }),
      ),
    );
  }

  /**
   * Prepara los sombreadores sin bloquear la página. En Windows tardan
   * segundos la primera vez, y dibujar sin esperarlos la congelaría.
   */
  async prepare() {
    const { gl, camera } = this;
    const shape = new PlaneGeometry();
    const samples = new Scene();
    for (const material of createSamples()) {
      samples.add(new Mesh(shape, material));
    }
    samples.add(new Points(shape, flat('white', 3)));
    samples.children.forEach((sample) => (sample.frustumCulled = false));
    const shadow = new Scene();
    shadow.add(new Mesh(shape, this.shadowMaterial));
    shadow.children[0].frustumCulled = false;
    const layers = createLayers(1, 1);

    // El destino cuenta: con otro, habría que compilar de nuevo al dibujar.
    const steps = [
      [this.shadows, shadow, this.lightCamera],
      [layers, samples, camera],
      [null, this.finishScene, this.finishCamera],
    ] as const;
    try {
      const inProgress = steps.map(([target, scene, passCamera]) => {
        gl.setRenderTarget(target);
        return gl.compileAsync(scene, passCamera);
      });
      await Promise.all(inProgress);
      await this.waitGpu();
      // Three.js consulta cada programa la primera vez que lo usa, y una parte
      // de la compilación espera al primer dibujo. Van separados: consultar con
      // un dibujo pendiente detiene la página.
      for (const count of [0, Infinity]) {
        shape.setDrawRange(0, count);
        for (const [target, scene, passCamera] of steps) {
          gl.setRenderTarget(target);
          gl.render(scene, passCamera);
        }
        await this.waitGpu();
      }
    } finally {
      gl.setRenderTarget(null);
      shape.dispose();
      layers.depthTexture?.dispose();
      layers.dispose();
      this.ready = true;
    }
  }

  /** Espera a que la tarjeta termine lo pedido, sin detener la página. */
  private async waitGpu() {
    const gl = this.gl.getContext() as WebGL2RenderingContext;
    const beacon = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!beacon) return;
    do {
      // WebKit descarta un envío vacío, y con la página quieta el aviso tardaría
      // unos 8 segundos. Borrar un lienzo que aún no se usa le da algo que enviar.
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.flush();
      await new Promise((follow) => setTimeout(follow, 16));
    } while (
      !gl.isContextLost() &&
      gl.getSyncParameter(beacon, gl.SYNC_STATUS) !== gl.SIGNALED
    );
    gl.deleteSync(beacon);
  }

  /** Carga el molde de las nubes. Si falla, la portada sigue sin ellas. */
  async loadClouds() {
    const url = new URL('./clouds.webp', import.meta.url).href;
    try {
      uniformSet.cloudMold.value = await new TextureLoader().loadAsync(url);
    } catch {
      console.warn('No se pudo cargar el molde de nubes.');
    }
    this.cloudsReady = true;
  }

  draw(view: View, world: World): Gaze {
    const { width, height } = view;
    const { def } = world;
    this.ensureSize(width, height);
    const changes = this.current !== world;
    if (changes) {
      this.current?.group.removeFromParent();
      this.scene.add(world.group);
      this.current = world;
    }

    const gaze = this.frameView(view, world);
    this.passData(world);
    this.placeCameras(view, world, gaze);

    const { gl, scene, finishData } = this;
    this.withShadows = !this.saving || changes || !this.withShadows;
    if (this.withShadows) {
      scene.overrideMaterial = this.shadowMaterial;
      gl.setRenderTarget(this.shadows);
      gl.render(scene, this.lightCamera);
      scene.overrideMaterial = null;
    }

    const layers = view.getLayers();
    gl.setRenderTarget(layers);
    gl.render(scene, this.camera);

    finishData.colors.value = layers.textures[0];
    finishData.normals.value = layers.textures[1];
    finishData.depths.value = layers.depthTexture;
    finishData.palette.value = PALETTES[def.palette];
    finishData.entrance.value.set(
      def.kind === 'horizon' ? world.entrance : 1,
      world.time,
      width / height,
      height,
    );
    gl.setRenderTarget(null);
    gl.setViewport(0, 0, width, height);
    gl.render(this.finishScene, this.finishCamera);
    view.context.drawImage(
      gl.domElement,
      0,
      this.height - height,
      width,
      height,
      0,
      0,
      width,
      height,
    );
    return gaze;
  }

  /** Olvida un mundo antes de destruirlo. */
  release(world: World) {
    if (this.current === world) this.current = null;
  }

  /** Memoria en uso, para comprobar que nada se acumula. */
  measure() {
    const { geometries, textures } = this.gl.info.memory;
    return { geometryList: geometries, textures: textures };
  }

  destroy() {
    this.shadows.depthTexture?.dispose();
    this.shadows.dispose();
    this.shadowMaterial.dispose();
    uniformSet.cloudMold.value?.dispose();
    uniformSet.cloudMold.value = null;
    releaseMaterials();
    for (const root of [this.scene, this.finishScene]) {
      root.traverse((obj) => (obj as Partial<Mesh>).geometry?.dispose());
    }
    this.gl.dispose();
  }

  private ensureSize(width: number, height: number) {
    if (width <= this.width && height <= this.height) return;
    this.width = Math.max(this.width, width);
    this.height = Math.max(this.height, height);
    this.gl.setSize(this.width, this.height, false);
  }

  private frameView(view: View, world: World): Gaze {
    const { tilt = TILT, movingCamera } = world.def;
    const { scale, x, y = 0, z = 0 } = world.def.frameView(view, world);
    if (!movingCamera) return { scale, x, y, z, tilt };

    // La cámara salta de píxel en píxel y el lienzo se corre lo que falta.
    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);
    const v = y * cos - z * sin;
    const xStill = Math.round(x * scale) / scale;
    const vStill = Math.round(v * scale) / scale;
    view.canvas.style.transform = `translate(${(-(x - xStill) * scale - 1) * view.pixel}px, ${((v - vStill) * scale - 1) * view.pixel}px)`;
    const fromAbove = (world.def.kind ?? 'ground') === 'ground';
    return {
      scale,
      x: xStill,
      y: fromAbove ? 0 : vStill / cos,
      z: fromAbove ? -vStill / sin : 0,
      tilt,
    };
  }

  private passData(world: World) {
    const { def, time, terrain, lamps } = world;
    const u = uniformSet;
    u.time.value = time;
    u.elevations.value = terrain.texture;
    u.grid.value.set(def.x0, def.z0, def.nx, def.nz);
    u.cell.value = CELL;
    u.smoothness.value = def.smoothness;
    u.night.value = def.palette === 'night' ? 1 : 0;
    u.sun.value.copy(world.sun);
    u.sway.value = world.sway;
    u.ripples.value = world.ripples;
    if (def.lighthouse)
      u.lighthouse.value.set(...def.lighthouse, time * 0.42, 1);
    else u.lighthouse.value.set(0, 0, 0, def.palette === 'blizzard' ? -1 : 0);
    u.lamps.value.forEach((lamp, i) => {
      const [x, z] = lamps[i] ?? [FAR, FAR];
      lamp.set(x, 3 * STEP, z);
    });
  }

  private placeCameras(view: View, { def }: World, gaze: Gaze) {
    const { scale, x, y, z, tilt } = gaze;
    const { camera, lightCamera } = this;
    const kind = def.kind ?? 'ground';

    this.behind.set(0, Math.sin(tilt), Math.cos(tilt));
    camera.rotation.x = -tilt;
    camera.left = -view.width / 2 / scale;
    camera.right = view.width / 2 / scale;
    camera.top = view.height / 2 / scale;
    camera.bottom = -view.height / 2 / scale;
    camera.updateProjectionMatrix();
    camera.position.set(x, y, z).addScaledVector(this.behind, 75);

    const horizon = kind === 'horizon';
    this.depth.visible = this.sky.visible = horizon;
    this.sea.visible = kind !== 'cutLine';
    this.sea.position.set(x, 0, horizon ? -5.4 - 130 : z);
    this.snowfall.points.position.set(x, 0, z);

    const lx = horizon ? -2 : x;
    const ly = horizon ? -5 : kind === 'cutLine' ? y : 0;
    lightCamera.position
      .set(lx, ly, z)
      .addScaledVector(uniformSet.light.value, 65);
    lightCamera.lookAt(lx, ly, z);
    lightCamera.updateMatrixWorld();
    uniformSet.lightView.value.multiplyMatrices(
      lightCamera.projectionMatrix,
      lightCamera.matrixWorldInverse,
    );
  }
}
