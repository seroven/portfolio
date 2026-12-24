import {
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  AmbientLight,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';

const AMBIENTES = {
  noche: { mar: '#17335a', hielo: '#5a8fb0' },
  dia: { mar: '#1b4059', hielo: '#e9f1ec' },
  hielo: { mar: '#8fbfce', hielo: '#fffdf4' },
  atardecer: { mar: '#663038', hielo: '#f0bd92' },
};

export type Ambiente = keyof typeof AMBIENTES;

const PIXEL = 4;

/**
 * Un solo renderizador para todo el sitio, fuera del documento. Cada página
 * trae sus lienzos 2D y el motor copia la imagen en ellos. Así, cambiar de
 * página nunca toca el contexto WebGL.
 */
function crearMotor() {
  const renderer = new WebGLRenderer({ antialias: false });
  const escena = new Scene();
  const fondo = new Color();
  escena.background = fondo;
  const camara = new PerspectiveCamera(40, 1, 0.1, 100);
  camara.position.set(0, 5, 14);
  camara.lookAt(0, 0.5, 0);

  const sol = new DirectionalLight('#ffffff', 2.4);
  sol.position.set(-4, 6, 5);
  escena.add(sol, new AmbientLight('#ffffff', 0.9));

  const material = new MeshLambertMaterial();
  const geometria = new BoxGeometry(1, 1, 1);
  const isla = new Group();
  for (let i = 0; i < 5; i++) {
    const capa = new Mesh(geometria, material);
    capa.scale.set(7 - i * 1.3, 0.6, 5 - i * 0.9);
    capa.position.y = i * 0.6 - 0.8;
    capa.rotation.y = i * 0.35;
    isla.add(capa);
  }
  escena.add(isla);

  let lienzos: HTMLCanvasElement[] = [];
  let cuadros = 0;

  const pintar = () => {
    const t = performance.now() / 1000;
    isla.rotation.y = t * 0.4;
    isla.position.y = Math.sin(t) * 0.2;

    for (const lienzo of lienzos) {
      const ancho = Math.ceil(lienzo.clientWidth / PIXEL);
      const alto = Math.ceil(lienzo.clientHeight / PIXEL);
      if (!ancho || !alto) continue;
      if (lienzo.width !== ancho || lienzo.height !== alto) {
        lienzo.width = ancho;
        lienzo.height = alto;
      }
      const { mar, hielo } =
        AMBIENTES[(lienzo.dataset.ambiente ?? 'noche') as Ambiente];
      fondo.set(mar);
      material.color.set(hielo);
      camara.aspect = ancho / alto;
      camara.updateProjectionMatrix();
      renderer.setSize(ancho, alto, false);
      renderer.render(escena, camara);
      lienzo.getContext('2d')?.drawImage(renderer.domElement, 0, 0);
    }
    cuadros++;
  };

  const buscarLienzos = () => {
    lienzos = [
      ...document.querySelectorAll<HTMLCanvasElement>('[data-escena]'),
    ];
  };

  const ciclo = () => {
    pintar();
    requestAnimationFrame(ciclo);
  };

  return {
    /** Dibuja en los lienzos de la página recién puesta, sin esperar un cuadro. */
    conectar() {
      buscarLienzos();
      pintar();
    },
    iniciar() {
      buscarLienzos();
      ciclo();
    },
    medir: () => ({
      cuadros,
      geometrias: renderer.info.memory.geometries,
      texturas: renderer.info.memory.textures,
    }),
  };
}

declare global {
  interface Window {
    lab?: ReturnType<typeof crearMotor>;
  }
}

export function iniciarEscena() {
  if (window.lab) return;
  const motor = (window.lab = crearMotor());
  motor.iniciar();
  // Se dibuja antes de que el navegador tome la imagen de la página nueva.
  document.addEventListener('astro:after-swap', () => motor.conectar());
}
