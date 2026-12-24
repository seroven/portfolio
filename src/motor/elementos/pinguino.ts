import {
  ConeGeometry,
  CylinderGeometry,
  Group,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
} from 'three';
import { bola, caja, malla, torno } from '../nucleo/formas';
import { con, liso } from '../nucleo/materiales';

const compartir = <T extends BufferGeometry>(forma: T) => {
  forma.userData.compartida = true;
  return forma;
};

const formas = {
  cuerpo: compartir(
    torno(
      [
        [0, 0],
        [0.33, 0.05],
        [0.46, 0.36],
        [0.41, 0.74],
        [0.27, 1.02],
        [0, 1.12],
      ],
      18,
      1,
      0.92,
    ),
  ),
  panza: compartir(
    torno(
      [
        [0, 0.02],
        [0.27, 0.06],
        [0.38, 0.38],
        [0.33, 0.74],
        [0.18, 0.98],
        [0, 1.04],
      ],
      18,
      0.9,
      0.82,
    ),
  ),
  cabeza: compartir(
    torno(
      [
        [0, 0],
        [0.28, 0.05],
        [0.4, 0.27],
        [0.31, 0.51],
        [0, 0.62],
      ],
      16,
      1,
      0.95,
    ),
  ),
  pico: compartir(new ConeGeometry(0.11, 0.36, 6)),
  cola: compartir(new ConeGeometry(0.13, 0.42, 5)),
  dedo: compartir(caja(0.085, 0.07, 0.26)),
  gorro: compartir(new SphereGeometry(0.39, 14, 6, 0, 6.3, 0, 1.35)),
  borde: compartir(new TorusGeometry(0.375, 0.055, 6, 18)),
  casco: compartir(new SphereGeometry(0.44, 12, 7, 0, 6.3, 0, 1.6)),
  visera: compartir(new CylinderGeometry(0.56, 0.56, 0.07, 14)),
};

export interface Pinguino {
  grupo: Group;
  cuerpo: Group;
  cabeza: Group;
  alas: Group[];
  pies: Group[];
}

export function crearPinguino({ gorro = false } = {}): Pinguino {
  const grupo = new Group();
  const cuerpo = new Group();
  const cabeza = new Group();
  grupo.add(cuerpo);
  cuerpo.add(
    malla(formas.cuerpo, con('negro')),
    malla(formas.panza, con('blanco'), [0, 0.02, 0.13]),
    malla(formas.cola, con('negro'), [0, 0.12, -0.46], [-1.9, 0, 0]),
    cabeza,
  );

  cabeza.position.set(0, 0.99, 0.04);
  cabeza.add(malla(formas.cabeza, con('negro')));
  for (const s of [-1, 1]) {
    const giro = [0, s * 0.35, 0] as const;
    cabeza.add(
      malla(
        bola,
        liso('blanco', 3),
        [s * 0.165, 0.25, 0.235],
        giro,
        [0.15, 0.17, 0.13],
      ),
      malla(
        bola,
        liso('negro', 0),
        [s * 0.17, 0.265, 0.36],
        giro,
        [0.052, 0.08, 0.03],
      ),
    );
  }
  const alFrente = [Math.PI / 2, 0, 0] as const;
  cabeza.add(
    malla(
      bola,
      liso('blanco', 3),
      [0, 0.11, 0.22],
      [0, 0, 0],
      [0.2, 0.1, 0.16],
    ),
    malla(
      formas.pico,
      liso('naranja', 3),
      [0, 0.19, 0.49],
      alFrente,
      [1.05, 1, 0.62],
    ),
    malla(
      formas.pico,
      liso('naranja', 1),
      [0, 0.125, 0.43],
      alFrente,
      [0.8, 0.85, 0.4],
    ),
  );
  if (gorro) {
    cabeza.add(
      malla(formas.gorro, con('naranja'), [0, 0.3, -0.02]),
      malla(
        bola,
        liso('blanco', 3),
        [0, 0.72, -0.02],
        [0, 0, 0],
        [0.09, 0.09, 0.09],
      ),
      malla(formas.borde, con('blanco'), [0, 0.4, -0.02], alFrente),
    );
  }

  const alas = [-1, 1].map((s) => {
    const ala = new Group();
    ala.position.set(s * 0.38, 0.9, 0);
    ala.add(
      malla(
        bola,
        con('negro'),
        [s * 0.05, -0.33, 0],
        [0, 0, 0],
        [0.075, 0.38, 0.17],
      ),
    );
    cuerpo.add(ala);
    return ala;
  });
  const pies = [-1, 1].map((s) => {
    const pie = new Group();
    pie.position.set(s * 0.18, 0.04, 0.16);
    for (const a of [-0.5, 0, 0.5]) {
      pie.add(
        malla(
          formas.dedo,
          con('naranja'),
          [Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12],
          [0, a, 0],
        ),
      );
    }
    grupo.add(pie);
    return pie;
  });
  return { grupo, cuerpo, cabeza, alas, pies };
}

