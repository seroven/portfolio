import { Group, SphereGeometry } from 'three';
import { bola, caja, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import {
  ponerCabana,
  ponerFaro,
  ponerTicket,
} from '../../motor/elementos/ayuda';
import type { EscenaProyecto } from '../tipos';

export const eva: EscenaProyecto = {
  /** Central de ayuda: ventanilla, faro y tickets en espera. */
  orilla({ agrupar, animar, pinguino }) {
    const cabana = agrupar(-1.6, 0, -1.8);
    ponerCabana(cabana, animar);
    ponerFaro(agrupar(3.4, 0, -2.2), animar);
    for (let i = 0; i < 3; i++) {
      const pieza = agrupar(-3.9 + i * 0.5, 0.2 + i * 0.02, 2.6, (i - 1) * 0.4);
      pieza.add(
        malla(caja(1.1, 0.08, 0.7), con(i % 2 ? 'calido' : 'blanco')),
        malla(caja(0.5, 0.04, 0.12), liso('naranja', 2), [-0.15, 0.06, 0]),
      );
    }
    pinguino(-1.6, 0, 0.9, 0.85, 'trabajar', 0.2, { gorro: true });
    for (let i = 0; i < 3; i++) {
      const visitante = pinguino(
        0.7 + i * 1.5,
        0,
        2.5 + i * 0.25,
        0.8,
        'quieto',
        -1.9,
      );
      ponerTicket(visitante, i);
    }
  },

  /** Postes con luz y tickets que se lleva el viento. */
  rastro({ poner, animar, puntos, z }) {
    puntos.forEach((x, i) => {
      poner(caja(0.14, 1.3, 0.14), con('negro'), x, 0.65, z);
      const foco = poner(caja(0.4, 0.4, 0.4), liso('calido', 4), x, 1.4, z);
      animar(
        (t) =>
          (foco.material = liso('calido', (t * 1.3 + i) % 4 < 0.5 ? 2 : 4)),
      );
      poner(
        caja(0.9, 0.06, 0.58),
        con(i % 2 ? 'blanco' : 'calido'),
        x + 1.7,
        0.05,
        z,
        [0, i * 0.8, 0],
      );
      poner(caja(0.45, 0.04, 0.1), liso('naranja', 2), x + 1.7, 0.1, z, [
        0,
        i * 0.8,
        0,
      ]);
    });
  },

  /** Un faro, una campana y el público con tickets en alto. */
  cine({ poner, agrupar, animar, borde, publico }) {
    ponerFaro(agrupar(borde, 0, 1.6), animar);
    poner(caja(0.16, 2.2, 0.16), con('negro'), -borde, 1.1, 2.8);
    poner(caja(1.1, 0.14, 0.14), con('negro'), -borde + 0.4, 2.2, 2.8);
    const campana = agrupar(-borde + 0.8, 2.1, 2.8);
    campana.add(
      malla(
        new SphereGeometry(0.42, 10, 6, 0, 6.3, 0, 1.6),
        con('calido'),
        [0, -0.5, 0],
      ),
      malla(bola, con('naranja'), [0, -0.55, 0], [0, 0, 0], [0.12, 0.12, 0.12]),
    );
    animar(
      (t) =>
        (campana.rotation.z =
          Math.sin(t * 3) * 0.25 * (t % 6 < 2.4 ? 1 : 0.15)),
    );
    publico.forEach((p, i) => {
      const ticket = new Group();
      ticket.add(
        malla(caja(0.82, 0.56, 0.09), con(i % 3 === 1 ? 'blanco' : 'calido')),
        malla(caja(0.5, 0.09, 0.05), liso('naranja', 2), [0, 0.1, -0.06]),
      );
      ticket.position.set(0.55, 1.7, 0.1);
      p.grupo.add(ticket);
      animar((t) => {
        ticket.position.y =
          1.5 + Math.max(0, Math.sin(t * 1.6 - i * 0.8)) * 0.5;
      });
    });
  },
};
