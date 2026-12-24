import { atardecer } from './atardecer';
import { dia } from './dia';
import { hielo } from './hielo';
import { noche } from './noche';
import { ventisca } from './ventisca';

/** Para sumar un ambiente: su archivo y una línea aquí. */
export const AMBIENTES = { dia, hielo, ventisca, atardecer, noche };
export type NombreAmbiente = keyof typeof AMBIENTES;
