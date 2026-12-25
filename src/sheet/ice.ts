import { scramble } from '../engine/core/math';

const WIDTH = 480;
const HEIGHT = 12;

const asImage = (stroke: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" shape-rendering="crispEdges"><path d="${stroke}"/></svg>`,
  )}")`;

/**
 * El perfil de hielo con el que empieza cada cambio de fondo de la ficha, en
 * dos máscaras: la silueta y la luz de su filo. Se dibuja al compilar.
 */
export function iceProfile() {
  let silhouette = '';
  let blade = '';
  let y = 6;
  for (let x = 0, i = 0; x < WIDTH; i++) {
    const width = Math.min(WIDTH - x, 4 + Math.floor(scramble(i, 3) * 9));
    const leap = [-2, -1, -1, 1, 1, 2][Math.floor(scramble(i, 8) * 6)]!;
    // Al final vuelve a la altura del comienzo: el dibujo se repite.
    y = x > WIDTH - 25 ? y + Math.trunc((6 - y) / 2) : y + leap;
    y = Math.max(1, Math.min(HEIGHT - 2, y));
    silhouette += `M${x} ${y}h${width}V${HEIGHT}h-${width}z`;
    blade += `M${x} ${y}h${width}v1h-${width}z`;
    x += width;
  }
  return { silhouette: asImage(silhouette), blade: asImage(blade) };
}
