import {
  ExtrudeGeometry,
  Group,
  PlaneGeometry,
  Shape,
  Vector2,
  type Mesh,
  type ShaderMaterial,
} from 'three';
import type { Taller } from '../../motor/elementos/taller';
import { caja, cilindro, malla, sinSombra } from '../../motor/nucleo/formas';
import { con, crearMaterial, liso } from '../../motor/nucleo/materiales';
import {
  acercar,
  mezclar,
  ruido,
  suavizar,
} from '../../motor/nucleo/matematicas';
import type { Recorrido } from '../recorrido';

/** Paredes izquierda y derecha de cada sala, de arriba hacia abajo. */
export const SALAS = [
  [-6.3, 6],
  [-5.7, 5.6],
  [-5.1, 4.8],
  [-4.1, 3.9],
] as const;
const ALTO_SALA = 2.94;

/** Altura del piso de cada sala; la 0 es la primera bajo el agua. */
export const pisoDeSala = (sala: number) => -0.42 - (sala + 1) * 3.36;
/** Altura donde se trabaja en la punta. */
export const PISO_PUNTA = 1.68;

interface Losa {
  y: number;
  izq: number;
  der: number;
  /** Cara de adelante. */
  z: number;
  material: ShaderMaterial;
  /** Cambia la irregularidad del borde. */
  forma: number;
  /** Hueco de la sala, si lleva. */
  hueco?: readonly [number, number];
}

/** Una capa de hielo, plana al frente y redondeada atrás. */
function crearLosa({ y, izq, der, z, material, forma, hueco }: Losa) {
  const irregular = (a: number, b: number) =>
    (ruido(a * 1.7 + forma * 0.35, b + 3) - 0.5) * 1.1;
  const puntos: [number, number][] = [[izq + irregular(forma, 1), z]];
  if (hueco) {
    const [a, b] = hueco;
    puntos.push([a, z], [a, -3.2], [b, -3.2], [b, z]);
  }
  puntos.push([der + irregular(forma, 2), z]);
  for (let i = 0; i <= 6; i++) {
    puntos.push([
      mezclar(der + 0.3, izq - 0.3, i / 6) + irregular(forma + i * 3, 4),
      -3.9 -
        Math.sin((i / 6) * Math.PI) * 1.1 +
        irregular(forma + i * 5, 6) * 0.3,
    ]);
  }
  const contorno = new Shape(puntos.map(([px, pz]) => new Vector2(px, -pz)));
  const bloque = new ExtrudeGeometry(contorno, {
    depth: 0.42,
    bevelEnabled: false,
  });
  bloque.rotateX(-Math.PI / 2);
  return malla(bloque, material, [0, y, 0]);
}

