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
import { header } from '../shaders/header';
import { sky } from '../shaders/sky';
import { glacier } from '../shaders/glacier';
import { sea } from '../shaders/sea';
import { depth } from '../shaders/depth';
import { room } from '../shaders/room';
import { solid } from '../shaders/solid';
import { earth } from '../shaders/earth';
import { MATERIALS, type MaterialName } from './palettes';

/** Alto de cada escalón de hielo. */
export const STEP = 0.42;

const bodies = {
  sky,
  glacier,
  sea,
  depth,
  room,
  solid,
  earth,
};
type Kind = keyof typeof bodies;

/** Cuántas ondas caben a la vez en el agua. Lo fija el sombreador. */
export const MAX_RIPPLES = 8;

/** Un punto fuera de todo paisaje: apaga una lámpara. */
export const FAR = 999;

/**
 * Datos que comparten todos los materiales. El renderizador los cambia antes
 * de dibujar cada mundo; las escenas nunca los tocan.
 */
export const uniformSet = {
  time: { value: 0 },
  light: { value: new Vector3(-0.6, 0.62, 0.5).normalize() },
  night: { value: 0 },
  smoothness: { value: 0 },
  sway: { value: 0 },
  sun: { value: new Vector3() },
  /** x, z, giro y presencia: 1 con faro, -1 ventisca sin faro, 0 nada. */
  lighthouse: { value: new Vector4() },
  lamps: { value: [0, 1, 2, 3].map(() => new Vector3(FAR, 0, FAR)) },
  ripples: {
    value: Array.from({ length: MAX_RIPPLES }, () => new Vector3(0, 0, -99)),
  },
  elevations: { value: null as Texture | null },
  grid: { value: new Vector4() },
  cell: { value: 0.5 },
  shadows: { value: null as Texture | null },
  lightView: { value: new Matrix4() },
  cloudMold: { value: null as Texture | null },
} satisfies Record<string, IUniform>;

const indexes = MATERIALS.map(
  (name, i) => `#define ${name.toUpperCase()} ${i}.`,
).join('\n');

const vertices = /* glsl */ `
out vec3 place;
void main() {
  vec4 p = modelMatrix * vec4(position, 1.);
  place = p.xyz;
  gl_Position = projectionMatrix * viewMatrix * p;
  gl_PointSize = 1.;
}`;

const cache = new Map<string, ShaderMaterial>();

/** Cada combinación se crea una vez y la usan todos los mundos. */
export function createMaterial(kind: Kind, material = 0, tone = -1) {
  const key = `${kind} ${material} ${tone}`;
  let done = cache.get(key);
  if (!done) {
    done = new ShaderMaterial({
      glslVersion: GLSL3,
      side: DoubleSide,
      uniforms: {
        ...uniformSet,
        material: { value: material },
        tone: { value: tone },
      },
      vertexShader: vertices,
      fragmentShader: `${indexes}\n#define STEP ${STEP}\n${header}\nvoid main() {${bodies[kind]}}`,
    });
    cache.set(key, done);
  }
  return done;
}

/** Uno de cada tipo: los demás solo cambian datos, no el sombreador. */
export const createSamples = () =>
  (Object.keys(bodies) as Kind[]).map((kind) => createMaterial(kind));

/** Solo al apagar el motor: los mundos comparten los materiales. */
export function releaseMaterials() {
  for (const material of cache.values()) material.dispose();
  cache.clear();
}

/** Material que recibe luz y sombra. */
export const lit = (name: MaterialName) =>
  createMaterial('solid', MATERIALS.indexOf(name));

/** Un solo tono, de 0 (oscuro) a 4 (claro), sin sombra ni contorno. */
export const flat = (name: MaterialName, tone: number) =>
  createMaterial('solid', MATERIALS.indexOf(name), tone);
