import { limitar, ruido, suavizar } from '../../motor/nucleo/matematicas';
import type { DefinicionMundo, Mundo } from '../../motor/nucleo/mundo';
import { puntero } from '../../motor/nucleo/puntero';
import type { Altura } from '../../motor/nucleo/terreno';
import type { Vista } from '../../motor/nucleo/vista';
import { Aves, Ballena, Foca } from '../../motor/elementos/animales';
import { Caminante } from '../../motor/elementos/caminante';

/** Iceberg o isla: x, z, radio, altura en la cima y tope plano. */
export type Isla = readonly [number, number, number, number, number];

/** Altura de un grupo de islas; -9 donde no hay ninguna. */
export function alturaIslas(
  islas: readonly Isla[],
  x: number,
  z: number,
  n: number,
) {
  let h = -9;
  for (const [ix, iz, radio, cima, tope] of islas) {
    const dx = (x - ix) * (1 + 0.2 * Math.sin(iz));
    const d = Math.hypot(dx, z - iz) + (n - 0.5) * 2;
    h = Math.max(h, Math.min(cima * (1 - d / radio), tope));
  }
  return h;
}

/** Rugosidad del hielo. `forma` da un contorno distinto. */
export const rugosidad = (x: number, z: number, forma = 0) =>
  ruido(x * 0.55 + 20 + forma * 9, z * 0.55);

/** Montículos sobre una placa: x, z, radio del llano y altura extra. */
export type Monticulo = readonly [number, number, number, number];

export function alturaMonticulos(
  monticulos: readonly Monticulo[],
  x: number,
  z: number,
  n: number,
  inicial: number,
) {
  let h = inicial;
  for (const [mx, mz, radio, cima] of monticulos) {
    const angulo = Math.atan2(z - mz, x - mx);
    const d =
      Math.hypot(x - mx, z - mz) * (1 + 0.2 * Math.sin(angulo * 5 + mx)) +
      (n - 0.5) * 2;
    const llano = d < radio ? 3.45 : 0;
    h = Math.max(h, llano + cima * Math.pow(limitar(1 - d / radio), 1.2));
  }
  return h;
}

/** Cámara quieta de las láminas de la landing. */
const encuadrarLamina =
  (subir: (celular: boolean) => number, centro = 2, altoMaximo = Infinity) =>
  ({ ancho, alto, estrecha }: Vista) => {
    // En una tableta de pie se acerca antes de enseñar el final del terreno.
    const escala = estrecha
      ? ancho / 17
      : Math.max(ancho / 34, alto / altoMaximo);
    const visible = alto / escala / Math.sin(0.61);
    return { escala, x: 0, z: centro - visible * subir(estrecha) };
  };

export const encuadrarCentro = encuadrarLamina(() => 0, 0, 35);

interface Costa extends Pick<
  DefinicionMundo,
  'paleta' | 'faro' | 'lamparas' | 'poblar'
> {
  /** Dónde termina el hielo en cada x. */
  borde: (x: number) => number;
  islas: readonly Isla[];
}

/** Lámina con una franja de hielo abajo y mar abierto detrás. */
export function costa({ borde, islas, ...resto }: Costa): DefinicionMundo {
  const altura: Altura = (x, z) => {
    const n = rugosidad(x, z);
    const fino = ruido(x * 1.3, z * 1.3 + 9);
    const d =
      Math.min(z - borde(x), 10.8 + ruido(x * 0.3, 2) * 1.6 - z) +
      (n - 0.5) * 1.3 +
      (fino - 0.5) * 0.4;
    const franja = d > 0 ? Math.min(d * 1.9 + 0.4, 3.45) : d * 0.85;
    return Math.max(-6, franja, alturaIslas(islas, x, z, n));
  };
  return {
    x0: -30,
    z0: -44,
    nx: 120,
    nz: 124,
    tempanos: 54,
    lisura: 0.02,
    sinTempanos: [-18, -28, 9, -2.5],
    altura,
    encuadrar: encuadrarLamina((celular) => (celular ? 0.055 : 0.215)),
    ...resto,
  };
}

/** Desde qué x se ve la escena de la ficha, según el espacio libre. */
function encuadrarOrilla(vista: Vista, mundo: Mundo, paralaje: number) {
  const { ancho, alto, pixel, celular, anchoPagina } = vista;
  const altoLienzo = alto * pixel;
  const escala = celular
    ? ancho / 21
    : Math.min(ancho / 43, (altoLienzo * 0.046) / pixel);
  const unidad = escala * pixel;
  const pie = celular ? 84 : 92;
  const margen = Math.max(anchoPagina * 0.04, 18, anchoPagina / 2 - 700);
  const ancla = celular
    ? -4.6
    : (margen + Math.min(anchoPagina, 1500) * 0.2 - anchoPagina / 2) / unidad;
  mundo.ancla = ancla;
  if (mundo.def.paleta === 'noche') {
    // Focos sobre el hielo: solo se notan de noche.
    const focos: [number, number][] = celular
      ? [[ancla, 1]]
      : [
          [ancla - 1, 0.5],
          [ancla + 3, 1.5],
          [9, 2.5],
          [18, 2],
        ];
    mundo.lamparas = focos.map(alumbrar);
  }
  return {
    escala,
    x: paralaje * 0.4,
    z: -(altoLienzo / 2 - pie) / (unidad * Math.sin(INCLINACION_ISLA)),
  };
}