/** El hielo del iceberg: la punta, las cuatro salas y la base. */
export function ponerHielo({ raiz, animar }: Taller, recorrido: Recorrido) {
  const nieve = con('nieve');
  const hielo = con('hielo');
  const losa = (
    y: number,
    izq: number,
    der: number,
    z: number,
    material: ShaderMaterial,
    forma: number,
    hueco?: Losa['hueco'],
  ) => raiz.add(crearLosa({ y, izq, der, z, material, forma, hueco }));

  for (let k = 0; k < 4; k++) {
    losa(k * 0.42, -6.9 + k * 0.35, 6.6 - k * 0.3, 0.3 - k * 0.08, nieve, k);
  }
  for (let k = 4; k < 17; k++) {
    const q = (k - 4) / 13;
    const izq = mezclar(-6, -3.5, Math.pow(q, 0.8));
    const der = mezclar(0.3, -2.3, Math.pow(q, 0.7));
    losa(k * 0.42, izq, der, mezclar(-0.5, -2.2, q), nieve, k);
  }
  // Espuma en la línea del agua.
  raiz.add(
    sinSombra(malla(caja(15.6, 0.1, 0.5), liso('mar', 4), [-0.1, 0.02, 0.35])),
  );

  const luces: Mesh[] = SALAS.map(([a, b], i) => {
    const k = i + 1;
    const piso = pisoDeSala(i);
    const izq = a - 1.35;
    const der = b + 1.35;
    for (let j = 0; j < 7; j++) {
      losa(piso + j * 0.42, izq, der, 0.2, hielo, k * 9 + j, [a, b]);
    }
    losa(piso - 0.42, izq, der, 0.2, hielo, k * 9 + 8);
    // El fondo va dos veces: apagado y, encima, encendido.
    const fondo = (encendido: 0 | 1, z: number) => {
      const plano = new PlaneGeometry(b - a, ALTO_SALA);
      const m = malla(plano, crearMaterial('sala', k, encendido), [
        (a + b) / 2,
        piso + ALTO_SALA / 2,
        z,
      ]);
      raiz.add(sinSombra(m));
      return m;
    };
    fondo(0, -3.14);
    const luz = fondo(1, -3.1);
    luz.scale.x = 0.001;
    return luz;
  });

  losa(-0.42, -7.7, 7.4, 0.2, hielo, 3);
  for (let i = 1; i < 5; i++) {
    const q = i / 5;
    const y = pisoDeSala(3) - 0.42 - i * 0.42;
    const der = mezclar(4.6, 1, q);
    losa(y, mezclar(-4.9, -1.4, q), der, 0.2 - q * 0.6, hielo, 60 + i);
  }

  // Al llegar a una sala, su luz se abre desde el centro.
  animar((_t, dt) => {
    luces.forEach((luz, i) => {
      const meta = Math.abs(recorrido.paso - (i + 2)) < 0.5 ? 1 : 0.001;
      const q = dt ? acercar(dt, 7) : 1;
      luz.scale.x = mezclar(luz.scale.x, meta, q);
      luz.visible = luz.scale.x > 0.01;
    });
  });
}

/** Dos lámparas colgadas del techo de una sala. */
export function ponerLamparas(
  { poner }: Taller,
  [a, b]: readonly [number, number],
) {
  for (const u of [0.27, 0.73]) {
    const x = mezclar(a, b, u);
    poner(caja(0.05, 0.34, 0.05), con('negro'), x, 2.62, -1.9);
    poner(cilindro(0.12, 0.22, 0.34, 10), con('negro'), x, 2.38, -1.9);
    poner(caja(0.3, 0.07, 0.2), liso('calido', 4), x, 2.25, -1.85);
  }
}

/** El ducto de la izquierda y el paquete que baja con el scroll. */
export function ponerDucto({ raiz, animar }: Taller, recorrido: Recorrido) {
  const negro = con('negro');
  raiz.add(malla(caja(0.2, 14.3, 0.2), negro, [-8.5, -7.5, 0.1]));
  SALAS.forEach(([a], i) => {
    const x = (a - 8.5) / 2;
    const y = pisoDeSala(i) + 1.3;
    raiz.add(malla(caja(a + 8.5, 0.2, 0.2), negro, [x, y, 0.1]));
  });
  raiz.add(malla(caja(1, 0.2, 0.2), negro, [-8.1, -0.4, 0.1]));

  const paquete = new Group();
  raiz.add(paquete);
  const partes = [0, 1, 2, 3].map((i) => {
    const lado = 0.5 - i * 0.1;
    const color = i ? liso('naranja', 3 - Math.min(i, 2)) : liso('calido', 4);
    const parte = sinSombra(malla(caja(lado, lado, lado), color));
    paquete.add(parte);
    return parte;
  });
  // Alturas de los últimos cuadros: la estela sigue al paquete.
  const estela: number[] = [];
  animar(() => {
    const q = Math.min(4, Math.max(0, recorrido.paso - 1));
    const tramo = Math.min(3, Math.floor(q));
    const desde = tramo ? pisoDeSala(tramo - 1) + 1.3 : -0.4;
    const hasta = pisoDeSala(tramo) + 1.3;
    estela.unshift(mezclar(desde, hasta, suavizar(0.1, 0.9, q - tramo)));
    estela.length = Math.min(estela.length, 16);
    partes.forEach((parte, i) => {
      const y = estela[Math.min(i * 4, estela.length - 1)];
      parte.position.set(-8.5, y, 0.36 - i * 0.02);
    });
  });
}
