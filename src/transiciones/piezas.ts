import { mezclar } from '../motor/nucleo/matematicas';

export interface Rectangulo {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Un objeto simple: las medidas de un `DOMRect` no se copian con `...`. */
export const rectangulo = (e: Element): Rectangulo => {
  const { left, top, width, height } = e.getBoundingClientRect();
  return { left, top, width, height };
};

const enPixeles = (n: number) => `${n.toFixed(2)}px`;

/** El cuadro que se ve de un video, para dejarlo en su lugar o moverlo. */
export function foto(video: HTMLVideoElement) {
  const lienzo = document.createElement('canvas');
  const { objectFit, objectPosition } = getComputedStyle(video);
  Object.assign(lienzo.style, {
    display: 'block',
    width: '100%',
    height: '100%',
    imageRendering: 'auto',
    objectFit,
    objectPosition,
  });
  const copiar = () => {
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    if (lienzo.width !== video.videoWidth) {
      lienzo.width = video.videoWidth;
      lienzo.height = video.videoHeight;
    }
    lienzo.getContext('2d')?.drawImage(video, 0, 0);
  };
  copiar();
  return { lienzo, copiar };
}

function crear(clase: string) {
  const pieza = document.createElement('div');
  pieza.className = clase;
  pieza.setAttribute('aria-hidden', 'true');
  document.body.append(pieza);
  return pieza;
}

/**
 * La aplicación en vuelo entre dos ventanas. Es una copia del video cuadro a
 * cuadro: el original ya está en su lugar y no se corta.
 */
export function crearPelicula(video: HTMLVideoElement | null) {
  const pieza = crear('pelicula-viajera');
  const copia = video && foto(video);
  if (copia) pieza.append(copia.lienzo);
  return {
    poner({ left, top, width, height }: Rectangulo, opacidad = 1) {
      Object.assign(pieza.style, {
        left: enPixeles(left),
        top: enPixeles(top),
        width: enPixeles(width),
        height: enPixeles(height),
        opacity: String(opacidad),
      });
      copia?.copiar();
    },
    quitar: () => pieza.remove(),
  };
}

export const entre = (a: Rectangulo, b: Rectangulo, k: number): Rectangulo => ({
  left: mezclar(a.left, b.left, k),
  top: mezclar(a.top, b.top, k),
  width: mezclar(a.width, b.width, k),
  height: mezclar(a.height, b.height, k),
});

/**
 * El nombre del proyecto, que va del título `a` al `b` y cambia de tamaño y de
 * color por el camino. `correr` es cuánto está bajada ahora la página de `b`.
 */
export function crearTitulo(a: HTMLElement, b: HTMLElement) {
  const estiloA = getComputedStyle(a);
  const estiloB = getComputedStyle(b);
  const letraA = parseFloat(estiloA.fontSize);
  const letraB = parseFloat(estiloB.fontSize);
  const colorA = estiloA.color;
  const colorB = estiloB.color;
  const centro = ({ left, top, height }: Rectangulo) => ({
    x: left,
    y: top + height / 2,
  });
  const desde = centro(rectangulo(a));

  const pieza = crear('titulo-viajero');
  pieza.textContent = b.textContent.trim();
  pieza.translate = false;
  pieza.style.fontSize = `${letraB}px`;
  a.style.visibility = b.style.visibility = 'hidden';
  return {
    poner(k: number, correr = 0) {
      const hasta = centro(rectangulo(b));
      const escala = mezclar(letraA, letraB, k) / letraB;
      const x = mezclar(desde.x, hasta.x, k);
      const y = mezclar(desde.y, hasta.y - correr, k) - (letraB / 2) * escala;
      pieza.style.transform = `translate(${enPixeles(x)}, ${enPixeles(y)}) scale(${escala.toFixed(4)})`;
      pieza.style.color = k > 0.42 ? colorB : colorA;
    },
    quitar() {
      pieza.remove();
      a.style.visibility = b.style.visibility = '';
    },
  };
}
