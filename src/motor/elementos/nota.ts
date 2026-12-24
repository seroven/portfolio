import { Group, type ShaderMaterial } from 'three';
import { bola, caja, malla } from '../nucleo/formas';

/** Nota musical suelta. */
export function crearNota(color: ShaderMaterial) {
  const nota = new Group();
  nota.add(
    malla(bola, color, [0, 0, 0], [0, 0, 0], [0.28, 0.22, 0.2]),
    malla(caja(0.1, 0.85, 0.1), color, [0.22, 0.44, 0]),
    malla(caja(0.38, 0.13, 0.1), color, [0.38, 0.82, 0]),
  );
  return nota;
}
