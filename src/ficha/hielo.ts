import { revolver } from '../motor/nucleo/matematicas';

const ANCHO = 480;
const ALTO = 12;

const comoImagen = (trazo: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ANCHO}" height="${ALTO}" shape-rendering="crispEdges"><path d="${trazo}"/></svg>`,
  )}")`;

/**
 * El perfil de hielo con el que empieza cada cambio de fondo de la ficha, en
 * dos máscaras: la silueta y la luz de su filo. Se dibuja al compilar.
 */
export function perfilDeHielo() {
  let silueta = '';
  let filo = '';
  let y = 6;
  for (let x = 0, i = 0; x < ANCHO; i++) {
    const ancho = Math.min(ANCHO - x, 4 + Math.floor(revolver(i, 3) * 9));
    const salto = [-2, -1, -1, 1, 1, 2][Math.floor(revolver(i, 8) * 6)]!;
    // Al final vuelve a la altura del comienzo: el dibujo se repite.
    y = x > ANCHO - 25 ? y + Math.trunc((6 - y) / 2) : y + salto;
    y = Math.max(1, Math.min(ALTO - 2, y));
    silueta += `M${x} ${y}h${ancho}V${ALTO}h-${ancho}z`;
    filo += `M${x} ${y}h${ancho}v1h-${ancho}z`;
    x += ancho;
  }
  return { silueta: comoImagen(silueta), filo: comoImagen(filo) };
}
