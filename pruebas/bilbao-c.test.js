// Bilbao de 1914 a 1923: la guerra de los demás, el oro y la factura. Va aparte para que cada tanda dure poco. node --test pruebas/bilbao-c.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { jugar } from './bilbao-robot.mjs';
import * as J from '../src/bilbao/simulacion/partida.js';
import * as O from '../src/bilbao/simulacion/oro.js';
import { peso } from '../src/bilbao/simulacion/economia.js';
import { golpe21, SUCESOS_C } from '../src/bilbao/simulacion/etapac.js';
const limpio = (t) => !/undefined|NaN|=>|\[object/.test(t), numeros = (P) => { for (const k of ['din', 'animo', 'salud', 'sospecha', 'tension', 'infl']) assert.ok(Number.isFinite(P[k]), k); assert.ok(Number.isFinite(P.pib.t) && P.pib.t > 0); };
const R = jugar(21, 'listo', J.FIN_C + 60), Pobre = jugar(5, 'mina', J.FIN_C + 60), copia = () => J.cargar(J.guardar(R.P), R.P.L);
test('Bilbao C: la partida llega a septiembre de 1923 sin guerra, sin ratos muertos y con números creíbles', () => {
  for (const r of [R, Pobre]) { numeros(r.P); assert.ok(r.P.m.golpe23 && r.P.m.crisis21 && r.P.m.paz18, 'faltan sucesos de la etapa'); assert.ok(!Object.keys(r.P.m).some((k) => /^(guerra|alistar|frente)$/.test(k))); }
  assert.ok(R.muertos < 400, `${R.muertos} días sin nada que hacer`); const w = peso(R.P); assert.ok(w.parte > 1.3 && w.parte < 4.5 && w.rel > 1 && w.rel < 3, `${w.parte} % y ${w.rel}`); assert.ok(peso(Pobre.P).parte < w.parte); assert.ok(R.max < 2e6);
  const a = R.P.pibs, en = (y) => a.find(([d]) => J.fecha(d).a === y)[1]; assert.ok(en(1918) > en(1913) * 1.3, 'la guerra ajena no se nota'); assert.ok(en(1922) < en(1919), 'la crisis no se nota');
});
test('Bilbao C: cada suceso se lee bien con y sin oro, y todos tienen salida gratis', () => {
  for (const pobre of [0, 1]) for (const s of SUCESOS_C) { const P = copia(); if (pobre) { P.oro = O.nuevoOro(); P.flota.n = P.flota.otros = 0; } P.din = 0; P.infl = 0; P.decision = { id: s.id }; const q = J.suceso(P); assert.ok(limpio([q.titulo, q.de, q.texto, q.porque, ...q.op.flatMap((o) => [o.t, o.n, o.d])].join(' ')), s.id); assert.ok(q.op.some((o) => !o.no), `${s.id} no tiene salida`); assert.ok(['real', 'basado', 'inventado'].includes(s.tipo)); q.op.forEach((_, i) => { const V = J.cargar(J.guardar(P), P.L); V.decision = { id: s.id }; V.din = 1e6; V.infl = 100; J.elegir(V, i); numeros(V); }); }
});
test('Bilbao C: el oro no es infinito, cabe lo que cabe y venderlo dos veces no hace rico a nadie', () => {
  const P = copia(); P.decision = null; P.dia = J.cuando(1917, 1, 10); P.din = 5e7; P.oro = O.nuevoOro(); let n = 0; while (!O.comprar(P)) n++; assert.ok(n <= 2, 'en guerra casi nadie vende'); P.dia = J.cuando(1910, 1, 10); P.oro = O.nuevoOro(); n = 0; while (!O.comprar(P)) n++; assert.ok(n <= 6 && P.oro.kg <= O.cabeOro(P)); const kg = P.oro.kg;
  assert.ok(kg > 0); const d = P.din; for (let i = 0; i < 40; i++) { if (O.vender(P)) break; } assert.ok(P.oro.kg >= 0); const Q = copia(); Q.dia = J.cuando(1910, 1, 10); Q.din = 1e7; Q.oro = O.nuevoOro(); const antes = Q.din; for (let i = 0; i < 3; i++) { O.comprar(Q); O.vender(Q); } assert.ok(Q.din < antes, 'comprar y vender el mismo día no da dinero'); assert.ok(P.din > d);
  for (const id of ['comprador', 'sinpapeles', 'descubren', 'madridoro']) for (const q of ['londres', 'hamburgo']) { const V = copia(); V.oro.kg = 100; V.oro.turbio = 1; V.din = 1e6; V.decision = { id, q, kg: 10, prima: 8 }; const s = J.suceso(V); assert.ok(limpio([s.titulo, s.de, s.texto, s.porque, ...s.op.flatMap((o) => [o.t, o.n, o.d])].join(' ')), id); assert.equal(s.tipo, 'inventado'); s.op.forEach((_, i) => { const W = J.cargar(J.guardar(V), V.L); J.elegir(W, i); assert.ok(W.oro.kg >= 0); numeros(W); }); }
});
test('Bilbao C: guardar oro y no comprar humo ablanda la crisis; inclinarse vacía la cámara de los demás', () => {
  const P = copia(); P.oro.kg = 0; P.m.burbuja = 1; delete P.m.ahorro; const mala = golpe21(P); P.oro.kg = 1000; delete P.m.burbuja; P.m.ahorro = 1; assert.ok(golpe21(P) < mala);
  const V = copia(); V.dia = J.cuando(1917); V.oro = { ...O.nuevoOro(), caja: 2, kg: 50, depo: 200, eq: 90, fama: 60 }; V.mundo.rutas = []; for (let i = 0; i < 12; i++) O.mesOro(V); assert.ok(V.oro.depo < 160 && V.oro.fama < 60); assert.ok(Math.abs(V.oro.eq) < 90, 'sin rutas la balanza vuelve');
});
test('Bilbao C: una partida guardada antes de esta etapa se abre y sigue', () => {
  const q = JSON.parse(J.guardar(R.P)); delete q.oro; for (const s of SUCESOS_C) delete q.m[s.id]; const P = J.cargar(JSON.stringify(q), R.P.L); for (let i = 0; i < 500; i++) { J.pasarDia(P); if (P.decision) J.elegir(P, J.suceso(P).op.findIndex((o) => !o.no)); } numeros(P);
});
