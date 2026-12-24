import { SphereGeometry } from 'three';
import { caja, cilindro, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { mezclar, revolver, suavizar } from '../../motor/nucleo/matematicas';
import type { EscenaProyecto } from '../tipos';

export const erp: EscenaProyecto = {
  /** Módulos que encajan en una misma base; uno siempre está saliendo. */
  orilla({ poner, agrupar, animar, pinguino }) {
    poner(caja(8.4, 0.3, 5), con('negro'), 0, 0.15, -0.6);
    poner(caja(8, 0.08, 4.6), liso('hielo', 1), 0, 0.33, -0.6);
    const colores = [
      'hielo',
      'blanco',
      'naranja',
      'blanco',
      'hielo',
      'calido',
    ] as const;
    for (let i = 0; i < 6; i++) {
      const x = -2.7 + (i % 3) * 2.7;
      const z = -2 + Math.floor(i / 3) * 2.6;
      const alto = [2.6, 3.4, 1.8, 1.5, 1.2, 1.7][i];
      const pieza = agrupar(x, 0.36, z);
      pieza.add(
        malla(caja(2, alto, 1.8), con(colores[i]), [0, alto / 2, 0]),
        malla(caja(2.14, 0.16, 1.94), con('negro'), [0, alto, 0]),
      );
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < Math.floor(alto / 0.62); b++) {
          const ventana = malla(caja(0.32, 0.26, 0.06), liso('calido', 4), [
            -0.6 + a * 0.6,
            0.4 + b * 0.6,
            0.92,
          ]);
          pieza.add(ventana);
          animar(
            (t) =>
              (ventana.visible =
                revolver(Math.floor(t * 0.6 + i + a) + b * 7, a + i) > 0.3),
          );
        }
      if (i === 2)
        animar((t) => {
          const q = (t * 0.12) % 1;
          const y =
            q < 0.18
              ? suavizar(0, 0.18, q)
              : q < 0.5
                ? 1
                : q < 0.68
                  ? 1 - suavizar(0.5, 0.68, q)
                  : 0;
          pieza.position.y = 0.36 + y * 2.6;
          pieza.rotation.y = y * 0.5;
        });
    }
    for (let i = 0; i < 3; i++) {
      const paquete = poner(
        caja(0.3, 0.16, 0.3),
        liso('naranja', 3),
        0,
        0.42,
        0.6,
      );
      animar((t) => {
        const q = (t * 0.22 + i / 3) % 1;
        paquete.position.set(mezclar(-4, 4, q), 0.44, 0.62);
      });
    }
    poner(cilindro(0.08, 3), con('negro'), 4.6, 1.5, -2.6);
    const antena = poner(
      new SphereGeometry(0.8, 12, 6, 0, 6.3, 0, 1.1),
      con('blanco'),
      4.6,
      3,
      -2.6,
      [1, 0, 0.6],
    );
    animar((t) => (antena.rotation.y = t * 0.4));
    pinguino(-3.4, 0, 3, 0.9, 'trabajar', 2.6);
    pinguino(1.2, 0, 3.1, 0.85, 'cargar', 0, {
      carga: 'naranja',
      ruta: [-1.4, 4.2],
    });
  },

  /** Una línea de datos que une bloques. */
  rastro({ poner, animar, puntos, total, z, celular }) {
    puntos.forEach((x, i) => {
      poner(caja(0.8, 0.5, 0.8), con(i % 2 ? 'blanco' : 'hielo'), x, 0.25, z);
      const foco = poner(
        caja(0.34, 0.2, 0.06),
        liso('calido', 4),
        x,
        0.28,
        z + 0.42,
      );
      animar(
        (t) =>
          (foco.material = liso('calido', (Math.floor(t * 2) - i) % 4 ? 2 : 4)),
      );
      if (i < total - 1) {
        poner(
          caja(celular ? 3.3 : 3.4, 0.1, 0.16),
          con('negro'),
          x + (celular ? 2 : 2.05),
          0.1,
          z,
        );
        const paquete = poner(
          caja(0.28, 0.28, 0.28),
          liso('naranja', 3),
          x,
          0.25,
          z,
        );
        animar(
          (t) =>
            (paquete.position.x = x + 0.4 + ((t * 0.5 + i * 0.37) % 1) * 3.2),
        );
      }
    });
  },

  /** Módulos que se acomodan solos. */
  cine({ agrupar, animar, borde }) {
    (
      [
        ['hielo', 0],
        ['blanco', 1],
        ['naranja', 2],
      ] as const
    ).forEach(([color, i]) => {
      const pieza = agrupar(borde, 0, 3);
      pieza.add(malla(caja(1.5, 1, 1.3), con(color), [0, 0.5, 0]));
      for (let a = 0; a < 2; a++)
        pieza.add(
          malla(caja(0.34, 0.3, 0.06), liso('calido', 4), [
            -0.32 + a * 0.64,
            0.52,
            0.67,
          ]),
        );
      animar((t) => {
        const q = (t * 0.22) % 1;
        pieza.position.y =
          i * 1.04 +
          (i === 2
            ? (q < 0.25
                ? suavizar(0, 0.25, q)
                : q < 0.6
                  ? 1
                  : 1 - suavizar(0.6, 0.8, q)) * 1.3
            : 0);
        pieza.rotation.y =
          i === 2
            ? (q < 0.6 ? suavizar(0, 0.4, q) : 1 - suavizar(0.6, 0.85, q)) *
              1.57
            : 0;
      });
    });
    const suelto = agrupar(-borde, 0, 3.4, 0.3);
    suelto.add(
      malla(caja(1.5, 1, 1.3), con('blanco'), [0, 0.5, 0]),
      malla(caja(0.34, 0.3, 0.06), liso('calido', 4), [0, 0.52, 0.67]),
    );
  },
};
