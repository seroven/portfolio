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
import { acabado } from '../sombreadores/acabado';
import { CAPA_SIN_SOMBRA, malla, sinSombra } from './formas';
import {
  crearMaterial,
  crearMuestras,
  ESCALON,
  LEJOS,
  liberarMateriales,
  liso,
  uniformes,
} from './materiales';
import { crearAzar } from './matematicas';
import type { Mundo } from './mundo';
import { PALETAS } from './paletas';
import { CELDA } from './terreno';
import { crearCapas, type Vista } from './vista';

const INCLINACION = 0.61;
const PROFUNDIDAD = 150;
const COPOS = 150;

/** Nieve suelta alrededor de la cámara, igual para todos los mundos. */
class Nevada {
  readonly puntos: Points;
  private readonly lugares = new Float32Array(COPOS * 3);
  private readonly atributo: BufferAttribute;

  constructor() {
    const azar = crearAzar(7);
    for (let i = 0; i < COPOS; i++) {
      this.lugares[i * 3] = (azar() - 0.5) * 52;
      this.lugares[i * 3 + 1] = azar() * 10;
      this.lugares[i * 3 + 2] = (azar() - 0.5) * 60;
    }
    const forma = new BufferGeometry();
    this.atributo = new BufferAttribute(this.lugares, 3);
    forma.setAttribute('position', this.atributo);
    this.puntos = sinSombra(new Points(forma, liso('blanco', 3)));
    this.puntos.frustumCulled = false;
  }

  actualizar(dt: number) {
    const { lugares } = this;
    for (let i = 0; i < COPOS; i++) {
      lugares[i * 3] += dt * (1.6 + (i % 4) * 0.35);
      lugares[i * 3 + 1] -= dt * (0.6 + (i % 3) * 0.2);
      if (lugares[i * 3 + 1] < 0) lugares[i * 3 + 1] = 10;
      if (lugares[i * 3] > 26) lugares[i * 3] = -26;
    }
    this.atributo.needsUpdate = true;
  }
}

/** Qué se vio en el último dibujo: sirve para saber dónde cae un toque. */
export interface Mirada {
  escala: number;
  x: number;
  y: number;
  z: number;
  inclinacion: number;
}

/**
 * Dibuja un mundo en baja resolución y copia el resultado al lienzo de su
 * vista. Hay uno solo para todo el sitio, con su contexto WebGL fuera del
 * documento.
 */
export class Renderizador {
  readonly nevada = new Nevada();
  /** Los sombreadores ya están compilados: dibujar no congela la página. */
  listo = false;
  /** Ya se cargó el molde de nubes, o se sabe que no va a llegar. */
  nubesListas = false;
  /** Las sombras se dibujan un cuadro sí y uno no. */
  ahorro = false;
  private conSombras = true;
  private readonly gl: WebGLRenderer;
  private readonly escena = new Scene();
  private readonly mar: Mesh;
  private readonly profundidad: Mesh;
  private readonly cielo: Mesh;

  private readonly camara = new OrthographicCamera(
    -1,
    1,
    1,
    -1,
    0.1,
    PROFUNDIDAD,
  );
  private readonly atras = new Vector3();

  private readonly camaraLuz = new OrthographicCamera(-30, 30, 26, -26, 1, 130);
  private readonly sombras: WebGLRenderTarget;
  private readonly materialSombra = new MeshDepthMaterial({ side: DoubleSide });

  private readonly escenaAcabado = new Scene();
  private readonly camaraAcabado = new Camera();
  private readonly datosAcabado = {
    colores: { value: null as Texture | null },
    normales: { value: null as Texture | null },
    profundidades: { value: null as Texture | null },
    paleta: { value: PALETAS.dia },
    /** Avance de la entrada, tiempo, proporción y alto del lienzo. */
    entrada: { value: new Vector4(1, 0, 1, 1) },
  };

  private ancho = 0;
  private alto = 0;
  private actual: Mundo | null = null;

