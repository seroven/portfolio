import { Group } from 'three';
import { Aves, Ballena, Foca } from '../motor/elementos/animales';
import { ponerCabana, ponerFaro, ponerTicket } from '../motor/elementos/ayuda';
import { Caminante } from '../motor/elementos/caminante';
import { Fila } from '../motor/elementos/fila';
import { crearNota } from '../motor/elementos/nota';
import { ponerCasco } from '../motor/elementos/pinguino';
import { crearRobot } from '../motor/elementos/robot';
import { Taller } from '../motor/elementos/taller';
import { Ventisca } from '../motor/elementos/ventisca';
import { con } from '../motor/nucleo/materiales';
import type { DefinicionMundo, Mundo } from '../motor/nucleo/mundo';
import type { NombrePaleta } from '../motor/nucleo/paletas';
import { PIEZAS, type NombrePieza } from '../ambientes/mapa/piezas';

type Poner = (mundo: Mundo, taller: Taller) => void;

/** Cada elemento, solo sobre una placa de hielo con agua alrededor. */
const elementos: Record<string, Poner> = {
  'Pingüino: gestos': (_mundo, { pinguino }) => {
    pinguino(-4.5, 0, 0, 1.4, 'quieto', 0);
    pinguino(-2.2, 0, 0, 1.4, 'caminar', 0.5);
    pinguino(0, 0, 0, 1.4, 'trabajar', 0, { gorro: true });
    pinguino(2.2, 0, 0, 1.4, 'cargar', -0.5, { carga: 'naranja' });
    ponerTicket(pinguino(4.5, 0, 0, 1.4, 'cargar', 0));
    ponerCasco(pinguino(0, 0, 3, 1.4, 'quieto', 0));
  },
  'Pingüino: paseo y nado': (mundo) => {
    for (const x of [-3, 0, 3]) {
      mundo.actores.push(
        new Caminante(mundo, x, 0, { zona: [-9, -7, 9, 7], nada: true }),
      );
    }
  },
  Foca: (mundo) => {
    mundo.actores.push(new Foca(mundo, 0, 0, 1.8));
  },
  Aves: (mundo) => {
    const ruta = { alto: 3, duracion: 8 };
    mundo.actores.push(
      new Aves(mundo, 5, { desde: [-12, 0], hasta: [12, -2], ...ruta }),
    );
  },
  Ballena: (mundo) => {
    mundo.actores.push(new Ballena(mundo, 0, 7.5, 1, 6));
  },
  Faro: (_mundo, { raiz, animar }) => ponerFaro(raiz, animar),
  Cabaña: (_mundo, { raiz, animar }) => ponerCabana(raiz, animar),
  'Fila con tickets': (mundo) => {
    const z = () => 0;
    mundo.actores.push(new Fila(mundo, 5, { desde: -6, hasta: 6, z }));
  },
  Robot: (_mundo, { raiz, animar }) => {
    const robot = crearRobot();
    robot.scale.setScalar(2);
    raiz.add(robot);
    animar((t) => (robot.rotation.y = Math.sin(t * 0.7) * 0.6));
  },
  Nota: (_mundo, { agrupar }) => {
    const nota = agrupar(0, 1, 0);
    nota.scale.setScalar(3);
    nota.add(crearNota(con('naranja')));
  },
  Ventisca: (mundo) => {
    mundo.actores.push(new Ventisca(mundo, 60, [-14, -10, 14, 10]));
  },
};

for (const [nombre, poner] of Object.entries(PIEZAS)) {
  elementos[`Isla: ${nombre as NombrePieza}`] = (_mundo, taller) =>
    poner(taller);
}

export const ELEMENTOS = elementos;

const PISO = 1.26;

export function definirElemento(
  nombre: string,
  paleta: NombrePaleta,
): DefinicionMundo {
  return {
    paleta,
    x0: -16,
    z0: -16,
    nx: 64,
    nz: 64,
    tempanos: 8,
    lisura: 0.05,
    altura: (x, z) => {
      const orilla = 1 - Math.hypot(x / 8, z / 5);
      return Math.max(-9, Math.min(orilla * 9, 3.45));
    },
    encuadrar: ({ ancho, alto }) => ({
      escala: Math.min(ancho / 20, alto / 14),
      x: 0,
      z: -1,
    }),
    poblar(mundo) {
      const raiz = new Group();
      raiz.position.y = PISO;
      mundo.agregar(raiz);
      const taller = new Taller(raiz, mundo.azar);
      elementos[nombre]?.(mundo, taller);
      mundo.actores.push(taller);
    },
  };
}
