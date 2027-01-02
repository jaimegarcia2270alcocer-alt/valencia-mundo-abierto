// Bilbao de 1936 a hoy: la villa que no perdió la guerra, las fábricas que cierran y el titanio. node --test pruebas/bilbao-e.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { jugar, lugar } from './bilbao-robot.mjs';
import * as J from '../src/bilbao/simulacion/partida.js';
import { peso } from '../src/bilbao/simulacion/economia.js';
import * as S from '../src/bilbao/simulacion/estatus.js';
import { golpe84, SUCESOS_F } from '../src/bilbao/simulacion/etapaf.js';
import { SUCESOS_E } from '../src/bilbao/simulacion/etapae.js';
import { RECORTES } from '../src/bilbao/simulacion/recortes.js';
import { EDIFICIOS } from '../src/bilbao/simulacion/catalogo.js';
import { ALTO_SIGLO, SIGLO } from '../src/bilbao/vista/siglo.js';
import { GRANDES_SIGLO, HACE_SIGLO, muestraSiglo } from '../src/bilbao/vista/siglo-grandes.js';
import { Taller } from '../src/bilbao/vista/taller.js';
const TODOS = [...SUCESOS_E, ...SUCESOS_F], limpio = (t) => !/undefined|NaN|=>|\[object/.test(t), v = (q, P) => (typeof q === 'function' ? q(P) : q) ?? '', sano = (P) => { for (const k of ['din', 'animo', 'salud', 'tension', 'infl', 'sospecha']) assert.ok(Number.isFinite(P[k]), k); };
const A = jugar(23, 'america', J.cuando(1958, 6)), de58 = J.guardar(A.P), B = jugar(23, 'america', J.cuando(2028, 1), { P: J.cargar(de58, A.P.L) }), de28 = J.guardar(B.P), copia = (s) => J.cargar(SUCESOS_E.includes(s) ? de58 : de28, A.P.L);
test('Bilbao E: se llega a 2028 y se sigue, con números creíbles y sin largos ratos sin nada', () => {
  const P = B.P; sano(P); for (const s of TODOS.filter((q) => q.fijo && J.cuando(...q.fijo) < P.dia)) assert.ok(P.m[s.id], `ni sale ni se descarta ${s.id}`); const w = peso(P); assert.ok(w.parte > .3 && w.parte < 8 && w.rel < 5, `${w.parte} % ${w.rel}`); assert.ok(J.estado(P).pob > 5000); assert.ok(Math.max(A.muertos, B.muertos) < 400, `${B.muertos} días`); assert.equal(P.fam.gen, 5); assert.equal(P.fam.antes.length >= 2, true); assert.ok(P.din > -2e6, `${P.din}`);
});
test('Bilbao E: cada suceso se lee bien, rico o pobre, y siempre hay salida gratis', () => {
  for (const pobre of [0, 1]) for (const s of TODOS) { const P = copia(s); if (pobre) { delete P.est; S.nace(P); P.lineas = {}; P.animo = 20; P.tension = 70; } P.din = 0; P.infl = 0; P.decision = { id: s.id }; const q = J.suceso(P); assert.ok(limpio([q.titulo, q.de, q.texto, q.porque].join()), `${s.id}: ${q.texto}`); assert.ok(q.op.some((o) => !o.no), `${s.id} sin salida`); for (const o of q.op) assert.ok(limpio(`${o.t}${o.n}${o.d}${o.no}`), `${s.id}: ${o.t}`); }
});
test('Bilbao E: cada hecho real tiene recorte, y se lee bien elijas lo que elijas', () => {
  for (const s of TODOS) { const P0 = copia(s); P0.decision = { id: s.id }; if (s.tipo === 'real') assert.ok(RECORTES[s.id] ?? s.rec, `${s.id} sin recorte`); const n = J.suceso(P0).op.length; for (let i = 0; i < n; i++) { const P = copia(s); P.din = 1e8; P.infl = 100; if (P.oro) P.oro.kg = 200; P.decision = { id: s.id }; const r = J.elegir(P, i); if (r.no) continue; sano(P); if (s.tipo === 'real') { const c = P.recortes.findLast((q) => q.id === s.id); assert.ok(c?.t && limpio(JSON.stringify(c)), `${s.id} ${i}: ${JSON.stringify(c)}`); } for (let d = 0; d < 35; d++) J.pasarDia(P); sano(P); } }
});
test('Bilbao E: se puede preguntar a la villa, y salga lo que salga se sigue jugando', () => {
  for (const k of Object.keys(S.ESTATUS).filter((q) => q !== 'neutral')) { const P = J.cargar(de28, A.P.L); if (P.est.k === k) continue; assert.ok(Number.isFinite(S.si(P, k)), k); S.pasaA(P, k); assert.equal(P.est.k, k); for (let d = 0; d < 400; d++) { J.pasarDia(P); if (P.decision) J.elegir(P, J.suceso(P).op.findIndex((o) => !o.no)); } sano(P); }
});
test('Bilbao E: estudiar y no vivir solo del hierro ablandan el cierre de las fábricas', () => {
  const P = J.cargar(de28, A.P.L); for (const [i, c] of Object.entries(P.casas)) if (['universidad', 'oficinas', 'tecno'].includes(c.k)) delete P.casas[i]; P.pib.s = { mina: 2, puerto: 10, hierro: 80, comercio: 6, obra: 2 }; P.pib.t = 100; const mala = golpe84(P); P.pib.s = { mina: 2, puerto: 15, hierro: 15, comercio: 63, obra: 5 }; assert.ok(golpe84(P) < mala);
});
test('Bilbao E: una partida guardada antes de esta etapa se abre y pasa de 1936', () => {
  const Q = jugar(21, 'listo', J.FIN_D - 40).P, t = JSON.parse(J.guardar(Q)); delete t.est; assert.equal(Q.est, undefined, 'las gestiones con las capitales son de 1936'); const P = J.cargar(JSON.stringify(t), Q.L); for (let i = 0; i < 900; i++) { J.pasarDia(P); if (P.decision) J.elegir(P, J.suceso(P).op.findIndex((o) => !o.no)); } sano(P); assert.ok(P.est?.k); void v;
});
test('Bilbao E: cada pieza nueva tiene modelo, sin agujeros en la geometría', () => {
  const mira = (M, n) => { let t = 0; for (const p of Object.values(M)) { for (const q of p.pos) assert.ok(Number.isFinite(q), n); t += p.pos.length; } assert.ok(t > 300, `${n}: ${t}`); }, nx = () => ({ luz: [], humo: [], fuego: [], arbol: [] });
  for (const k of Object.keys(SIGLO)) for (const m of [0, 1]) for (const s of [1, 7]) { assert.ok(EDIFICIOS[k] && ALTO_SIGLO[k], k); const C = {}, D = {}; SIGLO[k](new Taller(C, 0, 0, 0, 0, s), new Taller(D, 0, 0, 0, 0, s), null, { ...nx(), m }); mira(C, k); mira(D, `${k} de cerca`); }
  for (const k of GRANDES_SIGLO) { for (const n of [0, 1, 2]) { const C = {}, D = {}; HACE_SIGLO[k]({ anyo: 2026, techo: () => 9 }, A.P.L, C, D, nx(), { n }); mira(C, k); } const C = {}; muestraSiglo(k, new Taller(C, 0, 0, 0, 0), nx()); mira(C, `muestra de ${k}`); }
});
test('Bilbao E: las obras nuevas no pisan ningún solar', () => {
  const L = lugar(), T = L.sitios, zonas = [...['aero', 'refineria', 'depura', 'guggen', 'metro'].map((k) => ({ k, ...T[k] })), ...T.metro.bocas.map(([x, y]) => ({ k: 'boca', x, y, r: 0, w: 7, f: 8 })), { k: 'salve', x: (T.salve.a[0] + T.salve.z[0]) / 2, y: (T.salve.a[1] + T.salve.z[1]) / 2, r: Math.atan2(T.salve.z[1] - T.salve.a[1], T.salve.z[0] - T.salve.a[0]), w: 118, f: 13 }];
  for (const z of zonas) for (const p of L.solares.values()) if (Math.hypot(p.x - z.x, p.y - z.y) < z.w) for (const [u, w] of p.t ? [[-13, -12], [13, -12], [-13, 12], [13, 12], [0, 0], [0, 12], [0, -12], [13, 0], [-13, 0]] : [[-6.5, -7], [6.5, -7], [-6.5, 7], [6.5, 7], [0, 0]]) { const X = p.x + u * Math.cos(p.r) - w * Math.sin(p.r), Y = p.y + u * Math.sin(p.r) + w * Math.cos(p.r), c = Math.cos(z.r), s = Math.sin(z.r), a = (X - z.x) * c + (Y - z.y) * s, b = (Y - z.y) * c - (X - z.x) * s; assert.ok(Math.abs(a) > z.w / 2 || Math.abs(b) > z.f / 2, `${z.k} pisa el solar ${p.id ?? p.i}`); }
});
