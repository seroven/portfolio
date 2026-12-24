import { AMBIENTES, type NombreAmbiente } from '../ambientes/base';
import { escenaDe } from '../ambientes/escenas';
import { Mapa } from '../ambientes/mapa/mapa';
import { crearOrilla } from '../ambientes/orilla';
import { obtenerMotor } from '../motor/motor';
import { DATOS } from '../proyectos/datos';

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

/** Pone el mapa del sistema. Avisa cada vez que empieza un paso. */
export function montarMapa(
  seccion: HTMLElement,
  lienzo: HTMLCanvasElement,
  id: string,
  alCambiarPaso: (paso: number) => void,
) {
  const motor = obtenerMotor();
  const datos = DATOS[id]?.mapa;
  if (!motor || !datos) return null;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let mapa: Mapa | null = null;
  let paso: number | null = null;

  const escena = motor.agregar({
    seccion,
    lienzo,
    // Se llama otra vez al pasar a celular: el mapa nuevo sigue en su paso.
    definir: ({ anchoPagina }) => {
      const nuevo = new Mapa(datos, anchoPagina);
      const def = nuevo.definir();
      return {
        ...def,
        poblar(mundo) {
          def.poblar?.(mundo);
          mapa = nuevo;
          nuevo.alCambiarPaso = (n) => {
            paso = n;
            alCambiarPaso(n);
          };
          // Sin movimiento no hay quien lo empiece: se ve el primero, hecho.
          if (paso !== null || quieto.matches) {
            nuevo.irAPaso(paso ?? 0, quieto.matches);
          }
        },
      };
    },
  });
  return {
    irAPaso(n: number) {
      paso = n;
      mapa?.irAPaso(n, quieto.matches);
      if (quieto.matches) motor.pintar();
    },
    adelantar: () => void escena.crear(),
    desmontar: () => motor.quitar(escena),
  };
}
