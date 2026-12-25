/** Un cuadro que tarda más que esto, en segundos, no adelanta de golpe. */
const DT_MAXIMO = 0.04;
/** En un equipo muy lento no se alarga más que esto: salta al final. */
const VECES_MAXIMO = 2.5;

interface Movimiento {
  /** Deja todo en su sitio final. Corre una sola vez, aunque se interrumpa. */
  terminar(): void;
}

let actual: Movimiento | null = null;

/** Lleva el movimiento en curso a su final, ahora mismo. */
export function terminarMovimiento() {
  const movimiento = actual;
  actual = null;
  movimiento?.terminar();
}

/** Llama a `paso` en cada cuadro, de 0 a 1. Solo hay un movimiento a la vez. */
export function mover(
  segundos: number,
  paso: (k: number) => void,
  terminar: () => void,
) {
  terminarMovimiento();
  const movimiento = (actual = { terminar });
  let k = 0;
  let anterior = 0;
  let inicio = 0;
  const avanzar = (ahora: number) => {
    if (actual !== movimiento) return;
    inicio ||= ahora;
    const dt = anterior ? (ahora - anterior) / 1000 : 0;
    k = Math.min(1, k + Math.min(DT_MAXIMO, dt) / segundos);
    if (ahora - inicio > segundos * VECES_MAXIMO * 1000) k = 1;
    anterior = ahora;
    paso(k);
    requestAnimationFrame(
      k < 1
        ? avanzar
        : () => {
            if (actual === movimiento) terminarMovimiento();
          },
    );
  };
  paso(0);
  requestAnimationFrame(avanzar);
}

/** Entrada y salida lentas. */
export const suave = (k: number) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
