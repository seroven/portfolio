import { Group } from 'three';
import { Foca } from '../../motor/elementos/animales';
import { Caminante, repartirCaminantes } from '../../motor/elementos/caminante';
import { caja, malla, triangulos, type Trio } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { ruido, suavizar } from '../../motor/nucleo/matematicas';
import type { AmbienteBase } from '../tipos';
import { costa, orillaAbierta } from './comun';

/** Carpa de campamento con la puerta encendida. */
function crearCarpa() {
  // Esquinas del suelo y cumbrera, delante (1) y detrás (2).
  const izq1: Trio = [-1, 0, 1];
  const der1: Trio = [1, 0, 1];
  const alto1: Trio = [0, 1.55, 0.95];
  const izq2: Trio = [-1, 0, -1];
  const der2: Trio = [1, 0, -1];
  const alto2: Trio = [0, 1.55, -0.95];
  // La puerta.
  const p1: Trio = [-0.36, 0, 1.01];
  const p2: Trio = [0.36, 0, 1.01];
  const p3: Trio = [0, 1, 0.99];

  const carpa = new Group();
  const frente = [
    izq1,
    p1,
    alto1,
    p1,
    p3,
    alto1,
    p3,
    p2,
    alto1,
    p2,
    der1,
    alto1,
  ];
  const lados = [
    ...[izq1, alto1, alto2, izq1, alto2, izq2],
    ...[der1, der2, alto2, der1, alto2, alto1],
  ];
  carpa.add(
    malla(triangulos(...frente, ...lados, izq2, alto2, der2), con('naranja')),
    malla(triangulos(p1, p2, p3), liso('calido', 3)),
    malla(caja(0.1, 0.08, 2.1), con('blanco'), [0, 1.56, 0]),
  );
  return carpa;
}

/** Noche con aurora y un campamento donde todos duermen. */
export const noche: AmbienteBase = {
  fondo: 'mar',
  lamina: () =>
    costa({
      paleta: 'noche',
      lamparas: [[15.2, 5.6]],
      borde: (x) => 0.6 - suavizar(-4, -20, x) * 4 + ruido(x * 0.4, 5) * 1.8,
      islas: [
        [18, -18, 4, 6, 4],
        [11, -27, 3, 4.6, 3],
        [-27, -14, 3.4, 5, 3.4],
      ],
      poblar(mundo) {
        repartirCaminantes(mundo, 4, [-16, 2.6, 8, 8]);
        const carpa = crearCarpa();
        carpa.position.set(15, mundo.terreno.suelo(14, 4), 4);
        carpa.rotation.y = -0.5;
        carpa.scale.setScalar(1.15);
        mundo.agregar(carpa);
        const alrededor = [
          [13.6, 6.4, 0.6],
          [14.5, 6.9, 0.2],
          [16.4, 6.7, -0.5],
        ];
        alrededor.forEach(([x, z, giro], i) => {
          const o = { escala: 0.62 + i * 0.05, giro, dormido: i < 2 };
          mundo.actores.push(new Caminante(mundo, x, z, o));
        });
        mundo.actores.push(new Foca(mundo, 17.6, -17.4, 1.1, 0.4));
      },
    }),
  orilla: (celular) => orillaAbierta(celular, { paleta: 'noche' }),
};
