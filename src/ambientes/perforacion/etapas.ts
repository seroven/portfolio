import { ConeGeometry, Mesh, SphereGeometry } from 'three';
import { caja, cilindro, malla, sinSombra } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { mezclar } from '../../motor/nucleo/matematicas';
import type { Taller } from '../../motor/elementos/taller';

/** Hielo donde se apoya cada etapa. */
function ponerSuelo({ poner, azar }: Taller) {
  for (let i = 0; i < 7; i++) {
    const x = 1.7 + i * 0.95 + azar() * 0.3;
    poner(
      caja(1.05, 0.35 + azar() * 0.3, 1.8),
      con('hielo'),
      x,
      -0.15,
      -2.3 + azar() * 0.3,
    );
  }
}

/** Etapa 1: un edificio con grúa. */
export function ponerObra(taller: Taller) {
  const { poner, agrupar, animar } = taller;

  for (let i = 0; i < 4; i++) {
    poner(caja(2.6, 0.16, 1.5), con('blanco'), 4.3, i * 0.92, -2.3);
    if (i < 3)
      for (const x of [-1.1, 0, 1.1])
        poner(
          caja(0.16, 0.8, 0.9),
          con('hielo'),
          4.3 + x,
          0.45 + i * 0.92,
          -2.4,
        );
  }
  poner(caja(0.22, 5, 0.22), con('naranja'), 6.5, 2.4, -2.4);
  const grua = agrupar(6.5, 4.9, -2.4);
  grua.add(
    malla(caja(4.4, 0.2, 0.2), con('naranja'), [-1.1, 0, 0]),
    malla(caja(0.6, 0.5, 0.4), con('negro'), [0.9, -0.1, 0]),
    malla(caja(0.06, 1, 0.06), liso('blanco', 3), [-2.4, -0.55, 0]),
    malla(caja(0.7, 0.3, 0.5), con('calido'), [-2.4, -1.15, 0]),
  );
  animar((t) => (grua.rotation.y = Math.sin(t * 0.5) * 0.22));
  ponerSuelo(taller);
}

/** Etapa 2: casco, monedas y un teléfono. */
export function ponerErp(taller: Taller) {
  const { poner, agrupar, animar } = taller;

  const casco = agrupar(3.5, 3.1, -2.2);
  casco.rotation.set(0.12, 0.5, 0.1);
  casco.add(
    malla(new SphereGeometry(1.05, 14, 8, 0, 6.3, 0, 1.57), con('naranja')),
    malla(cilindro(1.35, 0.14, 1.35, 16), con('naranja')),
    malla(caja(0.26, 0.3, 2), con('calido'), [0, 0.92, 0]),
  );
  animar((t) => {
    casco.position.y = 3.1 + Math.sin(t * 0.9) * 0.12;
    casco.rotation.y = 0.5 + Math.sin(t * 0.4) * 0.3;
  });
  for (const [x, monedas] of [
    [2.6, 3],
    [3.7, 5],
    [4.8, 2],
  ])
    for (let i = 0; i < monedas; i++)
      poner(
        cilindro(0.46, 0.2),
        con(i % 2 ? 'calido' : 'naranja'),
        x,
        0.1 + i * 0.24,
        -2.1,
      );
  const telefono = agrupar(6.6, 1.8, -2.4);
  telefono.rotation.set(-0.06, -0.25, 0.06);
  telefono.add(
    malla(caja(1.7, 3.2, 0.25), con('negro')),
    malla(caja(1.45, 2.8, 0.05), liso('blanco', 3), [0, 0, 0.13]),
    malla(caja(1.45, 0.5, 0.06), liso('hielo', 2), [0, 1.15, 0.14]),
  );
  for (let i = 0; i < 3; i++)
    telefono.add(
      malla(caja(1.05, 0.3, 0.06), liso(i === 1 ? 'naranja' : 'nieve', 2), [
        0,
        0.45 - i * 0.55,
        0.15,
      ]),
    );
  ponerSuelo(taller);
}

/** Etapa 3: tanque de agua y una casa. */
export function ponerServicios(taller: Taller) {
  const { raiz, poner, animar } = taller;

  poner(cilindro(1.05, 1.7), con('blanco'), 3.4, 2.4, -2.3);
  poner(cilindro(0.1, 0.5, 1.15), con('hielo'), 3.4, 3.5, -2.3);
  poner(cilindro(1.08, 0.16), con('naranja'), 3.4, 2.3, -2.3);
  for (const x of [-0.75, 0.75])
    poner(caja(0.18, 1.6, 0.18), con('negro'), 3.4 + x, 0.8, -2.1);
  poner(caja(0.16, 0.16, 0.9), con('negro'), 3.4, 1.5, -1.6);
  const gotas = [0, 1].map(() => {
    const pieza = sinSombra(malla(caja(0.2, 0.26, 0.2), liso('hielo', 4)));
    raiz.add(pieza);
    return pieza;
  });
  animar((t) =>
    gotas.forEach((pieza, i) => {
      const q = (t * 0.9 + i * 0.5) % 1;
      pieza.position.set(3.4, mezclar(1.4, 0.1, q * q), -1.2);
    }),
  );
  poner(caja(2.2, 1.6, 1.6), con('blanco'), 6.7, 0.8, -2.3);
  const techo = new Mesh(new ConeGeometry(1.95, 1.2, 4), con('naranja'));
  techo.rotation.y = 0.785;
  techo.position.set(6.7, 2.2, -2.3);
  raiz.add(techo);
  poner(caja(0.5, 0.9, 0.1), liso('negro', 0), 6.4, 0.45, -1.46);
  poner(caja(0.5, 0.45, 0.1), liso('calido', 4), 7.2, 0.95, -1.46);
  ponerSuelo(taller);
}
