import { lerp } from '../engine/core/math';

export interface Rectangle {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Un objeto simple: las medidas de un `DOMRect` no se copian con `...`. */
export const rectangle = (e: Element): Rectangle => {
  const { left, top, width, height } = e.getBoundingClientRect();
  return { left, top, width, height };
};

const inPixels = (n: number) => `${n.toFixed(2)}px`;

/** El cuadro que se ve de un video, para dejarlo en su lugar o moverlo. */
export function photo(video: HTMLVideoElement) {
  const canvas = document.createElement('canvas');
  const { objectFit, objectPosition } = getComputedStyle(video);
  Object.assign(canvas.style, {
    display: 'block',
    width: '100%',
    height: '100%',
    imageRendering: 'auto',
    objectFit,
    objectPosition,
  });
  const copyTo = () => {
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    if (canvas.width !== video.videoWidth) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }
    canvas.getContext('2d')?.drawImage(video, 0, 0);
  };
  copyTo();
  return { canvas, copyTo };
}

function create(className: string) {
  const piece = document.createElement('div');
  piece.className = className;
  piece.setAttribute('aria-hidden', 'true');
  document.body.append(piece);
  return piece;
}

/**
 * La aplicación en vuelo entre dos ventanas. Es una copia del video cuadro a
 * cuadro: el original ya está en su lugar y no se corta.
 */
export function createFilm(video: HTMLVideoElement | null) {
  const piece = create('traveling-film');
  const copyDoc = video && photo(video);
  if (copyDoc) piece.append(copyDoc.canvas);
  return {
    put({ left, top, width, height }: Rectangle, opacityValue = 1) {
      Object.assign(piece.style, {
        left: inPixels(left),
        top: inPixels(top),
        width: inPixels(width),
        height: inPixels(height),
        opacity: String(opacityValue),
      });
      copyDoc?.copyTo();
    },
    remove: () => piece.remove(),
  };
}

export const between = (a: Rectangle, b: Rectangle, k: number): Rectangle => ({
  left: lerp(a.left, b.left, k),
  top: lerp(a.top, b.top, k),
  width: lerp(a.width, b.width, k),
  height: lerp(a.height, b.height, k),
});

/**
 * El nombre del proyecto, que va del título `a` al `b` y cambia de tamaño y de
 * color por el camino. `run` es cuánto está bajada ahora la página de `b`.
 */
export function createHeading(a: HTMLElement, b: HTMLElement) {
  const stylingA = getComputedStyle(a);
  const stylingB = getComputedStyle(b);
  const letterA = parseFloat(stylingA.fontSize);
  const letterB = parseFloat(stylingB.fontSize);
  const colorA = stylingA.color;
  const colorB = stylingB.color;
  const center = ({ left, top, height }: Rectangle) => ({
    x: left,
    y: top + height / 2,
  });
  const from = center(rectangle(a));

  const piece = create('traveling-title');
  piece.textContent = b.textContent.trim();
  piece.translate = false;
  piece.style.fontSize = `${letterB}px`;
  a.style.visibility = b.style.visibility = 'hidden';
  return {
    put(k: number, run = 0) {
      const until = center(rectangle(b));
      const scale = lerp(letterA, letterB, k) / letterB;
      const x = lerp(from.x, until.x, k);
      const y = lerp(from.y, until.y - run, k) - (letterB / 2) * scale;
      piece.style.transform = `translate(${inPixels(x)}, ${inPixels(y)}) scale(${scale.toFixed(4)})`;
      piece.style.color = k > 0.42 ? colorB : colorA;
    },
    remove() {
      piece.remove();
      a.style.visibility = b.style.visibility = '';
    },
  };
}
