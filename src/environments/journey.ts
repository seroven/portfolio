import { approach, lerp } from '../engine/core/math';

/** Avance de una cámara que recorre paradas. Lo mueve el scroll. */
export class Journey {
  /** 0 es la primera parada; los decimales van camino a la siguiente. */
  step = 0;
  /** Adónde va. La cámara la alcanza de a poco. */
  goal = 0;

  /** En un viaje guiado sigue al scroll más de cerca. */
  guided = false;

  /** Va directo, sin recorrer el camino. */
  jumpTo(step: number) {
    this.step = this.goal = step;
  }

  protected advance(dt: number) {
    const far = Math.abs(this.step - this.goal) > 2.5;
    const speed = this.guided ? 16 : 7;
    this.step =
      !dt || far ? this.goal : lerp(this.step, this.goal, approach(dt, speed));
  }
}
