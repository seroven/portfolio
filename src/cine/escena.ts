import { Cine, type Rectangulo } from '../ambientes/cine';
import { escenaDe } from '../ambientes/escenas';
import { obtenerMotor } from '../motor/motor';

type Lugar = Pick<DOMRectReadOnly, 'left' | 'top' | 'width' | 'height'>;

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
  let alMover: (() => void) | null = null;
  const escena = motor.agregar({
    seccion,
    lienzo,
    // Se llama otra vez al girar el celular: la sala nueva conserva lo elegido.
    definir: ({ estrecha }) => {
      cine = new Cine(escenas, elegido, estrecha);
      return cine.definir();
    },
    alDibujar: () => {
      if (!cine) return;
      alDibujar(cine.pantalla);
      alMover?.();
    },
  });
  return {
    elegir(id: string) {
      elegido = id;
      cine?.elegir(id);
      // Con menos movimiento nadie más pediría dibujar el cambio.
      motor.pintar();
    },
    /**
     * Acerca la cámara (`k` de 0 a 1) hasta que la pantalla ocupe `meta`, en
     * píxeles de la ventana. Avisa en `seguir` tras cada cuadro. Devuelve si
     * la escena ya se ve: mientras se prepara no hay cámara que mover.
     */
    acercar(k: number, meta: Lugar, seguir: () => void) {
      if (!cine?.pantalla.ancho) return false;
      const { left, top } = seccion.getBoundingClientRect();
      cine.acercamiento = k;
      cine.meta = {
        x: meta.left - left,
        y: meta.top - top,
        ancho: meta.width,
        alto: meta.height,
      };
      alMover = seguir;
      return true;
    },
    alejar() {
      alMover = null;
      if (cine) cine.acercamiento = 0;
    },
    pintar: () => motor.pintar(),
    desmontar: () => motor.quitar(escena),
  };
}
export type Sala = NonNullable<ReturnType<typeof montarSala>>;
