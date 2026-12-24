import { AMBIENTES } from '../ambientes/base';
import { Cine } from '../ambientes/cine';
import { crearOrilla } from '../ambientes/orilla';
import { Portada } from '../ambientes/portada/portada';
import { PROYECTOS, type IdProyecto } from '../ambientes/proyectos';
import type { Escena } from '../motor/nucleo/escena';
import type { Vista } from '../motor/nucleo/vista';
import { obtenerMotor } from '../motor/motor';

declare global {
  interface Window {
    lab?: {
      medir(): {
        cuadros: number;
        geometrias: number;
        texturas: number;
        /** Reloj de la escena, en segundos. Solo en `/lab/engine`. */
        tiempo?: number;
      };
    };
  }
}

/** Escena de cada página de prueba: la portada, el cine o una ficha. */
export type EscenaLab = 'portada' | 'cine' | IdProyecto;

const ESCENAS_CINE = Object.fromEntries(
  Object.entries(PROYECTOS).map(([id, { escena }]) => [id, escena]),
);

const definir = (id: EscenaLab, { celular }: Vista) => {
  if (id === 'portada') return new Portada().definir();
  if (id === 'cine') return new Cine(ESCENAS_CINE, 'epla', celular).definir();
  const { ambiente, escena } = PROYECTOS[id];
  return crearOrilla(AMBIENTES[ambiente], escena, celular);
};

export function iniciarEscena() {
  if (window.lab || !document.querySelector('[data-escena]')) return;
  const motor = obtenerMotor();
  if (!motor) return;
  window.lab = { medir: () => motor.estado() };

  let escenas: Escena[] = [];
  const conectar = () => {
    for (const escena of escenas) motor.quitar(escena);
    const lienzos = document.querySelectorAll<HTMLCanvasElement>(
      'canvas[data-escena]',
    );
    escenas = [...lienzos].map((lienzo) =>
      motor.agregar({
        lienzo,
        seccion: lienzo.parentElement!,
        definir: (vista) => definir(lienzo.dataset.escena as EscenaLab, vista),
      }),
    );
    motor.pintar();
  };
  conectar();
  // Se dibuja antes de que el navegador tome la imagen de la página nueva.
  document.addEventListener('astro:after-swap', conectar);
}
