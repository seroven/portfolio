import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Mesh,
  SphereGeometry,
  SplineCurve,
  Vector2,
  type Object3D,
  type ShaderMaterial,
} from 'three';

export type Trio = readonly [number, number, number];

export const caja = (x: number, y: number, z: number) =>
  new BoxGeometry(x, y, z);

export const cilindro = (
  arriba: number,
  alto: number,
  abajo = arriba,
  lados = 14,
) => new CylinderGeometry(arriba, abajo, alto, lados);

/** Esfera compartida: se deforma con la escala. No liberar. */
export const bola = new SphereGeometry(1, 16, 12);
bola.userData.compartida = true;

export function malla(
  forma: BufferGeometry,
  material: ShaderMaterial,
  lugar: Trio = [0, 0, 0],
  giro: Trio = [0, 0, 0],
  escala: Trio = [1, 1, 1],
) {
  const m = new Mesh(forma, material);
  m.position.set(...lugar);
  m.rotation.set(...giro);
  m.scale.set(...escala);
  return m;
}

/** Triángulos sueltos, tres puntos por cada uno. */
export function triangulos(...puntos: Trio[]) {
  const forma = new BufferGeometry();
  forma.setAttribute('position', new Float32BufferAttribute(puntos.flat(), 3));
  return forma;
}

/** Volumen redondo a partir de su perfil. */
export function torno(
  perfil: [number, number][],
  lados = 16,
  anchoX = 1,
  anchoZ = 1,
) {
  const curva = new SplineCurve(perfil.map((p) => new Vector2(...p)));
  const puntos = curva
    .getPoints(14)
    .map((p) => new Vector2(Math.max(0, p.x), p.y));
  const forma = new LatheGeometry(puntos, lados);
  forma.scale(anchoX, 1, anchoZ);
  return forma;
}

export const CAPA_SIN_SOMBRA = 1;

/** Deja el objeto fuera del cálculo de sombras. */
export function sinSombra<T extends Object3D>(objeto: T): T {
  objeto.layers.set(CAPA_SIN_SOMBRA);
  return objeto;
}
