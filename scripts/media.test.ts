import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readMp4, checkVideo } from './media.ts';

const box = (kind: string, ...parts: Buffer[]) => {
  const body = Buffer.concat(parts);
  const header = Buffer.alloc(8);
  header.writeUInt32BE(body.length + 8);
  header.write(kind, 4, 'latin1');
  return Buffer.concat([header, body]);
};
const track = (kind: string, width: number, height: number) => {
  const tkhd = Buffer.alloc(84);
  tkhd.writeUInt32BE(width * 65536, 76);
  tkhd.writeUInt32BE(height * 65536, 80);
  const hdlr = Buffer.alloc(24);
  hdlr.write(kind, 8, 'latin1');
  return box('trak', box('tkhd', tkhd), box('mdia', box('hdlr', hdlr)));
};
const mp4 = (seconds: number, ...tracks: Buffer[]) => {
  const mvhd = Buffer.alloc(100);
  mvhd.writeUInt32BE(1000, 12);
  mvhd.writeUInt32BE(seconds * 1000, 16);
  return Buffer.concat([
    box('ftyp', Buffer.from('isom')),
    box('mdat', Buffer.alloc(40, 7)),
    box('moov', box('mvhd', mvhd), ...tracks),
  ]);
};

test('lee medidas, duración y sonido', () => {
  const data = mp4(8, track('vide', 1280, 800), track('soun', 0, 0));
  assert.deepEqual(readMp4(data), {
    width: 1280,
    height: 800,
    seconds: 8,
    sound: true,
  });
  assert.equal(readMp4(Buffer.from('esto no es un video')), null);
});

test('solo acepta lo que pide la plantilla', () => {
  const okay = { width: 1280, height: 800, seconds: 8, sound: false };
  assert.deepEqual(checkVideo(okay, '1280 × 800'), []);
  assert.deepEqual(checkVideo({ ...okay, seconds: 15 }, '1280 × 800'), []);
  assert.equal(
    checkVideo(
      { width: 1920, height: 1080, seconds: 19, sound: true },
      '1280 × 800',
    ).length,
    3,
  );
});