export const INCLINACION_ISLA = 0.66;

/** El charco de luz cae un poco detrás de lo que alumbra. */
export const alumbrar = ([x, z]: readonly [number, number]): [
  number,
  number,
] => [x - 0.5, z - 2.4];

const marcoOrilla = (celular: boolean) =>
  ({
    x0: celular ? -16 : -36,
    z0: celular ? -62 : -40,
    nx: celular ? 64 : 144,
    nz: celular ? 150 : 110,
    escalaTempanos: 1.2,
    lisura: 0.03,
    inclinacion: INCLINACION_ISLA,
    camaraMovil: true,
    encuadrar: (vista: Vista, mundo: Mundo) =>
      encuadrarOrilla(vista, mundo, puntero.x),
  }) satisfies Partial<DefinicionMundo>;

/** Pingüinos que pasean por delante de la escena de la ficha. */
function paseantes(mundo: Mundo, celular: boolean) {
  const zona = celular
    ? ([-1, 0.5, 9, 2.4] as const)
    : ([-5, 0.4, 21, 2.5] as const);
  for (const x of celular ? [3, 6] : [-3, 4, 10, 17]) {
    mundo.actores.push(new Caminante(mundo, x, 1.5, { escala: 0.62, zona }));
  }
}

const bandada = (mundo: Mundo, celular: boolean) =>
  new Aves(mundo, 4, {
    desde: celular ? [-14, -30] : [-34, -14],
    hasta: celular ? [14, -40] : [36, -22],
    alto: 8,
    duracion: celular ? 24 : 26,
  });

/** Orilla con mar abierto al fondo: día, ventisca, atardecer y noche. */
export function orillaAbierta(
  celular: boolean,
  propio: Pick<DefinicionMundo, 'paleta' | 'poblar'>,
): DefinicionMundo {
  const islas: Isla[] = celular
    ? [[8.5, -40, 2.6, 4, 3]]
    : [
        [-15.5, -23.5, 3.3, 5, 3.2],
        [24.5, -13, 3.4, 5, 3.3],
        [1, -28, 2.6, 4, 2.4],
        [-25, -13, 3, 5, 3],
      ];
  return {
    ...marcoOrilla(celular),
    paleta: propio.paleta,
    tempanos: celular ? 20 : 54,
    altura(x, z) {
      const n = rugosidad(x, z);
      const borde =
        -4.3 +
        ruido(x * 0.32, 8) * 2 +
        (celular ? 0 : suavizar(3, 12, x) * 1.5);
      const franja = Math.min((z - borde) * 1.5 + n * 1.2, 3.45);
      return Math.max(-9, franja, alturaIslas(islas, x, z, n));
    },
    poblar(mundo) {
      propio.poblar?.(mundo);
      mundo.actores.push(bandada(mundo, celular));
      if (!celular) {
        mundo.actores.push(
          new Ballena(mundo, -6.5, -22, 1, 13),
          new Foca(mundo, -15.7, -23.2, 0.95, 0.5),
          new Caminante(mundo, 24, -12.6, {
            escala: 0.62,
            zona: [21, -15, 27, -10],
          }),
          new Caminante(mundo, -24.6, -12.6, {
            escala: 0.62,
            zona: [-27, -15, -22, -10],
          }),
        );
      }
      paseantes(mundo, celular);
    },
  };
}

/** Orilla que sigue en una placa de hielo, cruzada por un canal angosto. */
export function orillaPlaca(
  celular: boolean,
  propio: Pick<DefinicionMundo, 'paleta' | 'poblar'>,
): DefinicionMundo {
  const monticulos: Monticulo[] = celular
    ? [
        [9, -34, 6, 8],
        [-9, -50, 7, 8],
      ]
    : [
        [-22, -24, 7, 10],
        [24, -21, 8, 12],
        [2, -31, 6, 8],
      ];
  return {
    ...marcoOrilla(celular),
    paleta: propio.paleta,
    tempanos: celular ? 10 : 22,
    altura(x, z) {
      const n = rugosidad(x, z);
      const eje = (celular ? 8.6 : 6.5) - Math.sin(x * 0.24) * 1.5 + x * 0.05;
      const d = Math.abs(z + eje) - (celular ? 1.9 : 1.6) + (n - 0.5) * 1.3;
      const placa = d > 0 ? Math.min(d * 2 + 0.3, 3.45) : d * 1.2;
      return d > 0.6 ? alturaMonticulos(monticulos, x, z, n, placa) : placa;
    },
    poblar(mundo) {
      propio.poblar?.(mundo);
      mundo.actores.push(bandada(mundo, celular));
      if (!celular) {
        mundo.actores.push(
          new Foca(mundo, -9, -13.4, 0.95, 0.9),
          new Caminante(mundo, 20, -14, {
            escala: 0.62,
            zona: [12, -17, 24, -12.5],
          }),
        );
      }
      paseantes(mundo, celular);
    },
  };
}
