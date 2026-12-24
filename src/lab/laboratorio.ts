import { AMBIENTES, type NombreAmbiente } from '../ambientes/base';
import { Cine } from '../ambientes/cine';
import { Mapa, trazarMapa } from '../ambientes/mapa/mapa';
import { crearOrilla } from '../ambientes/orilla';
import { Perforacion } from '../ambientes/perforacion/perforacion';
import { Portada } from '../ambientes/portada/portada';
import { PROYECTOS, type IdProyecto } from '../ambientes/proyectos';
import type { Recorrido } from '../ambientes/recorrido';
import type { Escena } from '../motor/nucleo/escena';
import type { NombrePaleta } from '../motor/nucleo/paletas';
import type { Vista } from '../motor/nucleo/vista';
import { obtenerMotor } from '../motor/motor';
import { definirElemento, ELEMENTOS } from './elementos';

const buscar = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;

const ESCENAS_CINE = Object.fromEntries(
  Object.entries(PROYECTOS).map(([id, { escena }]) => [id, escena]),
);

/** Cada ambiente con la paleta que le toca a un elemento suelto. */
const paletaDe = (ambiente: NombreAmbiente): NombrePaleta =>
  ambiente === 'hielo' ? 'dia' : ambiente;

/** Todo lo elegido va en la dirección, para poder compartir una vista. */
const CAMPOS = ['scene', 'project', 'ambient', 'element'] as const;
type Campo = (typeof CAMPOS)[number];

export function iniciarLaboratorio() {
  const seccion = document.querySelector<HTMLElement>('[data-lab]');
  if (!seccion) return;
  const motor = obtenerMotor();
  const estado = buscar<HTMLOutputElement>('estado');
  if (!motor) {
    estado.textContent = 'Este navegador no tiene WebGL.';
    return;
  }

  const paso = buscar<HTMLInputElement>('paso');
  const pausar = buscar<HTMLButtonElement>('pausar');
  const lienzo = seccion.querySelector('canvas')!;
  const elegir = Object.fromEntries(
    CAMPOS.map((campo) => [campo, buscar<HTMLSelectElement>(campo)]),
  ) as Record<Campo, HTMLSelectElement>;

  const opcion = (texto: string) => new Option(texto, texto);
  elegir.project.append(...Object.keys(PROYECTOS).map(opcion));
  elegir.ambient.append(...Object.keys(AMBIENTES).map(opcion));
  elegir.element.append(...Object.keys(ELEMENTOS).map(opcion));

  let escena: Escena | null = null;
  let recorrido: Recorrido | null = null;
  let mapa: Mapa | null = null;
  let cine: Cine | null = null;

  const definir = (vista: Vista) => {
    const proyecto = elegir.project.value as IdProyecto;
    const ambiente = elegir.ambient.value as NombreAmbiente;
    recorrido = mapa = cine = null;
    switch (elegir.scene.value) {
      case 'home': {
        const portada = new Portada();
        recorrido = portada;
        portada.saltarA(Number(paso.value));
        return portada.definir();
      }
      case 'drill': {
        const perforacion = new Perforacion();
        recorrido = perforacion;
        perforacion.saltarA(Number(paso.value));
        return perforacion.definir();
      }
      case 'cinema':
        cine = new Cine(ESCENAS_CINE, proyecto, vista.celular);
        return cine.definir();
      case 'map':
        mapa = new Mapa(PROYECTOS[proyecto].mapa, vista.anchoPagina);
        return mapa.definir();
      case 'shore':
        return crearOrilla(
          AMBIENTES[ambiente],
          PROYECTOS[proyecto].escena,
          vista.celular,
        );
      case 'element':
        return definirElemento(elegir.element.value, paletaDe(ambiente));
      default:
        return AMBIENTES[ambiente].lamina(vista.celular);
    }
  };

  /** El mapa mide lo que piden sus islas; lo demás ocupa la pantalla. */
  const ajustarAlto = () => {
    const datos = PROYECTOS[elegir.project.value as IdProyecto].mapa;
    const { alto } = trazarMapa(datos, seccion.clientWidth);
    seccion.style.height =
      elegir.scene.value === 'map' ? `${Math.round(alto)}px` : '';
  };

  const armar = () => {
    const tipo = elegir.scene.value;
    for (const campo of document.querySelectorAll<HTMLElement>('[data-para]')) {
      campo.hidden = !campo.dataset.para!.split(' ').includes(tipo);
    }
    paso.max = tipo === 'home' ? '6' : '4';
    const direccion = new URL(location.href);
    for (const campo of CAMPOS) {
      const visible = !elegir[campo].closest('[hidden]');
      if (visible) direccion.searchParams.set(campo, elegir[campo].value);
      else direccion.searchParams.delete(campo);
    }
    history.replaceState(history.state, '', direccion);

    ajustarAlto();
    if (escena) motor.quitar(escena);
    escena = motor.agregar({ seccion, lienzo, definir });
    const antes = performance.now();
    escena.crear();
    seccion.dataset.creada = String(Math.round(performance.now() - antes));
    pausar.setAttribute('aria-pressed', 'false');
    motor.pintar();
  };

  const pedido = new URL(location.href).searchParams;
  for (const campo of CAMPOS) {
    const valor = pedido.get(campo);
    const existe = [...elegir[campo].options].some((o) => o.value === valor);
    if (valor && existe) elegir[campo].value = valor;
    elegir[campo].addEventListener('change', () => {
      // En el cine, cambiar de proyecto no rehace la escena.
      if (campo === 'project' && cine) cine.elegir(elegir.project.value);
      else armar();
    });
  }
  paso.value = pedido.get('stop') ?? '0';
  paso.addEventListener('input', () => {
    if (recorrido) recorrido.meta = Number(paso.value);
    motor.pintar();
  });
  buscar('entrar').addEventListener('click', () => {
    if (recorrido instanceof Portada) recorrido.entrar();
  });
  buscar('siguiente').addEventListener('click', () => mapa?.siguiente());
  pausar.addEventListener('click', () => {
    if (!escena) return;
    escena.pausada = !escena.pausada;
    pausar.setAttribute('aria-pressed', String(escena.pausada));
  });
  addEventListener('resize', ajustarAlto);

  let cuadros = 0;
  setInterval(() => {
    const e = motor.estado();
    const porSegundo = e.cuadros - cuadros;
    cuadros = e.cuadros;
    estado.textContent = [
      `${porSegundo} cuadros/s${e.aMediaVelocidad ? ' (a media velocidad)' : ''}`,
      `creada en ${seccion.dataset.creada} ms`,
      `${e.geometrias} geometrías, ${e.texturas} texturas`,
    ].join(' · ');
  }, 1000);
  armar();
  window.lab = {
    medir: () => ({ ...motor.estado(), tiempo: escena?.crear().tiempo }),
  };
}
