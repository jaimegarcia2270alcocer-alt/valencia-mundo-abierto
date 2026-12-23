import assert from 'node:assert/strict';
import test from 'node:test';
import { Partida } from '../src/simulacion/partida.js';
import { mapa } from './ayuda.js';

test('la semana hecha a trozos da lo mismo que de golpe', () => {
  const A = Partida.nueva(mapa, 21), B = Partida.nueva(mapa, 21);
  for (let i = 0; i < 40; i++) { A.suceso = null; B.suceso = null; A.avanzar(); while (!B.avanzarPoco()); }
  assert.equal(A.guardar(), B.guardar()); B.avanzarPoco(); const s = B.semana; assert.equal(JSON.parse(B.guardar()).s.semana, s); assert.ok(!B.trozo);
});
