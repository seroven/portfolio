import { Group } from 'three';
import { bola, caja, cilindro, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { mezclar, suavizar } from '../../motor/nucleo/matematicas';
import type { EscenaProyecto } from '../tipos';

export const profy: EscenaProyecto = {
  /** Imprenta: entran piezas del formulario y sale la proforma. */
  orilla({ poner, agrupar, animar, pinguino }) {
    poner(caja(4.4, 2.2, 2.6), con('hielo'), -0.6, 1.1, -1.6);
    poner(caja(4.6, 0.2, 2.8), con('negro'), -0.6, 2.25, -1.6);
    poner(caja(2.4, 0.9, 1.8), con('blanco'), -0.6, 2.8, -1.7);
    poner(caja(3, 0.24, 0.1), liso('negro', 0), -0.6, 1.1, -0.27);
    poner(caja(0.5, 0.5, 0.08), liso('naranja', 3), 1.1, 1.7, -0.27);
    const focos = [0, 1, 2].map((i) =>
      poner(
        caja(0.22, 0.22, 0.08),
        liso('calido', 4),
        -2.4 + i * 0.4,
        1.75,
        -0.27,
      ),
    );
    animar((t) =>
      focos.forEach(
        (pieza, i) => (pieza.visible = (Math.floor(t * 3) + i) % 3 > 0),
      ),
    );
    const crearHoja = () => {
      const pieza = new Group();
      pieza.add(
        malla(caja(2.1, 0.06, 2.7), con('blanco')),
        malla(caja(1.1, 0.03, 0.3), liso('naranja', 2), [-0.35, 0.05, -1]),
      );
      for (let i = 0; i < 4; i++)
        pieza.add(
          malla(caja(1.6, 0.03, 0.12), liso('hielo', 2), [
            0,
            0.05,
            -0.45 + i * 0.36,
          ]),
        );
      pieza.add(
        malla(caja(0.6, 0.03, 0.24), liso('calido', 3), [0.5, 0.05, 1.05]),
      );
      return pieza;
    };
    const hoja = crearHoja();
    agrupar(0, 0, 0).add(hoja);
    animar((t) => {
      const q = (t * 0.22) % 1;
      hoja.position.set(
        -0.6,
        1 - suavizar(0.62, 0.85, q) * 0.8,
        mezclar(-1.5, 1.5, suavizar(0, 0.6, q)),
      );
      hoja.rotation.x = suavizar(0.6, 0.8, q) * 0.1;
      hoja.visible = q < 0.97;
    });
    for (let i = 0; i < 4; i++) {
      const pieza = crearHoja();
      pieza.position.set(-0.6 + (i % 2) * 0.1, 0.04 + i * 0.07, 1.7);
      pieza.rotation.y = (i - 1.5) * 0.05;
      agrupar(0, 0, 0).add(pieza);
    }
    for (const [color, desfase] of [
      ['naranja', 0],
      ['calido', 0.34],
      ['blanco', 0.67],
    ] as const) {
      const pieza = agrupar(0, 0, 0);
      pieza.add(
        malla(caja(1.1, 0.42, 0.42), con(color)),
        malla(caja(0.5, 0.12, 0.04), liso('negro', 1), [0, 0, 0.23]),
      );
      animar((t) => {
        const q = (t * 0.16 + desfase) % 1;
        pieza.position.set(
          mezclar(4.8, -0.4, q),
          q < 0.75
            ? 1.5 + Math.sin(q * 4.2) * 3
            : mezclar(4.4, 3, (q - 0.75) * 4),
          -1.7,
        );
        pieza.rotation.z = Math.sin(t * 2 + desfase * 9) * 0.12;
        pieza.visible = q < 0.97;
      });
    }
    const sello = agrupar(3.4, 0, 1.4);
    sello.add(
      malla(cilindro(0.5, 0.35), con('negro'), [0, 0.18, 0]),
      malla(cilindro(0.2, 0.9), con('naranja'), [0, 0.75, 0]),
      malla(bola, con('naranja'), [0, 1.35, 0], [0, 0, 0], [0.36, 0.36, 0.36]),
    );
    animar((t) => (sello.position.y = Math.max(0, Math.sin(t * 2.4)) * 0.8));
    pinguino(2.2, 0, 0.6, 0.95, 'trabajar', -2.3);
    pinguino(-3.9, 0, 1.6, 0.85, 'cargar', 0, {
      carga: 'blanco',
      ruta: [-4.6, -2.4],
    });
  },

  /** El papel continuo de las proformas y hojas al viento. */
  rastro({ poner, puntos, z, flotar }) {
    puntos.forEach((x, i) => {
      poner(caja(1.5, 0.05, 1), con('blanco'), x, 0.04 + (i % 2) * 0.03, z, [
        0,
        ((i % 3) - 1) * 0.2,
        0,
      ]);
      poner(caja(0.7, 0.03, 0.12), liso('naranja', 2), x - 0.2, 0.1, z - 0.26, [
        0,
        ((i % 3) - 1) * 0.2,
        0,
      ]);
      for (let a = 0; a < 2; a++)
        poner(caja(1.1, 0.03, 0.08), liso('hielo', 2), x, 0.1, z + a * 0.24, [
          0,
          ((i % 3) - 1) * 0.2,
          0,
        ]);
    });
    flotar(
      3,
      () => {
        const hoja = new Group();
        hoja.add(
          malla(caja(0.9, 0.05, 1.2), con('blanco')),
          malla(caja(0.6, 0.03, 0.12), liso('naranja', 2), [0, 0.04, -0.3]),
          malla(caja(0.6, 0.03, 0.1), liso('hielo', 2), [0, 0.04, 0.1]),
        );
        return hoja;
      },
      true,
    );
  },

  /** Hojas que vuelan y un sello que golpea. */
  cine({ raiz, agrupar, animar, borde }) {
    const crearHoja = () => {
      const pieza = new Group();
      pieza.add(
        malla(caja(1.05, 0.05, 1.4), con('blanco')),
        malla(caja(0.5, 0.03, 0.16), liso('naranja', 2), [-0.2, 0.04, -0.5]),
      );
      for (let i = 0; i < 3; i++)
        pieza.add(
          malla(caja(0.8, 0.03, 0.08), liso('hielo', 2), [
            0,
            0.04,
            -0.18 + i * 0.26,
          ]),
        );
      return pieza;
    };
    for (let i = 0; i < 6; i++) {
      const pieza = crearHoja();
      pieza.position.set(-borde, 0.05 + i * 0.07, 3.1);
      pieza.rotation.y = ((i % 3) - 1) * 0.12;
      raiz.add(pieza);
    }
    for (let i = 0; i < 4; i++) {
      const pieza = crearHoja();
      raiz.add(pieza);
      animar((t) => {
        const q = (t * 0.13 + i / 4) % 1;
        pieza.position.set(
          -borde + Math.sin(q * 8 + i) * 0.8 + q * 1.2,
          0.5 + q * 5.4,
          3.1 - q * 1.5,
        );
        pieza.rotation.set(
          0.7 + Math.sin(q * 9 + i) * 0.6,
          q * 5,
          Math.sin(q * 11) * 0.5,
        );
        pieza.scale.setScalar(Math.min(1, q * 7, (1 - q) * 4) + 0.001);
      });
    }
    const sello = agrupar(borde, 0, 3.2);
    sello.add(
      malla(cilindro(0.6, 0.4), con('negro'), [0, 0.2, 0]),
      malla(cilindro(0.22, 1), con('naranja'), [0, 0.85, 0]),
      malla(bola, con('naranja'), [0, 1.5, 0], [0, 0, 0], [0.42, 0.42, 0.42]),
    );
    animar((t) => (sello.position.y = Math.max(0, Math.sin(t * 2.4)) * 0.7));
  },
};
