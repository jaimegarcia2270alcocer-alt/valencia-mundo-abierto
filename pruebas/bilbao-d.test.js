// Bilbao de 1923 a 1936: el banco, la crisis, la República y una guerra que se queda fuera. node --test pruebas/bilbao-d.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { jugar } from './bilbao-robot.mjs';
import * as J from '../src/bilbao/simulacion/partida.js';
import * as O from '../src/bilbao/simulacion/oro.js';
import { peso } from '../src/bilbao/simulacion/economia.js';
import { golpe31, SUCESOS_D } from '../src/bilbao/simulacion/etapad.js';
import { RECORTES } from '../src/bilbao/simulacion/recortes.js';
const limpio = (t) => !/undefined|NaN|=>|\[object/.test(t), R = jugar(23, 'america', J.FIN_D + 400), copia = () => J.cargar(J.guardar(R.P), R.P.L), v = (q, P) => (typeof q === 'function' ? q(P) : q) ?? '';
test('Bilbao D: se llega a 1936 y se sigue, sin guerra, con números creíbles y sin largos ratos sin nada', () => {
  const P = R.P; for (const s of SUCESOS_D.filter((q) => q.fijo)) assert.ok(P.m[s.id] || s.si && !s.si(P), `no ha salido ${s.id}`); assert.ok(P.m.frontera, 'no se ha decidido cómo quedarse fuera'); assert.ok(!Object.keys(P.m).some((k) => /^(guerra|alistar|frente)$/.test(k)));
  for (const k of ['din', 'animo', 'salud', 'tension', 'infl', 'sospecha']) assert.ok(Number.isFinite(P[k]), k); const w = peso(P); assert.ok(w.parte > 1 && w.parte < 5 && w.rel < 4, `${w.parte} %`); assert.ok(R.muertos < 400, `${R.muertos} días`); const en = (y) => P.pibs.find(([d]) => J.fecha(d).a === y)[1]; assert.ok(en(1932) < en(1929), 'la crisis no se nota');
});
test('Bilbao D: cada suceso se lee bien, con y sin oro, y siempre hay salida gratis', () => {
  for (const pobre of [0, 1]) for (const s of SUCESOS_D) { const P = copia(); if (pobre) { P.oro = O.nuevoOro(); P.fam = { gen: 2, rasgo: 'gente', nombre: 'Martín' }; P.soc = {}; P.mundo.rutas = []; P.animo = 20; } P.din = 0; P.infl = 0; P.decision = { id: s.id }; const q = J.suceso(P); assert.ok(limpio([q.titulo, q.de, q.texto, q.porque].join()), `${s.id}: ${q.texto}`); assert.ok(q.op.some((o) => !o.no), `${s.id} sin salida`); for (const o of q.op) assert.ok(limpio(`${o.t}${o.n}${o.d}${o.no}`), s.id); }
});
test('Bilbao D: cada hecho real tiene recorte, y se lee bien elijas lo que elijas', () => {
  for (const s of SUCESOS_D.filter((q) => q.tipo === 'real')) { assert.ok(RECORTES[s.id], `${s.id} sin recorte`); const P0 = copia(); P0.decision = { id: s.id }; const n = J.suceso(P0).op.length; for (let i = 0; i < n; i++) { const P = copia(); P.din = 1e6; P.infl = 100; P.oro.kg = 200; P.decision = { id: s.id }; const r = J.elegir(P, i); assert.ok(!r.no, `${s.id} ${i}: ${r.no}`); const c = P.recortes.findLast((q) => q.id === s.id); assert.ok(c && c.t && limpio(JSON.stringify(c)), `${s.id} ${i} ${JSON.stringify(c)}`); } }
});
test('Bilbao D: el oro, las comarcas y no vivir solo del hierro ablandan la crisis de 1931', () => {
  const P = copia(); P.oro.kg = 0; for (const c of Object.values(P.comarcas)) c.n = 0; P.mundo.rutas = []; delete P.m.ahorristas; P.pib.s = { mina: 5, puerto: 25, hierro: 60, comercio: 8, obra: 2 }; P.pib.t = 100; const mala = golpe31(P); assert.ok(mala >= 2); P.pib.s = { mina: 5, puerto: 15, hierro: 20, comercio: 55, obra: 5 }; for (const c of Object.values(P.comarcas)) c.n = 2; assert.ok(golpe31(P) < mala);
});
test('Bilbao D: una partida guardada en 1923 se abre y llega al 25', () => {
  const Q = jugar(21, 'listo', J.FIN_C + 30).P, P = J.cargar(J.guardar(Q), Q.L); for (let i = 0; i < 800; i++) { J.pasarDia(P); if (P.decision) J.elegir(P, J.suceso(P).op.findIndex((o) => !o.no)); } assert.ok(P.m.cum25 && P.m.concierto25); void v;
});
