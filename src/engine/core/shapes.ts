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

export const box = (x: number, y: number, z: number) =>
  new BoxGeometry(x, y, z);

export const cylinder = (
  above: number,
  height: number,
  below = above,
  sides = 14,
) => new CylinderGeometry(above, below, height, sides);

/** Esfera compartida: se deforma con la escala. No liberar. */
export const ball = new SphereGeometry(1, 16, 12);
ball.userData.compartida = true;

export function mesh(
  shape: BufferGeometry,
  material: ShaderMaterial,
  place: Trio = [0, 0, 0],
  turn: Trio = [0, 0, 0],
  scale: Trio = [1, 1, 1],
) {
  const m = new Mesh(shape, material);
  m.position.set(...place);
  m.rotation.set(...turn);
  m.scale.set(...scale);
  return m;
}

/** Triángulos sueltos, tres puntos por cada uno. */
export function triangles(...points: Trio[]) {
  const shape = new BufferGeometry();
  shape.setAttribute('position', new Float32BufferAttribute(points.flat(), 3));
  return shape;
}

/** Volumen redondo a partir de su perfil. */
export function winch(
  profile: [number, number][],
  sides = 16,
  widthX = 1,
  widthZ = 1,
) {
  const curve = new SplineCurve(profile.map((p) => new Vector2(...p)));
  const points = curve
    .getPoints(14)
    .map((p) => new Vector2(Math.max(0, p.x), p.y));
  const shape = new LatheGeometry(points, sides);
  shape.scale(widthX, 1, widthZ);
  return shape;
}

export const SHADOWLESS_LAYER = 1;

/** Deja el objeto fuera del cálculo de sombras. */
export function withoutShadow<T extends Object3D>(obj: T): T {
  obj.layers.set(SHADOWLESS_LAYER);
  return obj;
}
