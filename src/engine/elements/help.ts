import { ConeGeometry, CylinderGeometry, Group, SphereGeometry } from 'three';
import { box, mesh } from '../core/shapes';
import { lit, flat } from '../core/materials';
import type { Penguin } from './penguin';

type Animate = (motion: (t: number) => void) => void;

/** Faro con dos aspas de luz que giran. El barrido sobre el paisaje lo pinta el sombreador. */
export function putLighthouse(root: Group, animate: Animate) {
  for (let i = 0; i < 4; i++)
    root.add(
      mesh(
        new CylinderGeometry(0.92 - i * 0.13, 1.05 - i * 0.13, 0.95, 12),
        lit(i % 2 ? 'orange' : 'white'),
        [0, 0.48 + i * 0.95, 0],
      ),
    );
  root.add(
    mesh(
      new CylinderGeometry(0.85, 0.85, 0.16, 12),
      lit('black'),
      [0, 3.86, 0],
    ),
    mesh(box(0.8, 0.7, 0.8), flat('warm', 4), [0, 4.25, 0]),
    mesh(new ConeGeometry(0.8, 0.6, 10), lit('orange'), [0, 4.9, 0]),
  );
  const blades = new Group();
  blades.position.y = 4.25;
  for (const s of [-1, 1])
    blades.add(mesh(box(1.5, 0.2, 0.16), flat('warm', 3), [s * 1.35, 0, 0]));
  root.add(blades);
  animate((t) => (blades.rotation.y = -t * 0.42));
}

/** Cabaña de ayuda, con ventanilla iluminada y un timbre. */
export function putCabin(root: Group, animate: Animate) {
  root.add(
    mesh(box(4.4, 2.6, 2.6), lit('ice'), [0, 1.3, 0]),
    mesh(box(2.7, 1.25, 0.1), flat('warm', 4), [0, 1.55, 1.32]),
    mesh(box(3.2, 0.2, 0.8), lit('white'), [0, 0.85, 1.55]),
    mesh(box(0.12, 1.25, 0.14), lit('black'), [-0.45, 1.55, 1.36]),
    mesh(box(2.2, 0.62, 0.16), lit('orange'), [0, 2.95, 1.5]),
    mesh(box(1.2, 0.14, 0.06), flat('white', 3), [0, 2.95, 1.6]),
  );
  for (const s of [-1, 1])
    root.add(
      mesh(
        box(2.75, 0.26, 3.3),
        lit('white'),
        [s * 1.2, 3.15, 0],
        [0, 0, -s * 0.42],
      ),
    );
  const ring = mesh(
    new SphereGeometry(0.24, 10, 6, 0, 6.3, 0, 1.6),
    lit('warm'),
    [1.05, 0.96, 1.65],
  );
  root.add(ring);
  animate((t) => (ring.rotation.z = t % 5 < 0.7 ? Math.sin(t * 40) * 0.3 : 0));
}

/** Ticket de atención que el pingüino lleva en las alas. */
export function putTicket({ body }: Penguin, i = 0) {
  const ticket = new Group();
  ticket.position.set(0.1, 0.82, 0.66);
  ticket.rotation.set(-0.3, -0.85, 0);
  ticket.scale.setScalar(1.15);
  ticket.add(
    mesh(box(0.82, 0.56, 0.09), lit(i % 3 === 1 ? 'white' : 'warm')),
    mesh(box(0.5, 0.09, 0.05), flat('orange', 2), [0, 0.1, 0.06]),
    mesh(box(0.34, 0.07, 0.05), flat('black', 2), [-0.08, -0.08, 0.06]),
  );
  body.add(ticket);
}
