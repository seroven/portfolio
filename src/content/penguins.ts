import type { Localized } from '../i18n/languages';
import type { PieceName } from '../projects/architecture';

const n = (es: string, en: string): Localized => ({ es, en });

/**
 * Cómo se llama el pingüino de cada isla del mapa: un juego de palabras con su
 * pieza. En cada visita a una ficha le toca uno. Van tres por pieza, para que
 * no se repita aunque haya dos islas iguales. Máximo, 18 caracteres.
 */
export const PENGUINS: Record<PieceName, [Localized, Localized, Localized]> = {
  web: [
    n('Fran Téndez', 'Fran Tend'),
    n('Paco Pestañas', 'Paige Load'),
    n('Elena Lace', 'Tabitha Browser'),
  ],
  mobile: [
    n('Celso Lular', 'Tappy Feet'),
    n('Desi Liza', 'Dwight Swipe'),
    n('Andy Roid', 'Andy Roid'),
  ],
  form: [
    n('Armando Campos', 'Phil D. Form'),
    n('Obdulio Gatorio', 'Val E. Date'),
    n('Casilda Marcada', 'Chuck Box'),
  ],
  mic: [
    n('Micaela Fono', 'Mike Check'),
    n('Kara Oke', 'Kara Oke'),
    n('Alta Voz', 'Al Cappella'),
  ],
  lighthouse: [
    n('Faro Lero', 'Beacon Bits'),
    n('Hernán Fitrión', 'Holmes Page'),
    n('Inés Inicio', "Ray O'Light"),
  ],
  api: [
    n('Api Cultor', 'Rhea Quest'),
    n('Servando Datos', 'Andy Point'),
    n('Petra Petición', 'Serge Ver'),
  ],
  clock: [
    n('Segundo Minuto', 'Justin Time'),
    n('Cron Elio', 'Cron Burgundy'),
    n('Justo Tiempo', 'Tim Zone'),
  ],
  rules: [
    n('Norma Reglas', 'Norma Rules'),
    n('Leo Contexto', 'Reid D. Docs'),
    n('Prudencio Límites', 'Polly See'),
  ],
  db: [
    n('Basilio Datos', 'Dana Base'),
    n('Archi Valdo', 'Rowan Columns'),
    n('Consuelo Consulta', 'Joy N. Tables'),
  ],
  photos: [
    n('Retra Tito', 'Jay Peg'),
    n('Álvaro Álbum', 'Phil M. Roll'),
    n('Clara Imagen', 'Pic Asso'),
  ],
  doc: [
    n('Doc Umento', 'Mark Down'),
    n('Firma Mento', 'Doc U. Ment'),
    n('Dora Sellado', 'Stan Ped'),
  ],
  ai: [
    n('Al Goritmo', 'Al Gorithm'),
    n('Modesto Modelo', 'Artie Ficial'),
    n('Neu Rona', 'Bot Ross'),
  ],
  chat: [
    n('Tecla Escribiendo', 'Tex Ting'),
    n('Visto Bueno', 'Chad Box'),
    n('Chati Ando', 'Dee Em'),
  ],
  email: [
    n('Remi Tente', 'Ann Velope'),
    n('Carta Gena', 'Sven Der'),
    n('Mailena Postal', 'Penny Post'),
  ],
  antenna: [
    n('Antenor Ondas', 'Ann Tenna'),
    n('Saté Lito', 'Connie Nect'),
    n('Ada Señal', 'Sadie Light'),
  ],
  music: [
    n('Melo Día', 'Mel O. Dee'),
    n('Marisol Fa', 'Carrie A. Tune'),
    n('Armo Nía', 'Bea Tempo'),
  ],
  lyrics: [
    n('Vera Verso', 'Lyric Lee'),
    n('Coro Nado', 'Cora Us'),
    n('Rima Ríos', 'Vera Verse'),
  ],
  crane: [
    n('Izan Carga', 'Dee Ploy'),
    n('Paz Aproducción', 'Bill D. Pass'),
    n('Dock Ernesto', 'Doc Kerr'),
  ],
  gate: [
    n('Bárbara Rera', 'Barry Cade'),
    n('Elba Loquea', 'Stan D. Back'),
    n('Alto Ahí', 'Paz Permitt'),
  ],
};
