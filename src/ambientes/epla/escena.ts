import { ConeGeometry, SphereGeometry } from 'three';
import { caja, cilindro, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { ponerCasco } from '../../motor/elementos/pinguino';
import type { EscenaProyecto } from '../tipos';

export const epla: EscenaProyecto = {
  /** Obra: estructura, grúa y un casco enorme. */
  orilla({ poner, agrupar, animar, pinguino }) {
    for (let i = 0; i < 3; i++) {
      poner(caja(4, 0.2, 2.6), con('blanco'), -1.6, 0.1 + i * 1.35, -2.2);
      if (i < 2)
        for (const x of [-1.8, 0, 1.8])
          for (const z of [-1.1, 1.1])
            poner(
              caja(0.22, 1.2, 0.22),
              con('hielo'),
              -1.6 + x,
              0.75 + i * 1.35,
              -2.2 + z,
            );
    }
    poner(caja(0.34, 6.4, 0.34), con('naranja'), 1.5, 3.2, -2.6);
    for (let i = 0; i < 6; i++)
      poner(caja(0.4, 0.1, 0.4), con('negro'), 1.5, 0.6 + i, -2.6);
    const grua = agrupar(1.5, 6.3, -2.6);
    grua.add(
      malla(caja(6, 0.28, 0.3), con('naranja'), [-1.7, 0, 0]),
      malla(caja(0.9, 0.7, 0.7), con('negro'), [1.4, -0.1, 0]),
      malla(caja(0.07, 1.7, 0.07), liso('negro', 1), [-3.6, -0.9, 0]),
      malla(caja(1, 0.45, 0.8), con('calido'), [-3.6, -1.9, 0]),
    );
    animar((t) => (grua.rotation.y = Math.sin(t * 0.4) * 0.5));
    const casco = agrupar(2.9, 0, 1.7, -0.5);
    casco.add(
      malla(
        new SphereGeometry(1.35, 16, 9, 0, 6.3, 0, 1.57),
        con('naranja'),
        [0, 0.16, 0],
      ),
      malla(cilindro(1.75, 0.16, 1.75, 18), con('naranja'), [0, 0.1, 0.12]),
      malla(caja(0.34, 0.4, 2.5), con('calido'), [0, 1.36, 0]),
    );
    const panel = agrupar(-2.4, 0, 2.2, 0.35);
    panel.rotation.x = -0.35;
    panel.add(
      malla(caja(1.5, 2.6, 0.22), con('negro'), [0, 1.35, 0]),
      malla(caja(1.3, 2.25, 0.05), liso('blanco', 3), [0, 1.35, 0.12]),
      malla(caja(1.3, 0.4, 0.06), liso('hielo', 1), [0, 2.25, 0.13]),
      malla(caja(1, 0.3, 0.06), liso('naranja', 2), [0, 0.5, 0.14]),
    );
    for (let i = 0; i < 2; i++)
      panel.add(
        malla(caja(1, 0.14, 0.06), liso('hielo', 3), [0, 1.7 - i * 0.4, 0.14]),
      );
    for (const [x, z] of [
      [0.2, 3.2],
      [1, 3.5],
      [4.4, -0.4],
    ])
      poner(new ConeGeometry(0.3, 0.75, 8), con('naranja'), x, 0.38, z);
    pinguino(0.3, 0, 1, 0.95, 'trabajar', 0.5, { gorro: true });
    pinguino(-4, 0, 0.4, 0.8, 'cargar', 0.5, {
      carga: 'calido',
      ruta: [-4.6, -0.6],
    });
  },

  /** Conos unidos por cinta de seguridad. */
  rastro({ poner, puntos, total, z }) {
    puntos.forEach((x, i) => {
      poner(new ConeGeometry(0.3, 0.8, 8), con('naranja'), x, 0.42, z);
      poner(caja(0.66, 0.08, 0.66), con('negro'), x, 0.04, z);
      if (i < total - 1)
        for (let a = 0; a < 6; a++)
          poner(
            caja(0.62, 0.12, 0.06),
            liso(a % 2 ? 'blanco' : 'naranja', 3),
            x + 0.55 + a * 0.6,
            0.5 - Math.sin(((a + 0.5) / 6) * 3.14) * 0.14,
            z,
          );
    });
  },

  /** Conos, valla y cascos para todo el público. */
  cine({ poner, agrupar, borde, publico }) {
    for (const [x, z] of [
      [-borde, 2.6],
      [-borde + 0.9, 4.2],
      [borde, 4.4],
    ]) {
      poner(new ConeGeometry(0.42, 1.05, 8), con('naranja'), x, 0.55, z);
      poner(caja(0.95, 0.1, 0.95), con('negro'), x, 0.05, z);
    }
    const valla = agrupar(borde, 0, 2.2, -0.25);
    for (const x of [-0.8, 0.8])
      valla.add(malla(caja(0.14, 1.2, 0.14), con('negro'), [x, 0.6, 0]));
    for (let i = 0; i < 4; i++)
      valla.add(
        malla(caja(0.52, 0.42, 0.12), con(i % 2 ? 'blanco' : 'naranja'), [
          -0.78 + i * 0.52,
          1,
          0,
        ]),
      );
    publico.forEach(ponerCasco);
  },
};
