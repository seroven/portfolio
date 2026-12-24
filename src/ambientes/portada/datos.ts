import { caja, cilindro } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { revolver } from '../../motor/nucleo/matematicas';
import type { Taller } from '../../motor/elementos/taller';

/** Tercer piso: discos apilados, tablero y estantes. */
export function ponerDatos(taller: Taller) {
  const { poner, animar, pinguino } = taller;

  for (const [x, cantidad] of [
    [-2.7, 3],
    [-1.35, 2],
    [0, 3],
    [1.35, 2],
  ])
    for (let i = 0; i < cantidad; i++) {
      poner(
        cilindro(0.56, 0.46, 0.56, 16),
        con(i % 2 ? 'blanco' : 'hielo'),
        x,
        0.26 + i * 0.55,
        -2.2,
      );
      const pieza = poner(
        caja(0.14, 0.12, 0.08),
        liso('naranja', 2),
        x + 0.2,
        0.26 + i * 0.55,
        -1.65,
      );
      animar(
        (t) => (pieza.visible = revolver(Math.floor(t * 2.5) + i, x) > 0.35),
      );
    }
  pinguino(3, 0, -1.1, 0.8, 'cargar', 0, { ruta: [-2.8, 4], carga: 'naranja' });
  poner(caja(1.7, 1.15, 0.12), con('negro'), 3.45, 1.62, -2.9);
  poner(caja(1.52, 0.97, 0.05), liso('blanco', 3), 3.45, 1.62, -2.82);
  [0.35, 0.6, 0.45, 0.8].forEach((h, i) => {
    const pieza = poner(
      caja(0.24, 1, 0.05),
      liso(i === 3 ? 'naranja' : 'hielo', i === 3 ? 2 : 1),
      2.92 + i * 0.35,
      1.4,
      -2.77,
    );
    const alto = pieza.position.y;
    animar((t) => {
      const u = h * (0.8 + 0.2 * Math.sin(t * 1.1 + i * 1.7));
      pieza.scale.y = u;
      pieza.position.y = alto - 0.2 + u / 2;
    });
  });
  poner(caja(1.05, 0.09, 0.7), con('roca'), -4.3, 0.95, -2.6);
  poner(caja(1.05, 0.09, 0.7), con('roca'), -4.3, 1.75, -2.6);
  for (const x of [-0.5, 0.5])
    poner(caja(0.08, 1.8, 0.6), con('negro'), -4.3 + x, 0.9, -2.6);
  for (const [x, y, color] of [
    [-4.5, 1.18, 'naranja'],
    [-4.08, 1.12, 'hielo'],
    [-4.35, 1.98, 'calido'],
    [-4.45, 0.25, 'blanco'],
  ] as const)
    poner(caja(0.38, 0.36, 0.4), con(color), x, y, -2.5);
}
