import {
  MATERIALS,
  PALETTES,
  type MaterialName,
  type PaletteName,
} from '../engine/core/palettes';
import { ENVIRONMENTS, type EnvironmentName } from './base';

/*
 * Fondos en CSS que ocupan el lugar de cada escena mientras se prepara, o
 * para siempre si no hay WebGL. Van en el HTML, con los colores de la escena.
 */

const color = (palette: PaletteName, material: MaterialName, tone: number) => {
  const tones = PALETTES[palette][MATERIALS.indexOf(material) * 5 + tone];
  return `rgb(${tones
    .toArray()
    .map((v) => Math.round(v * 255))
    .join(' ')})`;
};

/** Franjas de color parejo, de arriba abajo: cada una dice dónde termina. */
const strips = (...parts: [string, number][]) => {
  let from = 0;
  const stretches = parts.map(([tone, until]) => {
    const stretch = `${tone} ${from}% ${until}%`;
    from = until;
    return stretch;
  });
  return `linear-gradient(${stretches.join(', ')})`;
};

export const coverWait = () =>
  strips(
    [color('day', 'sky', 0), 22],
    [color('day', 'sky', 1), 38],
    [color('day', 'sky', 2), 50],
    [color('day', 'sky', 3), 60],
    [color('day', 'sky', 4), 70],
    [color('day', 'sea', 0), 100],
  );

export const drillWait = () =>
  strips(
    [color('night', 'sea', 0), 62],
    [color('night', 'ice', 1), 73],
    [color('night', 'ice', 0), 100],
  );

export const cinemaWait = () => strips([color('night', 'sea', 0), 100]);

export const shoreWait = (environment: EnvironmentName) => {
  const { backdrop, shore } = ENVIRONMENTS[environment];
  const { palette } = shore(false);
  const snow = color(palette, 'snow', 3);
  return strips(
    [backdrop === 'sea' ? color(palette, 'sea', 0) : snow, 78],
    [snow, 100],
  );
};
