import type { Group } from 'three';
import type { Penguin } from '../engine/elements/penguin';
import type { Workshop } from '../engine/elements/workshop';
import type { WorldDefinition } from '../engine/core/world';

/**
 * Paisaje base. Lo usan la lámina de la landing y la orilla de la ficha.
 * Define paleta, terreno, clima y luz; nunca objetos de un proyecto.
 */
export interface BaseEnvironment {
  /** Lo que más se ve. Da color a la página mientras se prepara la escena. */
  backdrop: 'sea' | 'snow';
  panel(phone: boolean): WorldDefinition;
  shore(phone: boolean): WorldDefinition;
}

export interface TrailWorkshop extends Workshop {
  /** Dónde se repite el rastro a lo largo del hielo. */
  points: number[];
  total: number;
  z: number;
  phone: boolean;
  /** Piezas que suben desde la escena y se pierden arriba. */
  float(
    amount: number,
    create: (i: number) => Group,
    somersaults?: boolean,
  ): void;
}

export interface CinemaWorkshop extends Workshop {
  /** Distancia del centro a los lados del público. */
  edge: number;
  audience: Penguin[];
  phone: boolean;
}

/** Lo propio de un proyecto. Funciona sobre cualquier ambiente base. */
export interface ProjectScene {
  /** La escena de la ficha, junto al agua. */
  shore(workshop: Workshop): void;
  /** Lo que se repite a lo largo del hielo de la ficha. */
  trail(workshop: TrailWorkshop): void;
  /** Lo que acompaña al público en el cine. */
  cinema(workshop: CinemaWorkshop): void;
  audienceSways?: boolean;
}
