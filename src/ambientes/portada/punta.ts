import {
  ExtrudeGeometry,
  Group,
  Shape,
  Vector2,
  type Mesh,
  type Object3D,
} from 'three';
import { caja, cilindro, malla } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import {
  limitar,
  mezclar,
  rebotar,
  suavizar,
} from '../../motor/nucleo/matematicas';
import type { Taller } from '../../motor/elementos/taller';
import type { Recorrido } from '../recorrido';

/** Hace aparecer una pieza con un rebote cuando la cámara llega a `desde`. */
type Brotar = <T extends Object3D>(
  pieza: T,
  desde: number,
  escala?: number,
) => T;

/** El teléfono gigante: lista, gráfico y conversación. */
function ponerTelefono({ agrupar, animar }: Taller, recorrido: Recorrido) {
  const telefono = agrupar(2.5, 1.75, -1.6);
  telefono.rotation.set(-0.1, -0.12, 0.04);
  telefono.add(
    malla(caja(2.2, 3.5, 0.3), con('negro')),
    malla(caja(1.92, 3, 0.05), liso('blanco', 3), [0, 0, 0.16]),
    malla(caja(1.92, 0.55, 0.06), liso('hielo', 1), [0, 1.22, 0.17]),
  );
  for (let i = 0; i < 3; i++) {
    telefono.add(
      malla(caja(0.34, 0.34, 0.06), liso('hielo', 2), [
        -0.68,
        0.55 - i * 0.55,
        0.18,
      ]),
      malla(caja(0.95, 0.13, 0.06), liso('hielo', 3), [
        0.1,
        0.62 - i * 0.55,
        0.18,
      ]),
      malla(caja(0.65, 0.1, 0.06), liso('nieve', 2), [
        -0.05,
        0.42 - i * 0.55,
        0.18,
      ]),
    );
  }
  const boton = malla(
    caja(1.5, 0.36, 0.07),
    liso('naranja', 2),
    [0, -1.16, 0.19],
  );
  telefono.add(boton);
  const lista = telefono.children.slice(3, -1);
  const pantallas = [new Group(), new Group()];
  pantallas.forEach((pieza) => telefono.add(pieza));
  [0.5, 0.95, 0.7, 1.25, 1].forEach((h, i) => {
    const pieza = malla(
      caja(0.22, h, 0.06),
      liso(i === 3 ? 'naranja' : 'hielo', 2),
      [-0.66 + i * 0.33, -0.75 + h / 2, 0.19],
    );
    pantallas[0].add(pieza);
  });
  pantallas[0].add(
    malla(caja(1.1, 0.13, 0.06), liso('hielo', 3), [-0.2, 0.72, 0.19]),
    malla(caja(1.6, 0.05, 0.06), liso('hielo', 1), [0, -0.8, 0.19]),
  );
  (
    [
      [-0.3, 0.5, 'hielo', 1],
      [0.32, 0.05, 'naranja', 0.9],
      [-0.3, -0.4, 'hielo', 1.1],
    ] as const
  ).forEach(([x, y, color, w]) =>
    pantallas[1].add(
      malla(caja(w, 0.3, 0.06), liso(color, color === 'naranja' ? 2 : 3), [
        x,
        y,
        0.19,
      ]),
    ),
  );
  animar((t) => {
    const k = recorrido.paso > 0.45 ? Math.floor(t / 2.4) % 3 : 0;
    lista.forEach((pieza) => (pieza.visible = k === 0));
    pantallas.forEach((pieza, i) => (pieza.visible = k === i + 1));
  });
  animar((t) => {
    boton.material = liso('naranja', Math.sin(t * 2.5) > 0 ? 3 : 2);
  });
}

/** Ventana de escritorio con tarjetas. */
function ponerVentana({ agrupar, animar }: Taller, brotar: Brotar) {
  const ventana = brotar(agrupar(4.75, 0, -2.5, -0.22), 0.42);
  ventana.add(
    malla(caja(2.1, 2.5, 0.22), con('negro'), [0, 1.45, 0]),
    malla(caja(1.9, 2.06, 0.06), liso('blanco', 3), [0, 1.35, 0.11]),
    malla(caja(0.46, 2.06, 0.06), liso('hielo', 1), [-0.72, 1.35, 0.13]),
    malla(caja(0.3, 0.5, 0.3), con('negro'), [0, 0.1, 0]),
    malla(caja(1.1, 0.1, 0.6), con('negro'), [0, 0.05, 0]),
  );
  for (let i = 0; i < 3; i++)
    ventana.add(
      malla(caja(0.12, 0.12, 0.05), liso(i ? 'calido' : 'naranja', 3), [
        -0.85 + i * 0.2,
        2.54,
        0.12,
      ]),
      malla(caja(0.28, 0.08, 0.05), liso('hielo', 3), [
        -0.72,
        2.05 - i * 0.28,
        0.17,
      ]),
    );
  const tarjetas = [0, 1, 2, 3].map((i) => {
    const pieza = malla(
      caja(0.5, 0.62, 0.05),
      liso(i === 1 ? 'naranja' : 'hielo', 3),
      [-0.12 + (i % 2) * 0.6, 1.82 - Math.floor(i / 2) * 0.78, 0.15],
    );
    ventana.add(pieza);
    return pieza;
  });
  animar((t) =>
    tarjetas.forEach((pieza, i) => {
      const u = (t * 0.55 - i * 0.12) % 2.4;
      pieza.scale.setScalar(
        u > 0 && u < 0.3 ? 1 - 0.3 * Math.sin((u / 0.3) * Math.PI) : 1,
      );
    }),
  );
}

