import { sunset } from './sunset';
import { day } from './day';
import { ice } from './ice';
import { night } from './night';
import { blizzard } from './blizzard';

/** Para sumar un ambiente: su archivo y una línea aquí. */
export const ENVIRONMENTS = { day, ice, blizzard, sunset, night };
export type EnvironmentName = keyof typeof ENVIRONMENTS;
