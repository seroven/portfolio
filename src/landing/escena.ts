import { AMBIENTES, type NombreAmbiente } from '../ambientes/base';
import { Perforacion } from '../ambientes/perforacion/perforacion';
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

/** Pone el paisaje de un proyecto en su lámina. `null` si no hay WebGL. */
export function montarLamina(
  seccion: HTMLElement,
  lienzo: HTMLCanvasElement,
  ambiente: NombreAmbiente,
) {
  return (
    obtenerMotor()?.agregar({
      seccion,
      lienzo,
      definir: ({ estrecha }) => AMBIENTES[ambiente].lamina(estrecha),
    }) ?? null
  );
}

/** Pone la perforación del cierre. `null` si no hay WebGL. */
export function montarPerforacion(
  seccion: HTMLElement,
  lienzo: HTMLCanvasElement,
  /** Después de cada cuadro, con la parada por la que va la cámara. */
  alDibujar: (avance: number) => void,
) {
  const motor = obtenerMotor();
  if (!motor) return null;
  const perforacion = new Perforacion();
  const escena = motor.agregar({
    seccion,
    lienzo,
    definir: () => perforacion.definir(),
    alDibujar: () => alDibujar(perforacion.paso),
  });
  return { perforacion, escena };
}

/** Crea ya las escenas de una sección: hacerlo a mitad de un viaje se nota. */
export const preparar = (seccion: HTMLElement) =>
  obtenerMotor()?.preparar(seccion);
export const desmontar = (escena: Escena) => obtenerMotor()?.quitar(escena);
export const pintar = () => obtenerMotor()?.pintar();
