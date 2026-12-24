import { caja, cilindro, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import type { EscenaProyecto } from '../tipos';

export const seima: EscenaProyecto = {
  /** Casa en corte, con los acabados a medio hacer. */
  orilla({ poner, agrupar, animar, pinguino }) {
    poner(caja(6.4, 0.24, 3.6), con('blanco'), -0.4, 0.12, -1.4);
    poner(caja(6.4, 0.2, 3.6), con('blanco'), -0.4, 2.4, -1.4);
    for (const x of [-3.5, -0.5, 2.7])
      poner(caja(0.2, 2.2, 3.4), con('hielo'), x, 1.3, -1.4);
    poner(caja(6.4, 2.2, 0.16), liso('naranja', 2), -0.4, 1.3, -3.1);
    poner(caja(3.2, 2, 0.16), liso('calido', 3), -2, 3.5, -3.1);
    poner(caja(0.2, 2, 3.4), con('hielo'), -3.5, 3.5, -1.4);
    poner(caja(0.2, 2, 3.4), con('hielo'), -0.4, 3.5, -1.4);
    for (const d of [-1, 1]) {
      const pieza = poner(
        caja(2.7, 0.22, 4.2),
        con('negro'),
        -1.95 + d * 1.12,
        5.1,
        -1.4,
      );
      pieza.rotation.z = -d * 0.55;
    }
    poner(caja(1.5, 0.5, 1), con('naranja'), -2.4, 0.5, -1.8);
    poner(caja(1.5, 0.5, 0.3), con('naranja'), -2.4, 0.9, -2.2);
    poner(caja(1.9, 0.8, 0.7), con('blanco'), 1.2, 0.64, -2.4);
    poner(caja(0.7, 1.5, 0.6), con('negro'), 2.2, 1, -2.5);
    poner(caja(1.7, 0.4, 1.3), con('calido'), -2.1, 2.75, -1.8);
    const foco = poner(caja(0.3, 0.2, 0.3), liso('calido', 4), 1, 2.1, -1.2);
    animar(
      (t) => (foco.material = liso('calido', Math.sin(t * 2) > -0.8 ? 4 : 2)),
    );
    const escalera = agrupar(4.3, 0, 0.2, -0.3);
    escalera.rotation.z = 0.16;
    for (const x of [-0.35, 0.35])
      escalera.add(malla(caja(0.1, 3.4, 0.1), con('calido'), [x, 1.7, 0]));
    for (let i = 0; i < 7; i++)
      escalera.add(
        malla(caja(0.7, 0.09, 0.1), con('calido'), [0, 0.3 + i * 0.46, 0]),
      );
    for (const [x, color] of [
      [1.6, 'naranja'],
      [2.3, 'calido'],
      [3, 'hielo'],
    ] as const) {
      poner(cilindro(0.26, 0.5), con('blanco'), x, 0.25, 2.6);
      poner(cilindro(0.22, 0.06), liso(color, 2), x, 0.52, 2.6);
    }
    const muestrario = agrupar(-3.6, 0, 2.6, 0.3);
    muestrario.rotation.x = -0.35;
    muestrario.add(
      malla(caja(1.1, 2, 0.2), con('negro'), [0, 1, 0]),
      malla(caja(0.94, 1.7, 0.05), liso('blanco', 3), [0, 1, 0.11]),
      malla(caja(0.94, 0.8, 0.06), liso('naranja', 2), [0, 1.4, 0.12]),
    );
    pinguino(0.2, 0, 1.9, 0.95, 'trabajar', 2.8, { gorro: true });
    pinguino(-1.6, 0, 3.1, 0.8, 'cargar', 0, {
      carga: 'blanco',
      ruta: [-2.4, 3.6],
    });
  },

  /** Latas de pintura y muestras de color. */
  rastro({ poner, puntos, z }) {
    puntos.forEach((x, i) => {
      poner(cilindro(0.3, 0.55, 0.3, 12), con('blanco'), x, 0.28, z);
      const pintura = (['naranja', 'hielo', 'calido'] as const)[i % 3];
      poner(cilindro(0.26, 0.05, 0.26, 12), liso(pintura, 2), x, 0.57, z);
      poner(caja(1.7, 0.05, 0.5), liso(pintura, 2), x + 1.5, 0.03, z);
      poner(caja(0.5, 0.16, 0.2), con('negro'), x + 2.45, 0.12, z);
    });
  },

  /** Escalera y latas de pintura. */
  cine({ poner, agrupar, borde }) {
    const escalera = agrupar(borde + 0.5, 0, 0.4, -0.35);
    escalera.rotation.x = -0.22;
    for (const x of [-0.45, 0.45])
      escalera.add(malla(caja(0.12, 5, 0.12), con('calido'), [x, 2.5, 0]));
    for (let i = 0; i < 9; i++)
      escalera.add(
        malla(caja(0.9, 0.1, 0.12), con('calido'), [0, 0.4 + i * 0.54, 0]),
      );
    for (const [x, z, color] of [
      [-borde, 2.4, 'naranja'],
      [-borde + 0.8, 3.2, 'calido'],
      [-borde - 0.1, 4, 'hielo'],
      [borde, 4.4, 'naranja'],
    ] as const) {
      poner(cilindro(0.36, 0.66), con('blanco'), x, 0.33, z);
      poner(cilindro(0.31, 0.06), liso(color, 2), x, 0.68, z);
    }
  },
};
