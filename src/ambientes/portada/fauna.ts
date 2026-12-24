import { Group, SphereGeometry } from 'three';
import { crearPinguino, posar } from '../../motor/elementos/pinguino';
import type { Taller } from '../../motor/elementos/taller';
import {
  bola,
  caja,
  cilindro,
  malla,
  sinSombra,
  triangulos,
} from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import { mezclar } from '../../motor/nucleo/matematicas';
import { puntero } from '../../motor/nucleo/puntero';
import type { NombreMaterial } from '../../motor/nucleo/paletas';
import type { Recorrido } from '../recorrido';

function crearPez(color: NombreMaterial) {
  const pez = new Group();
  pez.add(
    malla(bola, con(color), [0, 0, 0], [0, 0, 0], [0.34, 0.17, 0.1]),
    malla(
      triangulos([-0.28, 0, 0], [-0.62, 0.2, 0], [-0.62, -0.2, 0]),
      con(color),
    ),
  );
  return pez;
}

const crearBurbuja = (tono: number) =>
  sinSombra(malla(caja(1, 1, 1), liso('mar', tono)));

/** Bajo el iceberg: la bandada que guía hacia los proyectos. */
export function ponerBandada(
  { raiz, azar, animar }: Taller,
  recorrido: Recorrido,
) {
  const bandada = new Group();
  raiz.add(bandada);

  const pinguinos = Array.from({ length: 7 }, (_, i) => {
    const p = crearPinguino({ gorro: i === 0 });
    p.grupo.scale.setScalar(i ? 0.72 + azar() * 0.2 : 1);
    bandada.add(p.grupo);
    return p;
  });
  const burbujas = Array.from({ length: 26 }, (_, i) => {
    const pieza = crearBurbuja(i % 3 ? 4 : 3);
    bandada.add(pieza);
    const autor = Math.floor(azar() * 7);
    return { pieza, autor, fase: azar(), lado: 0.09 + azar() * 0.13 };
  });
  const cardumen = Array.from({ length: 16 }, (_, i) => {
    const pieza = crearPez(i % 4 ? 'hielo' : 'naranja');
    bandada.add(pieza);
    return { pieza, x: azar() * 4, y: azar() * 2.4, fase: azar() * 6 };
  });

  animar((t) => {
    bandada.visible = recorrido.paso > 4.4;
    if (!bandada.visible) return;

    pinguinos.forEach((p, i) => {
      const fila = Math.ceil(i / 2);
      const lado = i % 2 ? -1 : 1;
      const q = (t * 0.055 + 0.1) % 1;
      p.grupo.position.set(
        mezclar(-19, 21, q) - fila * 1.7,
        -27.2 -
          Math.sin(q * Math.PI) * 2.2 +
          lado * fila * 0.85 +
          Math.sin(t * 1.3 + i) * 0.2,
        -1.5 + fila * 0.2,
      );
      p.grupo.rotation.set(0, 1.57, -Math.cos(q * Math.PI) * 0.22);
      posar(p, t + i * 0.4, 'nadar');
    });
    burbujas.forEach(({ pieza, autor, fase, lado }, i) => {
      const q = (t * 0.32 + fase) % 1;
      const { x, y } = pinguinos[autor].grupo.position;
      pieza.position.set(
        x - 1 - q * 3.4 + Math.sin(t * 3 + i) * 0.12,
        y + 0.2 + q * q * 3.4,
        -1,
      );
      pieza.scale.setScalar(lado * (0.5 + q));
    });
    for (const { pieza, x, y, fase } of cardumen) {
      const q = (t * 0.03 + 0.55) % 1;
      pieza.position.set(
        mezclar(22, -24, q) + x * 1.3 - 2,
        -20.4 + y + Math.sin(t * 0.8 + fase) * 0.3,
        -3,
      );
      pieza.scale.set(-1, 1, 1);
      pieza.rotation.y = Math.sin(t * 9 + fase) * 0.3;
    }
  });
}

/** Un globo que deriva a lo lejos. */
export function ponerGlobo({ raiz, animar }: Taller) {
  const globo = new Group();
  const gajo = (Math.PI * 2) / 7;
  for (let i = 0; i < 7; i++) {
    globo.add(
      malla(
        new SphereGeometry(1.25, 4, 12, i * gajo, gajo),
        con(i % 2 ? 'blanco' : 'naranja'),
        [0, 0, 0],
        [0, 0, 0],
        [1, 1.12, 1],
      ),
    );
  }
  globo.add(
    malla(cilindro(0.62, 0.62, 0.26, 10), con('naranja'), [0, -1.28, 0]),
    malla(caja(0.46, 0.36, 0.46), con('negro'), [0, -2.05, 0]),
    malla(caja(0.05, 0.5, 0.05), liso('negro', 1), [-0.2, -1.7, 0.2]),
    malla(caja(0.05, 0.5, 0.05), liso('negro', 1), [0.2, -1.7, 0.2]),
  );
  raiz.add(globo);
  animar((t) =>
    globo.position.set(
      -17.5 + Math.sin(t * 0.11) * 1.6 - puntero.x * 0.6,
      10.4 + Math.sin(t * 0.4) * 0.35,
      -9,
    ),
  );
}

/** Burbujas, peces y un buceador alrededor del iceberg. */
export function ponerVidaMarina({ raiz, azar, animar }: Taller) {
  const burbujas = Array.from({ length: 14 }, (_, i) => {
    const pieza = crearBurbuja(i % 3 ? 3 : 4);
    raiz.add(pieza);
    const x = (azar() - 0.5) * 46;
    const avance = azar();
    const lado = 0.06 + azar() * 0.1;
    return { pieza, x, avance, lado, fase: azar() * 6 };
  });
  const peces = Array.from({ length: 6 }, (_, i) => {
    const pieza = crearPez(i % 3 ? 'hielo' : 'naranja');
    raiz.add(pieza);
    return { pieza, vuelve: i >= 4, y: azar() * 0.8 };
  });
  const buceador = crearPinguino();
  buceador.grupo.scale.setScalar(0.8);
  raiz.add(buceador.grupo);

  animar((t) => {
    for (const { pieza, x, avance, lado, fase } of burbujas) {
      const q = (t * 0.05 + avance) % 1;
      pieza.position.set(x + Math.sin(t + fase) * 0.3, -19 + q * 18.4, 1);
      pieza.scale.setScalar(lado * 1.6);
    }
    peces.forEach(({ pieza, vuelve, y }, i) => {
      const q = vuelve ? (t * 0.028 + 0.45) % 1 : (t * 0.035) % 1;
      const d = vuelve ? -1 : 1;
      pieza.position.set(
        d * mezclar(-34, 24, q) - (i % 3) * 1.1 * d,
        (vuelve ? -12.6 : -11.4) +
          Math.sin(t * 0.7 + i) * 0.35 +
          ((i % 3) - 1) * 0.8 +
          y,
        -4.6,
      );
      pieza.scale.set(d, 1, 1);
      pieza.rotation.y = Math.sin(t * 9 + i) * 0.3;
    });

    const q = (t * 0.045 + 0.35) % 1;
    const u = q / 0.62;
    const { grupo } = buceador;
    grupo.visible = q < 0.62;
    grupo.position.set(
      mezclar(-26, -10.5, u),
      -0.6 - Math.sin(u * Math.PI) * 5.5,
      -2.5,
    );
    grupo.rotation.set(0, 1.57, -Math.cos(u * Math.PI) * 0.7);
    posar(buceador, t, 'nadar');
  });
}
