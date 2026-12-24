import {
  DoubleSide,
  GLSL3,
  Matrix4,
  ShaderMaterial,
  Texture,
  Vector3,
  Vector4,
  type IUniform,
} from 'three';
import { cabecera } from '../sombreadores/cabecera';
import { cielo } from '../sombreadores/cielo';
import { glaciar } from '../sombreadores/glaciar';
import { mar } from '../sombreadores/mar';
import { profundidad } from '../sombreadores/profundidad';
import { sala } from '../sombreadores/sala';
import { solido } from '../sombreadores/solido';
import { tierra } from '../sombreadores/tierra';
import { MATERIALES, type NombreMaterial } from './paletas';

/** Alto de cada escalón de hielo. */
export const ESCALON = 0.42;

const cuerpos = {
  cielo,
  glaciar,
  mar,
  profundidad,
  sala,
  solido,
  tierra,
};
type Tipo = keyof typeof cuerpos;

/** Cuántas ondas caben a la vez en el agua. Lo fija el sombreador. */
export const MAX_ONDAS = 8;

/** Un punto fuera de todo paisaje: apaga una lámpara. */
export const LEJOS = 999;

/**
 * Datos que comparten todos los materiales. El renderizador los cambia antes
 * de dibujar cada mundo; las escenas nunca los tocan.
 */
export const uniformes = {
  tiempo: { value: 0 },
  luz: { value: new Vector3(-0.6, 0.62, 0.5).normalize() },
  noche: { value: 0 },
  lisura: { value: 0 },
  balanceo: { value: 0 },
  sol: { value: new Vector3() },
  /** x, z, giro y presencia: 1 con faro, -1 ventisca sin faro, 0 nada. */
  faro: { value: new Vector4() },
  lamparas: { value: [0, 1, 2, 3].map(() => new Vector3(LEJOS, 0, LEJOS)) },
  ondas: {
    value: Array.from({ length: MAX_ONDAS }, () => new Vector3(0, 0, -99)),
  },
  alturas: { value: null as Texture | null },
  rejilla: { value: new Vector4() },
  celda: { value: 0.5 },
  sombras: { value: null as Texture | null },
  vistaLuz: { value: new Matrix4() },
  moldeNubes: { value: null as Texture | null },
} satisfies Record<string, IUniform>;

const indices = MATERIALES.map(
  (nombre, i) => `#define ${nombre.toUpperCase()} ${i}.`,
).join('\n');

const vertices = /* glsl */ `
out vec3 lugar;
void main() {
  vec4 p = modelMatrix * vec4(position, 1.);
  lugar = p.xyz;
  gl_Position = projectionMatrix * viewMatrix * p;
  gl_PointSize = 1.;
}`;

const hechos = new Map<string, ShaderMaterial>();

/** Cada combinación se crea una vez y la usan todos los mundos. */
export function crearMaterial(tipo: Tipo, material = 0, tono = -1) {
  const clave = `${tipo} ${material} ${tono}`;
  let hecho = hechos.get(clave);
  if (!hecho) {
    hecho = new ShaderMaterial({
      glslVersion: GLSL3,
      side: DoubleSide,
      uniforms: {
        ...uniformes,
        material: { value: material },
        tono: { value: tono },
      },
      vertexShader: vertices,
      fragmentShader: `${indices}\n#define ESCALON ${ESCALON}\n${cabecera}\nvoid main() {${cuerpos[tipo]}}`,
    });
    hechos.set(clave, hecho);
  }
  return hecho;
}

/** Uno de cada tipo: los demás solo cambian datos, no el sombreador. */
export const crearMuestras = () =>
  (Object.keys(cuerpos) as Tipo[]).map((tipo) => crearMaterial(tipo));

/** Solo al apagar el motor: los mundos comparten los materiales. */
export function liberarMateriales() {
  for (const material of hechos.values()) material.dispose();
  hechos.clear();
}

/** Material que recibe luz y sombra. */
export const con = (nombre: NombreMaterial) =>
  crearMaterial('solido', MATERIALES.indexOf(nombre));

/** Un solo tono, de 0 (oscuro) a 4 (claro), sin sombra ni contorno. */
export const liso = (nombre: NombreMaterial, tono: number) =>
  crearMaterial('solido', MATERIALES.indexOf(nombre), tono);
