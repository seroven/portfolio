import { Group, type ShaderMaterial } from 'three';
import { ball, box, mesh } from '../core/shapes';

/** Nota musical suelta. */
export function createNote(color: ShaderMaterial) {
  const musicNote = new Group();
  musicNote.add(
    mesh(ball, color, [0, 0, 0], [0, 0, 0], [0.28, 0.22, 0.2]),
    mesh(box(0.1, 0.85, 0.1), color, [0.22, 0.44, 0]),
    mesh(box(0.38, 0.13, 0.1), color, [0.38, 0.82, 0]),
  );
  return musicNote;
}
