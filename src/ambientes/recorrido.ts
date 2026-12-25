import { acercar, mezclar } from '../motor/nucleo/matematicas';

/** Avance de una cámara que recorre paradas. Lo mueve el scroll. */
export class Recorrido {
  /** 0 es la primera parada; los decimales van camino a la siguiente. */
  paso = 0;
  /** Adónde va. La cámara la alcanza de a poco. */
  meta = 0;

  /** En un viaje guiado sigue al scroll más de cerca. */
  guiado = false;

  /** Va directo, sin recorrer el camino. */
  saltarA(paso: number) {
    this.paso = this.meta = paso;
  }

  protected avanzar(dt: number) {
    const lejos = Math.abs(this.paso - this.meta) > 2.5;
    const rapidez = this.guiado ? 16 : 7;
    this.paso =
      !dt || lejos
        ? this.meta
        : mezclar(this.paso, this.meta, acercar(dt, rapidez));
  }
}