/** Botón, interruptor, colores, control y cursor, flotando alrededor. */
function ponerPiezasSueltas({ agrupar, animar }: Taller, brotar: Brotar) {
  const flotar = (pieza: Group, fase: number) => {
    const y = pieza.position.y;
    animar((t) => {
      pieza.position.y = y + Math.sin(t * 1.2 + fase) * 0.12;
      pieza.rotation.z = Math.sin(t * 0.8 + fase) * 0.05;
    });
  };
  const boton = brotar(agrupar(0.2, 3.95, -1.7), 0.5);
  boton.add(
    malla(caja(1.5, 0.52, 0.18), con('negro')),
    malla(caja(1.36, 0.38, 0.06), liso('naranja', 2), [0, 0, 0.09]),
    malla(caja(0.8, 0.1, 0.05), liso('blanco', 4), [0, 0, 0.14]),
  );
  flotar(boton, 0);
  const interruptor = brotar(agrupar(4.5, 3.55, -1.7), 0.56);
  interruptor.add(
    malla(caja(1.05, 0.54, 0.18), con('negro')),
    malla(caja(0.92, 0.4, 0.06), liso('hielo', 1), [0, 0, 0.09]),
  );
  const perilla = malla(caja(0.32, 0.32, 0.1), liso('blanco', 4), [0, 0, 0.15]);
  interruptor.add(perilla);
  flotar(interruptor, 2);
  animar(
    (t) =>
      (perilla.position.x = mezclar(
        -0.24,
        0.24,
        suavizar(0.35, 0.65, Math.abs(((t * 0.4) % 2) - 1)),
      )),
  );
  const colores = brotar(agrupar(2.5, 4.35, -1.7), 0.62);
  (['naranja', 'calido', 'hielo', 'mar'] as const).forEach((color, i) =>
    colores.add(
      malla(caja(0.4, 0.4, 0.16), con(color), [-0.69 + i * 0.46, 0, 0]),
    ),
  );
  colores.add(malla(caja(1.95, 0.52, 0.08), con('blanco'), [0, 0, -0.08]));
  flotar(colores, 4);
  const control = brotar(agrupar(-0.1, 3, -1.2), 0.68);
  control.add(malla(caja(1.25, 0.1, 0.1), con('negro')));
  const tirador = malla(caja(0.2, 0.34, 0.2), con('naranja'));
  control.add(tirador);
  flotar(control, 1);
  animar((t) => (tirador.position.x = Math.sin(t * 0.9) * 0.48));
  const cursor = brotar(agrupar(3.2, 1.2, -0.9), 0.74);
  const contorno = new Shape(
    [
      [0, 0],
      [0, -0.82],
      [0.2, -0.64],
      [0.34, -0.94],
      [0.48, -0.87],
      [0.35, -0.58],
      [0.6, -0.56],
    ].map((p) => new Vector2(...p)),
  );
  const flecha = new ExtrudeGeometry(contorno, {
    depth: 0.1,
    bevelEnabled: false,
  });
  cursor.add(
    malla(flecha, con('blanco')),
    malla(
      flecha,
      liso('negro', 0),
      [-0.07, 0.1, -0.06],
      [0, 0, 0],
      [1.22, 1.22, 1],
    ),
  );
  animar((t) => {
    const u = (t * 0.32) % 1;
    const paradas = [
      [3.05, 0.85],
      [0.45, 3.8],
      [4.55, 3.4],
      [3.05, 0.85],
    ];
    const k = Math.min(2, Math.floor(u * 3));
    const f = suavizar(0.25, 0.85, u * 3 - k);
    cursor.position.set(
      mezclar(paradas[k][0], paradas[k + 1][0], f),
      mezclar(paradas[k][1], paradas[k + 1][1], f),
      -0.85,
    );
  });
}