  constructor() {
    this.gl = new WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    });
    this.gl.setPixelRatio(1);

    const acostado = [-Math.PI / 2, 0, 0] as const;
    const plano = (alto: number) => new PlaneGeometry(420, alto);
    this.mar = malla(plano(260), crearMaterial('mar'), [0, 0, 0], acostado);
    this.profundidad = malla(
      plano(60),
      crearMaterial('profundidad'),
      [0, -30, -5.4],
    );
    this.cielo = malla(plano(130), crearMaterial('cielo'), [0, 65, -16]);
    this.escena.add(
      sinSombra(this.mar),
      sinSombra(this.profundidad),
      sinSombra(this.cielo),
      this.nevada.puntos,
    );

    this.camara.layers.enable(CAPA_SIN_SOMBRA);
    const lado = innerWidth > 800 ? 2048 : 1024;
    this.sombras = new WebGLRenderTarget(lado, lado, {
      depthTexture: new DepthTexture(lado, lado, UnsignedIntType),
      minFilter: NearestFilter,
      magFilter: NearestFilter,
    });
    uniformes.sombras.value = this.sombras.depthTexture;

    this.escenaAcabado.add(
      new Mesh(
        new PlaneGeometry(2, 2),
        new ShaderMaterial({
          glslVersion: GLSL3,
          depthTest: false,
          uniforms: this.datosAcabado,
          vertexShader: /* glsl */ `void main() { gl_Position = vec4(position.xy, 0., 1.); }`,
          fragmentShader: `#define LEJOS ${PROFUNDIDAD}.\n${acabado}`,
        }),
      ),
    );
  }

  /**
   * Prepara los sombreadores sin bloquear la página. En Windows tardan
   * segundos la primera vez, y dibujar sin esperarlos la congelaría.
   */
  async preparar() {
    const { gl, camara } = this;
    const forma = new PlaneGeometry();
    const muestras = new Scene();
    for (const material of crearMuestras()) {
      muestras.add(new Mesh(forma, material));
    }
    muestras.add(new Points(forma, liso('blanco', 3)));
    muestras.children.forEach((muestra) => (muestra.frustumCulled = false));
    const sombra = new Scene();
    sombra.add(new Mesh(forma, this.materialSombra));
    sombra.children[0].frustumCulled = false;
    const capas = crearCapas(1, 1);

    // El destino cuenta: con otro, habría que compilar de nuevo al dibujar.
    const pasos = [
      [this.sombras, sombra, this.camaraLuz],
      [capas, muestras, camara],
      [null, this.escenaAcabado, this.camaraAcabado],
    ] as const;
    try {
      const enCurso = pasos.map(([destino, escena, camaraPaso]) => {
        gl.setRenderTarget(destino);
        return gl.compileAsync(escena, camaraPaso);
      });
      await Promise.all(enCurso);
      await this.esperarTarjeta();
      // Three.js consulta cada programa la primera vez que lo usa, y una parte
      // de la compilación espera al primer dibujo. Van separados: consultar con
      // un dibujo pendiente detiene la página.
      for (const cuantos of [0, Infinity]) {
        forma.setDrawRange(0, cuantos);
        for (const [destino, escena, camaraPaso] of pasos) {
          gl.setRenderTarget(destino);
          gl.render(escena, camaraPaso);
        }
        await this.esperarTarjeta();
      }
    } finally {
      gl.setRenderTarget(null);
      forma.dispose();
      capas.depthTexture?.dispose();
      capas.dispose();
      this.listo = true;
    }
  }

  /** Espera a que la tarjeta termine lo pedido, sin detener la página. */
  private async esperarTarjeta() {
    const gl = this.gl.getContext() as WebGL2RenderingContext;
    const senal = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!senal) return;
    do {
      // WebKit descarta un envío vacío, y con la página quieta el aviso tardaría
      // unos 8 segundos. Borrar un lienzo que aún no se usa le da algo que enviar.
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.flush();
      await new Promise((seguir) => setTimeout(seguir, 16));
    } while (
      !gl.isContextLost() &&
      gl.getSyncParameter(senal, gl.SYNC_STATUS) !== gl.SIGNALED
    );
    gl.deleteSync(senal);
  }

  /** Carga el molde de las nubes. Si falla, la portada sigue sin ellas. */
  async cargarNubes() {
    const url = new URL('./nubes.webp', import.meta.url).href;
    try {
      uniformes.moldeNubes.value = await new TextureLoader().loadAsync(url);
    } catch {
      console.warn('No se pudo cargar el molde de nubes.');
    }
    this.nubesListas = true;
  }

  dibujar(vista: Vista, mundo: Mundo): Mirada {
    const { ancho, alto } = vista;
    const { def } = mundo;
    this.asegurarTamano(ancho, alto);
    const cambia = this.actual !== mundo;
    if (cambia) {
      this.actual?.grupo.removeFromParent();
      this.escena.add(mundo.grupo);
      this.actual = mundo;
    }

    const mirada = this.encuadrar(vista, mundo);
    this.pasarDatos(mundo);
    this.colocarCamaras(vista, mundo, mirada);

    const { gl, escena, datosAcabado } = this;
    this.conSombras = !this.ahorro || cambia || !this.conSombras;
    if (this.conSombras) {
      escena.overrideMaterial = this.materialSombra;
      gl.setRenderTarget(this.sombras);
      gl.render(escena, this.camaraLuz);
      escena.overrideMaterial = null;
    }

    const capas = vista.obtenerCapas();
    gl.setRenderTarget(capas);
    gl.render(escena, this.camara);

    datosAcabado.colores.value = capas.textures[0];
    datosAcabado.normales.value = capas.textures[1];
    datosAcabado.profundidades.value = capas.depthTexture;
    datosAcabado.paleta.value = PALETAS[def.paleta];
    datosAcabado.entrada.value.set(
      def.tipo === 'horizonte' ? mundo.entrada : 1,
      mundo.tiempo,
      ancho / alto,
      alto,
    );
    gl.setRenderTarget(null);
    gl.setViewport(0, 0, ancho, alto);
    gl.render(this.escenaAcabado, this.camaraAcabado);
    vista.contexto.drawImage(
      gl.domElement,
      0,
      this.alto - alto,
      ancho,
      alto,
      0,
      0,
      ancho,
      alto,
    );
    return mirada;
  }

  /** Olvida un mundo antes de destruirlo. */
  soltar(mundo: Mundo) {
    if (this.actual === mundo) this.actual = null;
  }

  /** Memoria en uso, para comprobar que nada se acumula. */
  medir() {
    const { geometries, textures } = this.gl.info.memory;
    return { geometrias: geometries, texturas: textures };
  }

  destruir() {
    this.sombras.depthTexture?.dispose();
    this.sombras.dispose();
    this.materialSombra.dispose();
    uniformes.moldeNubes.value?.dispose();
    uniformes.moldeNubes.value = null;
    liberarMateriales();
    for (const raiz of [this.escena, this.escenaAcabado]) {
      raiz.traverse((objeto) => (objeto as Partial<Mesh>).geometry?.dispose());
    }
    this.gl.dispose();
  }

  private asegurarTamano(ancho: number, alto: number) {
    if (ancho <= this.ancho && alto <= this.alto) return;
    this.ancho = Math.max(this.ancho, ancho);
    this.alto = Math.max(this.alto, alto);
    this.gl.setSize(this.ancho, this.alto, false);
  }

  private encuadrar(vista: Vista, mundo: Mundo): Mirada {
    const { inclinacion = INCLINACION, camaraMovil } = mundo.def;
    const { escala, x, y = 0, z = 0 } = mundo.def.encuadrar(vista, mundo);
    if (!camaraMovil) return { escala, x, y, z, inclinacion };

    // La cámara salta de píxel en píxel y el lienzo se corre lo que falta.
    const cos = Math.cos(inclinacion);
    const sen = Math.sin(inclinacion);
    const v = y * cos - z * sen;
    const xFija = Math.round(x * escala) / escala;
    const vFija = Math.round(v * escala) / escala;
    vista.lienzo.style.transform = `translate(${(-(x - xFija) * escala - 1) * vista.pixel}px, ${((v - vFija) * escala - 1) * vista.pixel}px)`;
    const desdeArriba = (mundo.def.tipo ?? 'suelo') === 'suelo';
    return {
      escala,
      x: xFija,
      y: desdeArriba ? 0 : vFija / cos,
      z: desdeArriba ? -vFija / sen : 0,
      inclinacion,
    };
  }

  private pasarDatos(mundo: Mundo) {
    const { def, tiempo, terreno, lamparas } = mundo;
    const u = uniformes;
    u.tiempo.value = tiempo;
    u.alturas.value = terreno.textura;
    u.rejilla.value.set(def.x0, def.z0, def.nx, def.nz);
    u.celda.value = CELDA;
    u.lisura.value = def.lisura;
    u.noche.value = def.paleta === 'noche' ? 1 : 0;
    u.sol.value.copy(mundo.sol);
    u.balanceo.value = mundo.balanceo;
    u.ondas.value = mundo.ondas;
    if (def.faro) u.faro.value.set(...def.faro, tiempo * 0.42, 1);
    else u.faro.value.set(0, 0, 0, def.paleta === 'ventisca' ? -1 : 0);
    u.lamparas.value.forEach((lampara, i) => {
      const [x, z] = lamparas[i] ?? [LEJOS, LEJOS];
      lampara.set(x, 3 * ESCALON, z);
    });
  }

  private colocarCamaras(vista: Vista, { def }: Mundo, mirada: Mirada) {
    const { escala, x, y, z, inclinacion } = mirada;
    const { camara, camaraLuz } = this;
    const tipo = def.tipo ?? 'suelo';

    this.atras.set(0, Math.sin(inclinacion), Math.cos(inclinacion));
    camara.rotation.x = -inclinacion;
    camara.left = -vista.ancho / 2 / escala;
    camara.right = vista.ancho / 2 / escala;
    camara.top = vista.alto / 2 / escala;
    camara.bottom = -vista.alto / 2 / escala;
    camara.updateProjectionMatrix();
    camara.position.set(x, y, z).addScaledVector(this.atras, 75);

    const horizonte = tipo === 'horizonte';
    this.profundidad.visible = this.cielo.visible = horizonte;
    this.mar.visible = tipo !== 'corte';
    this.mar.position.set(x, 0, horizonte ? -5.4 - 130 : z);
    this.nevada.puntos.position.set(x, 0, z);

    const lx = horizonte ? -2 : x;
    const ly = horizonte ? -5 : tipo === 'corte' ? y : 0;
    camaraLuz.position.set(lx, ly, z).addScaledVector(uniformes.luz.value, 65);
    camaraLuz.lookAt(lx, ly, z);
    camaraLuz.updateMatrixWorld();
    uniformes.vistaLuz.value.multiplyMatrices(
      camaraLuz.projectionMatrix,
      camaraLuz.matrixWorldInverse,
    );
  }
}
