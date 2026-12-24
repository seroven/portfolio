import type { Mesh } from 'three';
import { bola, caja, cilindro, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { crearNota } from '../../motor/elementos/nota';
import type { EscenaProyecto } from '../tipos';

export const vocalis: EscenaProyecto = {
  /** Escenario donde la letra avanza sílaba a sílaba. */
  orilla({ poner, agrupar, animar, pinguino }) {
    poner(caja(8, 0.6, 4.4), con('negro'), 0, 0.3, -0.8);
    poner(caja(7.7, 0.08, 4.1), liso('calido', 1), 0, 0.64, -0.8);
    for (let i = 0; i < 9; i++) {
      const foco = poner(
        caja(0.22, 0.2, 0.1),
        liso('calido', 4),
        -3.6 + i * 0.9,
        0.3,
        1.44,
      );
      animar(
        (t) =>
          (foco.material = liso('calido', (Math.floor(t * 3) + i) % 3 ? 4 : 2)),
      );
    }
    poner(caja(7, 3, 0.2), con('negro'), 0, 2.6, -2.8);
    poner(caja(6.7, 2.7, 0.06), liso('mar', 0), 0, 2.6, -2.68);
    const renglones = [
      [0.7, 0.5, 0.9, 0.4],
      [0.5, 1.1, 0.6],
      [0.9, 0.4, 0.7],
    ];
    const palabras: Mesh[] = [];
    renglones.forEach((renglon, j) => {
      let x = -2.7;
      renglon.forEach((ancho) => {
        const pieza = poner(
          caja(ancho, 0.34, 0.05),
          liso('hielo', 3),
          x + ancho / 2,
          3.4 - j * 0.75,
          -2.62,
        );
        x += ancho + 0.2;
        palabras.push(pieza);
      });
    });
    animar((t) => {
      const q = Math.floor(t * 2.2) % (palabras.length + 3);
      palabras.forEach(
        (pieza, i) =>
          (pieza.material = i < q ? liso('naranja', 3) : liso('hielo', 3)),
      );
    });
    const barras = [0, 1, 2, 3, 4, 5].map((i) =>
      poner(caja(0.24, 1, 0.05), liso('calido', 3), 1.4 + i * 0.34, 2, -2.62),
    );
    animar((t) =>
      barras.forEach((pieza, i) => {
        const h = 0.3 + Math.abs(Math.sin(t * 3 + i * 1.3)) * 1.3;
        pieza.scale.y = h;
        pieza.position.y = 1.5 + h / 2;
      }),
    );
    for (const x of [-3.4, 3.4]) {
      poner(caja(1.3, 2.5, 1.1), con('roca'), x, 1.9, -1.4);
      for (const y of [1.35, 2.4]) {
        const cono = poner(
          cilindro(y < 2 ? 0.46 : 0.32, 0.12),
          con('negro'),
          x,
          y,
          -0.82,
          [1.57, 0, 0],
        );
        animar((t) =>
          cono.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.1),
        );
      }
    }
    poner(cilindro(0.07, 2), con('blanco'), 0.75, 1.6, 0.35);
    poner(cilindro(0.42, 0.1), con('blanco'), 0.75, 0.72, 0.35);
    poner(bola, con('naranja'), 0.72, 2.7, 0.4, [0, 0, 0]).scale.set(
      0.32,
      0.36,
      0.32,
    );
    pinguino(0, 0.66, 0.3, 1.15, 'trabajar', 0.55, { gorro: true });
    const notas = [0, 1, 2, 3].map((i) => {
      const pieza = agrupar(0, 0, 0);
      pieza.add(
        malla(
          bola,
          con(i % 2 ? 'naranja' : 'calido'),
          [0, 0, 0],
          [0, 0, 0],
          [0.26, 0.2, 0.2],
        ),
        malla(
          caja(0.09, 0.8, 0.09),
          con(i % 2 ? 'naranja' : 'calido'),
          [0.2, 0.42, 0],
        ),
        malla(
          caja(0.36, 0.12, 0.09),
          con(i % 2 ? 'naranja' : 'calido'),
          [0.36, 0.78, 0],
        ),
      );
      return pieza;
    });
    animar((t) =>
      notas.forEach((pieza, i) => {
        const q = (t * 0.2 + i / 4) % 1;
        pieza.position.set(
          1 + Math.sin(q * 7 + i) * 0.7 + q * 2.2,
          2.8 + q * 3.6,
          0.6,
        );
        pieza.scale.setScalar(Math.min(1, q * 6, (1 - q) * 4) + 0.001);
      }),
    );
    pinguino(-1.8, 0, 3, 0.72, 'quieto', 2.9);
    pinguino(1.9, 0, 3.2, 0.72, 'quieto', 3.3);
  },

  /** Luces de escenario y notas que suben. */
  rastro({ poner, animar, puntos, z, flotar }) {
    puntos.forEach((x, i) => {
      poner(caja(0.5, 0.34, 0.44), con('negro'), x, 0.17, z);
      const foco = poner(caja(0.34, 0.2, 0.3), liso('calido', 4), x, 0.42, z);
      animar(
        (t) =>
          (foco.material = liso(
            (['calido', 'naranja', 'calido'] as const)[i % 3],
            (Math.floor(t * 3) + i) % 3 ? 4 : 2,
          )),
      );
    });
    flotar(4, (i) => crearNota(con(i % 2 ? 'naranja' : 'calido')));
  },

  /** Parlantes, notas y público que se mece. */
  cine({ poner, agrupar, animar, borde }) {
    for (const x of [-borde, borde]) {
      poner(caja(1.4, 2.3, 1.1), con('roca'), x, 1.15, 1.6);
      for (const y of [0.7, 1.7]) {
        const cono = poner(
          cilindro(y < 1 ? 0.5 : 0.32, 0.12),
          con('hielo'),
          x,
          y,
          2.2,
          [1.57, 0, 0],
        );
        animar((t) =>
          cono.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.12),
        );
      }
    }
    for (let i = 0; i < 6; i++) {
      const pieza = agrupar(0, 0, 0);
      const color = con(i % 2 ? 'naranja' : 'calido');
      const lado = i % 2 ? 1 : -1;
      pieza.add(
        malla(bola, color, [0, 0, 0], [0, 0, 0], [0.28, 0.22, 0.2]),
        malla(caja(0.1, 0.85, 0.1), color, [0.22, 0.44, 0]),
        malla(caja(0.38, 0.13, 0.1), color, [0.38, 0.82, 0]),
      );
      animar((t) => {
        const q = (t * 0.17 + i / 6) % 1;
        pieza.position.set(
          lado * (borde + Math.sin(q * 7 + i) * 0.6),
          2.4 + q * 5,
          2,
        );
        pieza.scale.setScalar(Math.min(1, q * 6, (1 - q) * 4) + 0.001);
      });
    }
  },
  publicoSeMece: true,
};
