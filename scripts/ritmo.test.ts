import assert from 'node:assert/strict';
import test from 'node:test';
import { Ritmo } from '../src/motor/nucleo/ritmo.ts';

const correr = (ritmo: Ritmo, cuantos: number, ms: number) => {
  for (let i = 0; i < cuantos; i++) ritmo.anotar(ms);
};

test('un equipo que llega a 60 no se frena, ni con tirones sueltos', () => {
  const ritmo = new Ritmo();
  for (let i = 0; i < 200; i++) ritmo.anotar(i % 5 ? 16.7 : 60);
  assert.equal(ritmo.parejo, false);
  assert.equal(ritmo.espera(5), false);
});

test('si no llega a 60 va a 30 parejos, también en pantallas rápidas', () => {
  const ritmo = new Ritmo();
  correr(ritmo, 45, 25);
  assert.equal(ritmo.parejo, true);
  assert.equal(ritmo.espera(16.7), true);
  assert.equal(ritmo.espera(33.3), false);
});

test('ninguna pantalla que sostiene 30 activa el ahorro', () => {
  for (const hercios of [40, 60, 75, 90, 100, 120, 144, 165, 180, 240]) {
    const ritmo = new Ritmo();
    correr(ritmo, 45, 25);
    let pasaron = 0;
    for (let i = 0; i < 2000; i++) {
      pasaron += 1000 / hercios;
      if (ritmo.espera(pasaron)) continue;
      ritmo.anotar(pasaron);
      pasaron = 0;
    }
    assert.equal(ritmo.corto, false, `${hercios} Hz`);
  }
});

test('si tampoco sostiene 30, pide ahorrar y ya no salta cuadros', () => {
  const ritmo = new Ritmo();
  correr(ritmo, 90, 50);
  assert.equal(ritmo.corto, true);
  assert.equal(ritmo.espera(50), false);
});
