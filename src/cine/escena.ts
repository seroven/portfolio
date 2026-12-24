import { Cine, type Rectangulo } from '../ambientes/cine';
import { escenaDe } from '../ambientes/escenas';
import { obtenerMotor } from '../motor/motor';

interface Opciones {
  seccion: HTMLElement;
  lienzo: HTMLCanvasElement;
  proyectos: string[];
  elegido: string;
  /** Después de cada cuadro, con el lugar de la pantalla en la página. */
  alDibujar(pantalla: Rectangulo): void;
}

/** Pone la sala en la página. Devuelve `null` si no hay WebGL. */
export function montarSala(opciones: Opciones) {
  const { seccion, lienzo, proyectos, alDibujar } = opciones;
  let { elegido } = opciones;
  const motor = obtenerMotor();
  if (!motor) return null;
  const escenas = Object.fromEntries(proyectos.map((id) => [id, escenaDe(id)]));
  let cine: Cine | undefined;
  const escena = motor.agregar({
    seccion,
    lienzo,
    // Se llama otra vez al girar el celular: la sala nueva conserva lo elegido.
    definir: ({ celular }) => {
      cine = new Cine(escenas, elegido, celular);
      return cine.definir();
    },
    alDibujar: () => cine && alDibujar(cine.pantalla),
  });
  return {
    elegir(id: string) {
      elegido = id;
      cine?.elegir(id);
      // Con menos movimiento nadie más pediría dibujar el cambio.
      motor.pintar();
    },
    pintar: () => motor.pintar(),
    desmontar: () => motor.quitar(escena),
  };
}
export type Sala = NonNullable<ReturnType<typeof montarSala>>;
