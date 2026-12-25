/** Un cuadro que tarda más que esto, en ms, no llega a 60 por segundo. */
const SLOW = 21;
/** A 30 por segundo, uno que tarda más que esto tampoco llega. */
const VERY_SLOW = 36;
/** Lo que se espera entre dos cuadros para ir a 30, con algo de holgura. */
const WAIT = 24;
const IN_A_ROW = 40;

/**
 * Decide a qué velocidad va una escena. Si no llega a 60 cuadros por segundo,
 * va a 30 parejos en vez de ir a saltos. Es de cada escena: que una pese no
 * frena a las demás.
 */
export class Pace {
  steady = false;
  /** Ni siquiera sostiene 30. */
  short = false;
  private slowFrames = 0;

  /** Con `passed` ms desde el último cuadro, todavía no toca dibujar. */
  wait(passed: number) {
    return this.steady && passed > 0 && passed < WAIT;
  }

  note(passed: number) {
    if (this.short) return;
    const shift = passed > (this.steady ? VERY_SLOW : SLOW) ? 1 : -0.5;
    this.slowFrames = Math.max(0, this.slowFrames + shift);
    if (this.slowFrames <= IN_A_ROW) return;
    if (this.steady) this.short = true;
    else this.steady = true;
    this.slowFrames = 0;
  }
}
