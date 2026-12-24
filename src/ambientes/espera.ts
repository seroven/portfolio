import {
  MATERIALES,
  PALETAS,
  type NombreMaterial,
  type NombrePaleta,
} from '../motor/nucleo/paletas';
import { AMBIENTES, type NombreAmbiente } from './base';

/*
 * Fondos en CSS que ocupan el lugar de cada escena mientras se prepara, o
 * para siempre si no hay WebGL. Van en el HTML, con los colores de la escena.
 */

const color = (
  paleta: NombrePaleta,
  material: NombreMaterial,
  tono: number,
) => {
  const tonos = PALETAS[paleta][MATERIALES.indexOf(material) * 5 + tono];
  return `rgb(${tonos
    .toArray()
    .map((v) => Math.round(v * 255))
    .join(' ')})`;
};

/** Franjas de color parejo, de arriba abajo: cada una dice dónde termina. */
const franjas = (...partes: [string, number][]) => {
  let desde = 0;
  const tramos = partes.map(([tono, hasta]) => {
    const tramo = `${tono} ${desde}% ${hasta}%`;
    desde = hasta;
    return tramo;
  });
  return `linear-gradient(${tramos.join(', ')})`;
};

export const esperaPortada = () =>
  franjas(
    [color('dia', 'cielo', 0), 22],
    [color('dia', 'cielo', 1), 38],
    [color('dia', 'cielo', 2), 50],
    [color('dia', 'cielo', 3), 60],
    [color('dia', 'cielo', 4), 70],
    [color('dia', 'mar', 0), 100],
  );

export const esperaPerforacion = () =>
  franjas(
    [color('noche', 'cielo', 0), 62],
    [color('noche', 'hielo', 1), 73],
    [color('noche', 'hielo', 0), 100],
  );

export const esperaCine = () => franjas([color('noche', 'mar', 0), 100]);

export const esperaOrilla = (ambiente: NombreAmbiente) => {
  const { fondo, orilla } = AMBIENTES[ambiente];
  const { paleta } = orilla(false);
  const nieve = color(paleta, 'nieve', 3);
  return franjas(
    [fondo === 'mar' ? color(paleta, 'mar', 0) : nieve, 78],
    [nieve, 100],
  );
};
