import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Partida } from '../src/simulacion/partida.js';
import { cerrarCarbon, fuerzaCarbon, INICIAL, quema } from '../src/simulacion/carbon.js';
import { SERVICIOS } from '../src/simulacion/economia.js';
import { calcularRedes } from '../src/simulacion/redes.js';
import { mapa } from './ayuda.js';

test('la semana hecha a trozos da lo mismo que de golpe', () => {
  const A = Partida.nueva(mapa, 21), B = Partida.nueva(mapa, 21);
  for (let i = 0; i < 40; i++) { A.suceso = null; B.suceso = null; A.avanzar(); while (!B.avanzarPoco()); }
  assert.equal(A.guardar(), B.guardar()); B.avanzarPoco(); const s = B.semana; assert.equal(JSON.parse(B.guardar()).s.semana, s); assert.ok(!B.trozo);
});

test('guardar y cargar no cambia los viajeros de los autobuses', () => {
  const P = Partida.cargar(mapa, readFileSync(new URL('./ciudades/2003.txt', import.meta.url), 'utf8')); assert.ok(P.lineas.length);
  P.lineas.forEach((l, i) => { l.gente = 33 + i; }); const t = P.guardar(); assert.equal(Partida.cargar(mapa, t).guardar(), t);
});

test('el carbón se gasta con la luz, se compra solo y sin él alumbra menos', () => {
  const P = Partida.cargar(mapa, readFileSync(new URL('./ciudades/2003.txt', import.meta.url), 'utf8')); // una partida de antes del carbón
  assert.equal(P.carbon.t, INICIAL); assert.equal(fuerzaCarbon(P), 1);
  const p = [...P.red.parcelas.values()].find((q) => q.sv && SERVICIOS[q.sv].grupo === 'luz'); p.sv = 'caseta'; p.n = 1; calcularRedes(P);
  const q = quema(P); const tope = [...P.red.parcelas.values()].reduce((s, x) => s + (x.sv ? (SERVICIOS[x.sv].luz ?? 0) * (SERVICIOS[x.sv].carbon ?? 0) : 0), 0); assert.ok(q > 0 && q <= tope + 1e-9, `${q} de ${tope}`); P.carbon.t = q * 1.5; cerrarCarbon(P); assert.ok(Math.abs(P.carbon.t - q * 3) < 0.01 && P.carbon.pago > 0);
  P.carbon.corte = 2; P.carbon.t = q / 2; cerrarCarbon(P); assert.equal(P.carbon.t, 0); assert.equal(P.carbon.pago, 0); assert.ok(fuerzaCarbon(P) < 0.5);
  const v = JSON.parse(P.guardar()).s.carbon; assert.equal(v.corte, 1);
});
