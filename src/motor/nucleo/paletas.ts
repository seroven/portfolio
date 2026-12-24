import { Vector3 } from 'three';

/** El orden es el índice que usan los sombreadores: no cambiarlo. */
export const MATERIALES = [
  'nieve',
  'hielo',
  'roca',
  'naranja',
  'negro',
  'blanco',
  'mar',
  'calido',
  'cielo',
  'aurora',
] as const;
export type NombreMaterial = (typeof MATERIALES)[number];

/** Cinco tonos por material, de oscuro a claro. */
type Tonos = Record<NombreMaterial, string>;

const dia: Tonos = {
  nieve: '5f93ad 8fbfce c4dee2 e9f1ec fffdf4',
  hielo: '1f4a66 3a7391 5f93ad 8fbfce c4dee2',
  roca: '0f1c2e 23384c 3f586b 6a8390 9db3b8',
  naranja: '6f221d b5361c f05a22 ff8a3c ffc27a',
  negro: '0a1422 14263a 1c3347 31506a 5a7f95',
  blanco: '8fbfce c4dee2 e9f1ec fffdf4 fffdf4',
  mar: '102740 143049 1b4059 2b6179 8fbfce',
  calido: 'b5361c f05a22 ff8a3c ffc27a fff0c8',
  cielo: '93c4d6 b4d7df d3e6e4 f1ead8 ffd7a6',
  aurora: '102740 143049 1b4059 2b6179 8fbfce',
};

const atardecer: Tonos = {
  nieve: 'a85a55 d08a6c f0bd92 fbdcb4 fff3dc',
  hielo: '5e2c3a 84404a a85a55 d08a6c f0bd92',
  roca: '2a1626 45243a 6b3f4c 966062 c08e80',
  naranja: '6f1a1d a82a22 e0452a ff7a3c ffc27a',
  negro: '1c0f1e 2c182c 40243a 6b3f4c 966062',
  blanco: 'd08a6c f0bd92 fbdcb4 fff3dc fff3dc',
  mar: '5a2a33 663038 78393c 9a5048 f0bd92',
  calido: 'b5361c f05a22 ff8a3c ffc27a fff0c8',
  cielo: '93c4d6 b4d7df d3e6e4 f1ead8 ffd7a6',
  aurora: '102740 143049 1b4059 2b6179 8fbfce',
};

const noche: Tonos = {
  nieve: '1c3a5e 27507a 3a6b94 5a8fb0 a5d2d8',
  hielo: '0f2340 17335a 1c3a5e 27507a 3a6b94',
  roca: '0a1224 101d36 1a2f4c 2b4866 43698a',
  naranja: '4a1a26 7d2a24 c9482a f27a38 ffc27a',
  negro: '060b18 0a1224 101d36 23406a 3a6b94',
  blanco: '27507a 3a6b94 7fb0c6 c4dee2 e9f1ec',
  mar: '081227 0b1a33 102544 17335a 5a8fb0',
  calido: '7d2a24 c9482a f27a38 ffc27a fff0c8',
  cielo: '93c4d6 b4d7df d3e6e4 f1ead8 ffd7a6',
  aurora: '0b1a33 0f3a4a 1a6a68 3aa88a 9be8bc',
};

const ventisca: Tonos = {
  nieve: '6a6f8e 9a9fba c3c7d8 dfe1ea f7f5f2',
  hielo: '343a58 4e5577 6a6f8e 9a9fba c3c7d8',
  roca: '1a1d30 2f3450 4d5270 757a97 a3a7bd',
  naranja: '6f221d b5361c f05a22 ff8a3c ffc27a',
  negro: '10121f 1b1e31 2a2e47 454b69 6f7592',
  blanco: '9a9fba c3c7d8 dfe1ea f7f5f2 f7f5f2',
  mar: '2b2f4a 363b5a 454b6c 62688a a9adc6',
  calido: 'b5361c f05a22 ff8a3c ffc27a fff0c8',
  cielo: '93c4d6 b4d7df d3e6e4 f1ead8 ffd7a6',
  aurora: '2b2f4a 363b5a 454b6c 62688a a9adc6',
};

const aVectores = (tonos: Tonos) =>
  MATERIALES.flatMap((material) =>
    tonos[material]
      .split(' ')
      .map(
        (hex) =>
          new Vector3(
            ...[0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255),
          ),
      ),
  );

export const PALETAS = {
  dia: aVectores(dia),
  atardecer: aVectores(atardecer),
  noche: aVectores(noche),
  ventisca: aVectores(ventisca),
};
export type NombrePaleta = keyof typeof PALETAS;
