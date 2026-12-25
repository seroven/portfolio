/** Un cuadro que tarda más que esto, en ms, no llega a 60 por segundo. */
const LENTO = 21;
/** A 30 por segundo, uno que tarda más que esto tampoco llega. */
const MUY_LENTO = 36;
/** Lo que se espera entre dos cuadros para ir a 30, con algo de holgura. */
const ESPERA = 24;
const SEGUIDOS = 40;

/**
 * Decide a qué velocidad va una escena. Si no llega a 60 cuadros por segundo,
 * va a 30 parejos en vez de ir a saltos. Es de cada escena: que una pese no
 * frena a las demás.
 */
export class Ritmo {
  parejo = false;
  /** Ni siquiera sostiene 30. */
  corto = false;
  private lentos = 0;

  /** Con `pasaron` ms desde el último cuadro, todavía no toca dibujar. */
  espera(pasaron: number) {
    return this.parejo && pasaron > 0 && pasaron < ESPERA;
  }

  anotar(pasaron: number) {
    if (this.corto) return;
    const cambio = pasaron > (this.parejo ? MUY_LENTO : LENTO) ? 1 : -0.5;
    this.lentos = Math.max(0, this.lentos + cambio);
    if (this.lentos <= SEGUIDOS) return;
    if (this.parejo) this.corto = true;
    else this.parejo = true;
    this.lentos = 0;
  }
}
