import { Portada } from '../ambientes/portada/portada';
import { obtenerMotor } from '../motor/motor';
import type { Escena } from '../motor/nucleo/escena';

interface Opciones {
  seccion: HTMLElement;
  lienzo: HTMLCanvasElement;
  /** Empieza entre las nubes. */
  conEntrada: boolean;
  /** Después de cada cuadro, con la parada por la que va la cámara. */
  alDibujar(avance: number): void;
}

/** Pone el iceberg en la página. Devuelve `null` si no hay WebGL. */
export function montarPortada(opciones: Opciones) {
  const { seccion, lienzo, alDibujar } = opciones;
  let { conEntrada } = opciones;
  const motor = obtenerMotor();
  if (!motor) return null;
  const portada = new Portada();
  const escena = motor.agregar({
    seccion,
    lienzo,
    definir: () => {
      const def = portada.definir();
      if (!conEntrada) return def;
      // Solo la primera vez: al girar el celular el mundo se crea de nuevo.
      conEntrada = false;
      return {
        ...def,
        poblar: (mundo) => {
          def.poblar?.(mundo);
          portada.entrar();
        },
      };
    },
    alDibujar: () => alDibujar(portada.avance),
  });
  return { portada, escena };
}

export const desmontar = (escena: Escena) => obtenerMotor()?.quitar(escena);
export const pintar = () => obtenerMotor()?.pintar();
