import assert from 'node:assert/strict';
import test from 'node:test';
import { Pace } from '../src/engine/core/pace.ts';

const run = (pace: Pace, count: number, ms: number) => {
  for (let i = 0; i < count; i++) pace.note(ms);
};

test('un equipo que llega a 60 no se frena, ni con tirones sueltos', () => {
  const pace = new Pace();
  for (let i = 0; i < 200; i++) pace.note(i % 5 ? 16.7 : 60);
  assert.equal(pace.steady, false);
  assert.equal(pace.wait(5), false);
});

test('si no llega a 60 va a 30 parejos, también en pantallas rápidas', () => {
  const pace = new Pace();
  run(pace, 45, 25);
  assert.equal(pace.steady, true);
  assert.equal(pace.wait(16.7), true);
  assert.equal(pace.wait(33.3), false);
});

test('ninguna pantalla que sostiene 30 activa el ahorro', () => {
  for (const hertz of [40, 60, 75, 90, 100, 120, 144, 165, 180, 240]) {
    const pace = new Pace();
    run(pace, 45, 25);
    let passed = 0;
    for (let i = 0; i < 2000; i++) {
      passed += 1000 / hertz;
      if (pace.wait(passed)) continue;
      pace.note(passed);
      passed = 0;
    }
    assert.equal(pace.short, false, `${hertz} Hz`);
  }
});

test('si tampoco sostiene 30, pide ahorrar y ya no salta cuadros', () => {
  const pace = new Pace();
  run(pace, 90, 50);
  assert.equal(pace.short, true);
  assert.equal(pace.wait(50), false);
});
