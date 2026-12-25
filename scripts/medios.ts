/**
 * npm run medios            revisa los videos y capturas de todos los proyectos
 * npm run medios -- epla    revisa los de uno
 *
 * Compara cada archivo con las medidas de su documento.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { leer } from './documento.ts';

const MB = 1024 * 1024;
/** Un video se descarga en el celular de quien visita: pesa poco o no va. */
const PESO = { video: 3 * MB, captura: 2 * MB, portada: 0.25 * MB };
const SEGUNDOS = { minimo: 6, maximo: 10 };

export interface Video {
  ancho: number;
  alto: number;
  segundos: number;
  sonido: boolean;
}

/** Lee las medidas de un MP4 de sus cajas, sin programas aparte. */
export function leerMp4(datos: Buffer): Video | null {
  const video: Video = { ancho: 0, alto: 0, segundos: 0, sonido: false };
  let hayPelicula = false;
  const recorrer = (inicio: number, fin: number) => {
    for (let i = inicio; i + 8 <= fin;) {
      let largo = datos.readUInt32BE(i);
      const tipo = datos.toString('latin1', i + 4, i + 8);
      let cabecera = 8;
      if (largo === 1) {
        largo = Number(datos.readBigUInt64BE(i + 8));
        cabecera = 16;
      } else if (largo === 0) largo = fin - i;
      if (largo < cabecera || i + largo > fin) return;
      const cuerpo = i + cabecera;
      const larga = datos[cuerpo] === 1;
      if (['moov', 'trak', 'mdia'].includes(tipo)) {
        hayPelicula ||= tipo === 'moov';
        recorrer(cuerpo, i + largo);
      } else if (tipo === 'mvhd') {
        const escala = datos.readUInt32BE(cuerpo + (larga ? 20 : 12));
        const duracion = larga
          ? Number(datos.readBigUInt64BE(cuerpo + 24))
          : datos.readUInt32BE(cuerpo + 16);
        video.segundos = duracion / escala;
      } else if (tipo === 'tkhd') {
        // Las medidas son lo último de la caja, en punto fijo de 16 bits.
        const ancho = datos.readUInt32BE(i + largo - 8) >>> 16;
        if (ancho) {
          video.ancho = ancho;
          video.alto = datos.readUInt32BE(i + largo - 4) >>> 16;
        }
      } else if (tipo === 'hdlr') {
        video.sonido ||=
          datos.toString('latin1', cuerpo + 8, cuerpo + 12) === 'soun';
      }
      i += largo;
    }
  };
  recorrer(0, datos.length);
  return hayPelicula ? video : null;
}

export function revisarVideo(
  { ancho, alto, segundos, sonido }: Video,
  medidas: string,
): string[] {
  const errores: string[] = [];
  if (`${ancho} × ${alto}` !== medidas)
    errores.push(`mide ${ancho} × ${alto} y debe medir ${medidas}.`);
  if (segundos < SEGUNDOS.minimo || segundos > SEGUNDOS.maximo + 0.5)
    errores.push(
      `dura ${segundos.toFixed(1)} s y debe durar de ${SEGUNDOS.minimo} a ${SEGUNDOS.maximo}.`,
    );
  if (sonido) errores.push('lleva pista de sonido: hay que quitarla.');
  return errores;
}

async function revisarProyecto(id: string) {
  const texto = readFileSync(
    new URL(`../docs/proyectos/${id}.md`, import.meta.url),
    'utf8',
  );
  const carpeta = new URL(
    `../src/content/proyectos/${id}/medios/`,
    import.meta.url,
  );
  const { campos } = leer(texto);
  const dato = (clave: string) =>
    campos.find((c) => c.clave === clave)?.valores.get('')?.texto ?? '';
  const errores: string[] = [];
  const faltan: string[] = [];

  const pesar = (nombre: string, tope: number) => {
    const { size } = statSync(new URL(nombre, carpeta));
    if (size > tope)
      errores.push(
        `${nombre}: pesa ${(size / MB).toFixed(1)} MB y el máximo es ${tope / MB}.`,
      );
  };
  const medir = async (nombre: string, medidas: string) => {
    const { width, height } = await sharp(
      readFileSync(new URL(nombre, carpeta)),
    ).metadata();
    if (`${width} × ${height}` !== medidas)
      errores.push(
        `${nombre}: mide ${width} × ${height} y debe medir ${medidas}.`,
      );
  };

  for (const { clave } of campos) {
    const [, tipo, n] = /^(video|captura)-(\d+)-archivo$/.exec(clave) ?? [];
    if (!tipo) continue;
    const archivo = dato(clave);
    const medidas = dato(`${tipo}-${n}-medidas`);
    if (!archivo || !existsSync(new URL(archivo, carpeta))) {
      faltan.push(archivo || `${tipo} ${n}`);
      continue;
    }
    if (tipo === 'captura') {
      pesar(archivo, PESO.captura);
      await medir(archivo, medidas);
      continue;
    }
    pesar(archivo, PESO.video);
    const video = leerMp4(readFileSync(new URL(archivo, carpeta)));
    if (video)
      errores.push(
        ...revisarVideo(video, medidas).map((e) => `${archivo}: ${e}`),
      );
    else errores.push(`${archivo}: no es un MP4 válido.`);
    const portada = archivo.replace(/\.\w+$/, '.webp');
    if (existsSync(new URL(portada, carpeta))) {
      pesar(portada, PESO.portada);
      await medir(portada, medidas);
    } else errores.push(`${portada}: falta la portada del video.`);
  }
  return { errores, faltan };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const ids = process.argv.slice(2);
  const todos = readdirSync(new URL('../docs/proyectos/', import.meta.url)).map(
    (f) => f.replace(/\.md$/, ''),
  );
  for (const id of ids.length ? ids : todos) {
    const { errores, faltan } = await revisarProyecto(id);
    console.log(`${errores.length ? '✗' : '✓'} ${id}`);
    errores.forEach((e) => console.log(`    error: ${e}`));
    if (faltan.length) console.log(`    falta: ${faltan.join(', ')}`);
    if (errores.length) process.exitCode = 1;
  }
}
