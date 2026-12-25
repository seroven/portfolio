/** Un cuadro que tarda más que esto, en segundos, no adelanta de golpe. */
const MAX_DT = 0.04;
/** En un equipo muy lento no se alarga más que esto: salta al final. */
const MAX_TIMES = 2.5;

interface Movement {
  /** Deja todo en su sitio final. Corre una sola vez, aunque se interrumpa. */
  finishUp(): void;
}

let current: Movement | null = null;

/** Lleva el movimiento en curso a su final, ahora mismo. */
export function finishMovement() {
  const movement = current;
  current = null;
  movement?.finishUp();
}

/** Llama a `step` en cada cuadro, de 0 a 1. Solo hay un movimiento a la vez. */
export function move(
  seconds: number,
  step: (k: number) => void,
  finishUp: () => void,
) {
  finishMovement();
  const movement = (current = { finishUp });
  let k = 0;
  let previous = 0;
  let start = 0;
  const advance = (now: number) => {
    if (current !== movement) return;
    start ||= now;
    const dt = previous ? (now - previous) / 1000 : 0;
    k = Math.min(1, k + Math.min(MAX_DT, dt) / seconds);
    if (now - start > seconds * MAX_TIMES * 1000) k = 1;
    previous = now;
    step(k);
    requestAnimationFrame(
      k < 1
        ? advance
        : () => {
            if (current === movement) finishMovement();
          },
    );
  };
  step(0);
  requestAnimationFrame(advance);
}

/** Entrada y salida lentas. */
export const soft = (k: number) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
