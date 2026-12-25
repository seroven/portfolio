import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leerMp4, revisarVideo } from './medios.ts';

const caja = (tipo: string, ...partes: Buffer[]) => {
  const cuerpo = Buffer.concat(partes);
  const cabecera = Buffer.alloc(8);
  cabecera.writeUInt32BE(cuerpo.length + 8);
  cabecera.write(tipo, 4, 'latin1');
  return Buffer.concat([cabecera, cuerpo]);
};
const pista = (tipo: string, ancho: number, alto: number) => {
  const tkhd = Buffer.alloc(84);
  tkhd.writeUInt32BE(ancho * 65536, 76);
  tkhd.writeUInt32BE(alto * 65536, 80);
  const hdlr = Buffer.alloc(24);
  hdlr.write(tipo, 8, 'latin1');
  return caja('trak', caja('tkhd', tkhd), caja('mdia', caja('hdlr', hdlr)));
};
const mp4 = (segundos: number, ...pistas: Buffer[]) => {
  const mvhd = Buffer.alloc(100);
  mvhd.writeUInt32BE(1000, 12);
  mvhd.writeUInt32BE(segundos * 1000, 16);
  return Buffer.concat([
    caja('ftyp', Buffer.from('isom')),
    caja('mdat', Buffer.alloc(40, 7)),
    caja('moov', caja('mvhd', mvhd), ...pistas),
  ]);
};

test('lee medidas, duración y sonido', () => {
  const datos = mp4(8, pista('vide', 1280, 800), pista('soun', 0, 0));
  assert.deepEqual(leerMp4(datos), {
    ancho: 1280,
    alto: 800,
    segundos: 8,
    sonido: true,
  });
  assert.equal(leerMp4(Buffer.from('esto no es un video')), null);
});

test('solo acepta lo que pide la plantilla', () => {
  const bien = { ancho: 1280, alto: 800, segundos: 8, sonido: false };
  assert.deepEqual(revisarVideo(bien, '1280 × 800'), []);
  assert.equal(
    revisarVideo(
      { ancho: 1920, alto: 1080, segundos: 14, sonido: true },
      '1280 × 800',
    ).length,
    3,
  );
});
