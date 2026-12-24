import type { Group } from 'three';
import type { Pinguino } from '../motor/elementos/pinguino';
import type { Taller } from '../motor/elementos/taller';
import type { DefinicionMundo } from '../motor/nucleo/mundo';
import type { NombreAmbiente } from './base';
import type { DatosMapa } from './mapa/mapa';

/**
 * Paisaje base. Lo usan la lámina de la landing y la orilla de la ficha.
 * Define paleta, terreno, clima y luz; nunca objetos de un proyecto.
 */
export interface AmbienteBase {
  /** Lo que más se ve. Da color a la página mientras se prepara la escena. */
  fondo: 'mar' | 'nieve';
  lamina(celular: boolean): DefinicionMundo;
  orilla(celular: boolean): DefinicionMundo;
}

export interface TallerRastro extends Taller {
  /** Dónde se repite el rastro a lo largo del hielo. */
  puntos: number[];
  total: number;
  z: number;
  celular: boolean;
  /** Piezas que suben desde la escena y se pierden arriba. */
  flotar(
    cantidad: number,
    crear: (i: number) => Group,
    volteretas?: boolean,
  ): void;
}

export interface TallerCine extends Taller {
  /** Distancia del centro a los lados del público. */
  borde: number;
  publico: Pinguino[];
  celular: boolean;
}

/** Lo propio de un proyecto. Funciona sobre cualquier ambiente base. */
export interface EscenaProyecto {
  /** La escena de la ficha, junto al agua. */
  orilla(taller: Taller): void;
  /** Lo que se repite a lo largo del hielo de la ficha. */
  rastro(taller: TallerRastro): void;
  /** Lo que acompaña al público en el cine. */
  cine(taller: TallerCine): void;
  publicoSeMece?: boolean;
}

/** Todo lo que un proyecto aporta al paisaje. */
export interface AmbienteProyecto {
  ambiente: NombreAmbiente;
  escena: EscenaProyecto;
  mapa: DatosMapa;
}
