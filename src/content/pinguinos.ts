import type { EnIdiomas } from '../i18n/idiomas';
import type { NombrePieza } from '../proyectos/arquitectura';

const n = (es: string, en: string): EnIdiomas => ({ es, en });

/**
 * Cómo se llama el pingüino de cada isla del mapa: un juego de palabras con su
 * pieza. En cada visita a una ficha le toca uno. Van tres por pieza, para que
 * no se repita aunque haya dos islas iguales. Máximo, 18 caracteres.
 */
export const PINGUINOS: Record<NombrePieza, [EnIdiomas, EnIdiomas, EnIdiomas]> =
  {
    web: [
      n('Fran Téndez', 'Fran Tend'),
      n('Paco Pestañas', 'Paige Load'),
      n('Elena Lace', 'Tabitha Browser'),
    ],
    movil: [
      n('Celso Lular', 'Tappy Feet'),
      n('Desi Liza', 'Dwight Swipe'),
      n('Andy Roid', 'Andy Roid'),
    ],
    form: [
      n('Armando Campos', 'Phil D. Form'),
      n('Obdulio Gatorio', 'Val E. Date'),
      n('Casilda Marcada', 'Chuck Box'),
    ],
    micro: [
      n('Micaela Fono', 'Mike Check'),
      n('Kara Oke', 'Kara Oke'),
      n('Alta Voz', 'Al Cappella'),
    ],
    faro: [
      n('Faro Lero', 'Beacon Bits'),
      n('Hernán Fitrión', 'Holmes Page'),
      n('Inés Inicio', "Ray O'Light"),
    ],
    api: [
      n('Api Cultor', 'Rhea Quest'),
      n('Servando Datos', 'Andy Point'),
      n('Petra Petición', 'Serge Ver'),
    ],
    reloj: [
      n('Segundo Minuto', 'Justin Time'),
      n('Cron Elio', 'Cron Burgundy'),
      n('Justo Tiempo', 'Tim Zone'),
    ],
    reglas: [
      n('Norma Reglas', 'Norma Rules'),
      n('Leo Contexto', 'Reid D. Docs'),
      n('Prudencio Límites', 'Polly See'),
    ],
    db: [
      n('Basilio Datos', 'Dana Base'),
      n('Archi Valdo', 'Rowan Columns'),
      n('Consuelo Consulta', 'Joy N. Tables'),
    ],
    fotos: [
      n('Retra Tito', 'Jay Peg'),
      n('Álvaro Álbum', 'Phil M. Roll'),
      n('Clara Imagen', 'Pic Asso'),
    ],
    doc: [
      n('Doc Umento', 'Mark Down'),
      n('Firma Mento', 'Doc U. Ment'),
      n('Dora Sellado', 'Stan Ped'),
    ],
    ia: [
      n('Al Goritmo', 'Al Gorithm'),
      n('Modesto Modelo', 'Artie Ficial'),
      n('Neu Rona', 'Bot Ross'),
    ],
    chat: [
      n('Tecla Escribiendo', 'Tex Ting'),
      n('Visto Bueno', 'Chad Box'),
      n('Chati Ando', 'Dee Em'),
    ],
    correo: [
      n('Remi Tente', 'Ann Velope'),
      n('Carta Gena', 'Sven Der'),
      n('Mailena Postal', 'Penny Post'),
    ],
    antena: [
      n('Antenor Ondas', 'Ann Tenna'),
      n('Saté Lito', 'Connie Nect'),
      n('Ada Señal', 'Sadie Light'),
    ],
    musica: [
      n('Melo Día', 'Mel O. Dee'),
      n('Marisol Fa', 'Carrie A. Tune'),
      n('Armo Nía', 'Bea Tempo'),
    ],
    letra: [
      n('Vera Verso', 'Lyric Lee'),
      n('Coro Nado', 'Cora Us'),
      n('Rima Ríos', 'Vera Verse'),
    ],
    grua: [
      n('Izan Carga', 'Dee Ploy'),
      n('Paz Aproducción', 'Bill D. Pass'),
      n('Dock Ernesto', 'Doc Kerr'),
    ],
  };
