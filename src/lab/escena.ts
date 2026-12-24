import { AMBIENTES } from '../ambientes/base';
import { Cine } from '../ambientes/cine';
import { crearOrilla } from '../ambientes/orilla';
import { Portada } from '../ambientes/portada/portada';
import { ESCENAS, escenaDe } from '../ambientes/escenas';
import { DATOS } from '../proyectos/datos';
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

/** Escena de cada página de prueba: la portada, el cine o el id de una ficha. */
export type EscenaLab = string;

const definir = (id: EscenaLab, { celular }: Vista) => {
  if (id === 'portada') return new Portada().definir();
  if (id === 'cine') return new Cine(ESCENAS, 'epla', celular).definir();
  const { ambiente } = DATOS[id]!;
  return crearOrilla(AMBIENTES[ambiente], escenaDe(id), celular);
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
        definir: (vista) => definir(lienzo.dataset.escena!, vista),
      }),
    );
    motor.pintar();
  };
  conectar();
  // Se dibuja antes de que el navegador tome la imagen de la página nueva.
  document.addEventListener('astro:after-swap', conectar);
}
