import { AMBIENTES, type NombreAmbiente } from '../ambientes/base';
import { escenaDe } from '../ambientes/escenas';
import { crearOrilla } from '../ambientes/orilla';
import { obtenerMotor } from '../motor/motor';

/** Pone la orilla de un proyecto en su ficha. `null` si no hay WebGL. */
export function montarOrilla(
  seccion: HTMLElement,
  lienzo: HTMLCanvasElement,
  id: string,
  ambiente: NombreAmbiente,
) {
  const motor = obtenerMotor();
  if (!motor) return null;
  const escena = motor.agregar({
    seccion,
    lienzo,
    definir: ({ celular }) =>
      crearOrilla(AMBIENTES[ambiente], escenaDe(id), celular),
  });
  return {
    pintar: () => motor.pintar(),
    desmontar: () => motor.quitar(escena),
  };
}
