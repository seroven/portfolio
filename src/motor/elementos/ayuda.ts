import { ConeGeometry, CylinderGeometry, Group, SphereGeometry } from 'three';
import { caja, malla } from '../nucleo/formas';
import { con, liso } from '../nucleo/materiales';
import type { Pinguino } from './pinguino';

type Animar = (animacion: (t: number) => void) => void;

/** Faro con dos aspas de luz que giran. El barrido sobre el paisaje lo pinta el sombreador. */
export function ponerFaro(raiz: Group, animar: Animar) {
  for (let i = 0; i < 4; i++)
    raiz.add(
      malla(
        new CylinderGeometry(0.92 - i * 0.13, 1.05 - i * 0.13, 0.95, 12),
        con(i % 2 ? 'naranja' : 'blanco'),
        [0, 0.48 + i * 0.95, 0],
      ),
    );
  raiz.add(
    malla(
      new CylinderGeometry(0.85, 0.85, 0.16, 12),
      con('negro'),
      [0, 3.86, 0],
    ),
    malla(caja(0.8, 0.7, 0.8), liso('calido', 4), [0, 4.25, 0]),
    malla(new ConeGeometry(0.8, 0.6, 10), con('naranja'), [0, 4.9, 0]),
  );
  const aspas = new Group();
  aspas.position.y = 4.25;
  for (const s of [-1, 1])
    aspas.add(malla(caja(1.5, 0.2, 0.16), liso('calido', 3), [s * 1.35, 0, 0]));
  raiz.add(aspas);
  animar((t) => (aspas.rotation.y = -t * 0.42));
}

/** Cabaña de ayuda, con ventanilla iluminada y un timbre. */
export function ponerCabana(raiz: Group, animar: Animar) {
  raiz.add(
    malla(caja(4.4, 2.6, 2.6), con('hielo'), [0, 1.3, 0]),
    malla(caja(2.7, 1.25, 0.1), liso('calido', 4), [0, 1.55, 1.32]),
    malla(caja(3.2, 0.2, 0.8), con('blanco'), [0, 0.85, 1.55]),
    malla(caja(0.12, 1.25, 0.14), con('negro'), [-0.45, 1.55, 1.36]),
    malla(caja(2.2, 0.62, 0.16), con('naranja'), [0, 2.95, 1.5]),
    malla(caja(1.2, 0.14, 0.06), liso('blanco', 3), [0, 2.95, 1.6]),
  );
  for (const s of [-1, 1])
    raiz.add(
      malla(
        caja(2.75, 0.26, 3.3),
        con('blanco'),
        [s * 1.2, 3.15, 0],
        [0, 0, -s * 0.42],
      ),
    );
  const timbre = malla(
    new SphereGeometry(0.24, 10, 6, 0, 6.3, 0, 1.6),
    con('calido'),
    [1.05, 0.96, 1.65],
  );
  raiz.add(timbre);
  animar((t) => (timbre.rotation.z = t % 5 < 0.7 ? Math.sin(t * 40) * 0.3 : 0));
}

/** Ticket de atención que el pingüino lleva en las alas. */
export function ponerTicket({ cuerpo }: Pinguino, i = 0) {
  const ticket = new Group();
  ticket.position.set(0.1, 0.82, 0.66);
  ticket.rotation.set(-0.3, -0.85, 0);
  ticket.scale.setScalar(1.15);
  ticket.add(
    malla(caja(0.82, 0.56, 0.09), con(i % 3 === 1 ? 'blanco' : 'calido')),
    malla(caja(0.5, 0.09, 0.05), liso('naranja', 2), [0, 0.1, 0.06]),
    malla(caja(0.34, 0.07, 0.05), liso('negro', 2), [-0.08, -0.08, 0.06]),
  );
  cuerpo.add(ticket);
}