/** Casco de obra que se pone encima. */
export function ponerCasco({ grupo }: Pinguino) {
  const casco = new Group();
  casco.add(
    malla(formas.casco, con('naranja')),
    malla(formas.visera, con('naranja'), [0, 0, 0.05]),
  );
  casco.position.set(0, 1.62, 0.03);
  grupo.add(casco);
  return casco;
}

interface Pose {
  /** Inclinación y ladeo del cuerpo. */
  inclinar?: number;
  ladear?: number;
  /** Cabeza: hacia abajo y hacia el lado. */
  asentir?: number;
  mirar?: number;
  /** Apertura de las alas y cuánto aletea. */
  alas?: number;
  aleteo?: number;
  /** Momento del paso, si camina. */
  paso?: number;
}

export function aplicarPose(p: Pinguino, pose: Pose) {
  const { inclinar = 0, ladear = 0, asentir = 0, mirar = 0 } = pose;
  const { alas = 0.2, aleteo = 0, paso } = pose;
  const acostado = inclinar > 1;
  p.cuerpo.rotation.set(inclinar, 0, ladear);
  p.cabeza.rotation.set(asentir, mirar, 0);
  p.alas.forEach((ala, i) => {
    ala.rotation.z = (i ? 1 : -1) * (alas + aleteo);
  });
  p.pies.forEach((pie, i) => {
    const s = paso === undefined ? 0 : Math.sin(paso + i * Math.PI);
    pie.position.set(
      i ? 0.17 : -0.17,
      0.04 + Math.max(0, s) * 0.1,
      acostado ? -0.12 : 0.16 + s * 0.1,
    );
    pie.rotation.x = acostado ? 1.4 : 0;
  });
}

export type Gesto = 'quieto' | 'trabajar' | 'caminar' | 'cargar' | 'nadar';

/** Poses de los pingüinos que tienen un papel fijo en una escena. */
export function posar(p: Pinguino, t: number, gesto: Gesto, fase = 0) {
  const T = t + fase;
  switch (gesto) {
    case 'caminar': {
      const ladear = Math.sin(T * 9) * 0.17;
      return aplicarPose(p, {
        inclinar: -0.08,
        ladear,
        asentir: -0.1,
        mirar: -ladear * 0.6,
        alas: 0.4,
        paso: T * 9,
      });
    }
    case 'cargar':
      return aplicarPose(p, {
        inclinar: 0.04,
        ladear: Math.sin(T * 9) * 0.14,
        asentir: -0.1,
        alas: 0.3,
        paso: T * 9,
      });
    case 'trabajar':
      return aplicarPose(p, {
        inclinar: -0.08,
        asentir: 0.12,
        alas: 0.9,
        aleteo: Math.sin(T * 9) * 0.45,
      });
    case 'nadar':
      return aplicarPose(p, {
        inclinar: 1.42,
        asentir: -1.05,
        alas: 0.7,
        aleteo: Math.sin(T * 9) * 0.4,
      });
    case 'quieto': {
      const s = T % 8;
      return aplicarPose(p, {
        inclinar: -0.08,
        asentir: -0.1,
        mirar: s < 2 ? 0.6 : s < 4 ? -0.6 : 0,
        alas: s > 6 && s < 7 ? 1.6 + Math.sin(T * 14) * 0.4 : 0.2,
      });
    }
  }
}
