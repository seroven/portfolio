import { Group, SphereGeometry } from 'three';
import { ball, box, mesh } from '../../engine/core/shapes';
import { lit, flat } from '../../engine/core/materials';
import { putCabin, putLighthouse, putTicket } from '../../engine/elements/help';
import type { ProjectScene } from '../types';

export const eva: ProjectScene = {
  /** Central de ayuda: ventanilla, faro y tickets en espera. */
  shore({ group, animate, penguin }) {
    const cabin = group(-1.6, 0, -1.8);
    putCabin(cabin, animate);
    putLighthouse(group(3.4, 0, -2.2), animate);
    for (let i = 0; i < 3; i++) {
      const piece = group(-3.9 + i * 0.5, 0.2 + i * 0.02, 2.6, (i - 1) * 0.4);
      piece.add(
        mesh(box(1.1, 0.08, 0.7), lit(i % 2 ? 'warm' : 'white')),
        mesh(box(0.5, 0.04, 0.12), flat('orange', 2), [-0.15, 0.06, 0]),
      );
    }
    penguin(-1.6, 0, 0.9, 0.85, 'work', 0.2, { beanie: true });
    for (let i = 0; i < 3; i++) {
      const visitor = penguin(
        0.7 + i * 1.5,
        0,
        2.5 + i * 0.25,
        0.8,
        'still',
        -1.9,
      );
      putTicket(visitor, i);
    }
  },

  /** Postes con luz y tickets que se lleva el viento. */
  trail({ put, animate, points, z }) {
    points.forEach((x, i) => {
      put(box(0.14, 1.3, 0.14), lit('black'), x, 0.65, z);
      const spotlight = put(box(0.4, 0.4, 0.4), flat('warm', 4), x, 1.4, z);
      animate(
        (t) =>
          (spotlight.material = flat('warm', (t * 1.3 + i) % 4 < 0.5 ? 2 : 4)),
      );
      put(
        box(0.9, 0.06, 0.58),
        lit(i % 2 ? 'white' : 'warm'),
        x + 1.7,
        0.05,
        z,
        [0, i * 0.8, 0],
      );
      put(box(0.45, 0.04, 0.1), flat('orange', 2), x + 1.7, 0.1, z, [
        0,
        i * 0.8,
        0,
      ]);
    });
  },

  /** Un faro, una campana y el público con tickets en alto. */
  cinema({ put, group, animate, edge, audience }) {
    putLighthouse(group(edge, 0, 1.6), animate);
    put(box(0.16, 2.2, 0.16), lit('black'), -edge, 1.1, 2.8);
    put(box(1.1, 0.14, 0.14), lit('black'), -edge + 0.4, 2.2, 2.8);
    const bell = group(-edge + 0.8, 2.1, 2.8);
    bell.add(
      mesh(
        new SphereGeometry(0.42, 10, 6, 0, 6.3, 0, 1.6),
        lit('warm'),
        [0, -0.5, 0],
      ),
      mesh(ball, lit('orange'), [0, -0.55, 0], [0, 0, 0], [0.12, 0.12, 0.12]),
    );
    animate(
      (t) =>
        (bell.rotation.z = Math.sin(t * 3) * 0.25 * (t % 6 < 2.4 ? 1 : 0.15)),
    );
    audience.forEach((p, i) => {
      const ticket = new Group();
      ticket.add(
        mesh(box(0.82, 0.56, 0.09), lit(i % 3 === 1 ? 'white' : 'warm')),
        mesh(box(0.5, 0.09, 0.05), flat('orange', 2), [0, 0.1, -0.06]),
      );
      ticket.position.set(0.55, 1.7, 0.1);
      p.group.add(ticket);
      animate((t) => {
        ticket.position.y =
          1.5 + Math.max(0, Math.sin(t * 1.6 - i * 0.8)) * 0.5;
      });
    });
  },
};
