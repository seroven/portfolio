/**
 * npm run media            revisa los videos y capturas de todos los proyectos
 * npm run media -- epla    revisa los de uno
 *
 * Compara cada archivo con las medidas de su documento.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { read } from './document.ts';

const MB = 1024 * 1024;
/** Un video se descarga en el celular de quien visita: pesa poco o no va. */
const WEIGHT = { video: 3 * MB, screenshot: 2 * MB, cover: 0.25 * MB };
const SECONDS = { minimum: 6, maximum: 15 };

export interface Video {
  width: number;
  height: number;
  seconds: number;
  sound: boolean;
}

/** Lee las medidas de un MP4 de sus cajas, sin programas aparte. */
export function readMp4(data: Buffer): Video | null {
  const video: Video = { width: 0, height: 0, seconds: 0, sound: false };
  let hasMovie = false;
  const traverse = (start: number, end: number) => {
    for (let i = start; i + 8 <= end;) {
      let len = data.readUInt32BE(i);
      const kind = data.toString('latin1', i + 4, i + 8);
      let header = 8;
      if (len === 1) {
        len = Number(data.readBigUInt64BE(i + 8));
        header = 16;
      } else if (len === 0) len = end - i;
      if (len < header || i + len > end) return;
      const body = i + header;
      const long = data[body] === 1;
      if (['moov', 'trak', 'mdia'].includes(kind)) {
        hasMovie ||= kind === 'moov';
        traverse(body, i + len);
      } else if (kind === 'mvhd') {
        const scale = data.readUInt32BE(body + (long ? 20 : 12));
        const duration = long
          ? Number(data.readBigUInt64BE(body + 24))
          : data.readUInt32BE(body + 16);
        video.seconds = duration / scale;
      } else if (kind === 'tkhd') {
        // Las medidas son lo último de la caja, en punto fijo de 16 bits.
        const width = data.readUInt32BE(i + len - 8) >>> 16;
        if (width) {
          video.width = width;
          video.height = data.readUInt32BE(i + len - 4) >>> 16;
        }
      } else if (kind === 'hdlr') {
        video.sound ||= data.toString('latin1', body + 8, body + 12) === 'soun';
      }
      i += len;
    }
  };
  traverse(0, data.length);
  return hasMovie ? video : null;
}

export function checkVideo(
  { width, height, seconds, sound }: Video,
  dimensions: string,
): string[] {
  const errors: string[] = [];
  if (`${width} × ${height}` !== dimensions)
    errors.push(`mide ${width} × ${height} y debe medir ${dimensions}.`);
  if (seconds < SECONDS.minimum || seconds > SECONDS.maximum + 0.5)
    errors.push(
      `dura ${seconds.toFixed(1)} s y debe durar de ${SECONDS.minimum} a ${SECONDS.maximum}.`,
    );
  if (sound) errors.push('lleva pista de sonido: hay que quitarla.');
  return errors;
}

async function checkProject(id: string) {
  const text = readFileSync(
    new URL(`../docs/proyectos/${id}.md`, import.meta.url),
    'utf8',
  );
  const folder = new URL(
    `../src/content/projects/${id}/media/`,
    import.meta.url,
  );
  const { fields } = read(text);
  const fact = (key: string) =>
    fields.find((c) => c.key === key)?.values.get('')?.text ?? '';
  const errors: string[] = [];
  const missing: string[] = [];

  const weigh = (name: string, cap: number) => {
    const { size } = statSync(new URL(name, folder));
    if (size > cap)
      errors.push(
        `${name}: pesa ${(size / MB).toFixed(1)} MB y el máximo es ${cap / MB}.`,
      );
  };
  const measure = async (name: string, dimensions: string) => {
    const { width, height } = await sharp(
      readFileSync(new URL(name, folder)),
    ).metadata();
    if (`${width} × ${height}` !== dimensions)
      errors.push(
        `${name}: mide ${width} × ${height} y debe medir ${dimensions}.`,
      );
  };

  for (const { key } of fields) {
    const [, kind, n] = /^(video|captura)-(\d+)-archivo$/.exec(key) ?? [];
    if (!kind) continue;
    const file = fact(key);
    const dimensions = fact(`${kind}-${n}-medidas`);
    if (!file || !existsSync(new URL(file, folder))) {
      missing.push(file || `${kind} ${n}`);
      continue;
    }
    if (kind === 'captura') {
      weigh(file, WEIGHT.screenshot);
      await measure(file, dimensions);
      continue;
    }
    weigh(file, WEIGHT.video);
    const video = readMp4(readFileSync(new URL(file, folder)));
    if (video)
      errors.push(...checkVideo(video, dimensions).map((e) => `${file}: ${e}`));
    else errors.push(`${file}: no es un MP4 válido.`);
    const cover = file.replace(/\.\w+$/, '.webp');
    if (existsSync(new URL(cover, folder))) {
      weigh(cover, WEIGHT.cover);
      await measure(cover, dimensions);
    } else errors.push(`${cover}: falta la portada del video.`);
  }
  return { errors, missing };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const ids = process.argv.slice(2);
  const all = readdirSync(new URL('../docs/proyectos/', import.meta.url)).map(
    (f) => f.replace(/\.md$/, ''),
  );
  for (const id of ids.length ? ids : all) {
    const { errors, missing } = await checkProject(id);
    console.log(`${errors.length ? '✗' : '✓'} ${id}`);
    errors.forEach((e) => console.log(`    error: ${e}`));
    if (missing.length) console.log(`    falta: ${missing.join(', ')}`);
    if (errors.length) process.exitCode = 1;
  }
}