/** Latas de pintura, andamio, trabajadores y ventanas en el hielo. */
function ponerObra(taller: Taller, brotar: Brotar) {
  const { agrupar, animar, pinguino } = taller;
  (
    [
      ['naranja', 4.35],
      ['calido', 4.78],
      ['hielo', 5.2],
    ] as const
  ).forEach(([color, x], i) => {
    const pieza = brotar(agrupar(x, 0, -0.55 + (i % 2) * 0.2), 0.52 + i * 0.05);
    pieza.add(
      malla(cilindro(0.19, 0.34), con('blanco'), [0, 0.17, 0]),
      malla(cilindro(0.17, 0.05), liso(color, 2), [0, 0.36, 0]),
    );
  });
  const andamio = brotar(agrupar(1.05, 0, -1.75), 0.46);
  for (const x of [-0.42, 0.42])
    andamio.add(malla(caja(0.09, 2.35, 0.09), con('roca'), [x, 1.17, 0]));
  for (let i = 0; i < 6; i++)
    andamio.add(
      malla(caja(0.84, 0.07, 0.09), con('roca'), [0, 0.3 + i * 0.38, 0]),
    );
  andamio.add(malla(caja(1.25, 0.12, 0.8), con('calido'), [0, 2.35, 0.1]));
  const pintor = pinguino(1.02, 0, -1.6, 0.66, 'trabajar', 0.95);
  pintor.grupo.position.y = 2.42;
  brotar(pintor.grupo, 0.6, 0.66);
  brotar(
    pinguino(-3, 0, -0.12, 0.7, 'cargar', 0, {
      ruta: [-5.4, -0.6],
      carga: 'naranja',
    }).grupo,
    0.4,
    0.7,
  );
  brotar(pinguino(5.35, 0, -1.05, 0.62, 'quieto', -1).grupo, 0.66, 0.62);
  for (const [x, k] of [
    [-4.3, 5],
    [-2.2, 5],
    [-3.2, 7],
    [-1.4, 8],
    [-3.9, 9],
    [-2.6, 11],
  ]) {
    const q = (k - 4) / 13;
    const pieza = agrupar(
      x,
      k * 0.42 + 0.2 - 1.68,
      mezclar(-0.5, -2.2, q) + 0.06,
    );
    brotar(pieza, 0.3 + k * 0.035);
    const vidrio = malla(
      caja(0.4, 0.24, 0.06),
      liso('calido', 4),
      [0, 0, 0.04],
    );
    pieza.add(malla(caja(0.52, 0.36, 0.08), con('negro')), vidrio);

    animar(
      (t) =>
        (vidrio.material = liso(
          'calido',
          Math.floor(t * 0.35 + x * 3) % 5 ? 4 : 3,
        )),
    );
  }
}

/** Guirnalda de luces hasta la cima. */
function ponerLuces(taller: Taller, brotar: Brotar) {
  const { agrupar, animar } = taller;
  const focos: Mesh[] = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const x = mezclar(-2.4, 2.2, u);
    const y = mezclar(5.47, 3.67, u) - Math.sin(u * Math.PI) * 1.15;
    const pieza = agrupar(x, y, -2);
    brotar(pieza, 0.36 + u * 0.3);
    const foco = malla(
      caja(0.2, 0.24, 0.2),
      liso(i % 2 ? 'calido' : 'naranja', i % 2 ? 4 : 3),
    );
    pieza.add(
      foco,
      malla(
        caja(0.5, 0.05, 0.05),
        liso('negro', 1),
        [0.02, 0.16, 0],
        [0, 0, (u - 0.72) * 1.1],
      ),
    );
    focos.push(foco);
  }
  animar((t) =>
    focos.forEach(
      (pieza, i) =>
        (pieza.material = liso(
          i % 2 ? 'calido' : 'naranja',
          (Math.floor(t * 1.6) + i) % 3 ? 4 : 3,
        )),
    ),
  );
}

/** La punta del iceberg: un taller de interfaces que se arma al acercarse. */
export function ponerPunta(taller: Taller, recorrido: Recorrido) {
  const { animar, pinguino } = taller;
  const brotar: Brotar = (pieza, desde, escala = 1) => {
    animar(() => {
      const q = limitar((recorrido.paso - desde) / 0.2);
      pieza.visible = q > 0;
      pieza.scale.setScalar(Math.max(0.001, rebotar(q) * escala));
    });
    return pieza;
  };
  ponerTelefono(taller, recorrido);
  ponerVentana(taller, brotar);
  ponerPiezasSueltas(taller, brotar);
  ponerObra(taller, brotar);
  ponerLuces(taller, brotar);
  pinguino(0.8, 0, -0.6, 0.95, 'trabajar', 0.9);
  const vigia = pinguino(-2.9, 0, -2.9, 0.85, 'quieto', 0.5, { gorro: true });
  vigia.grupo.position.y = 17 * 0.42 - 1.68;
}
