import test from 'node:test';
import assert from 'node:assert/strict';
import { jugar } from './bilbao-robot.mjs';
import * as J from '../src/bilbao/simulacion/partida.js';
import * as G from '../src/bilbao/simulacion/grupos.js';
import { LEYES, leyesDe, minimo, puesta } from '../src/bilbao/simulacion/acuerdos.js';
import { enMarcha } from '../src/bilbao/simulacion/marcha.js';
import { ficha, FICHAS, PALABRAS } from '../src/bilbao/interfaz/conceptos.js';
import { existsSync } from 'node:fs';

const { P } = jugar(5, 'listo', J.cuando(1912, 1)), L = P.L, copia = () => J.cargar(J.guardar(P), L);
test('las leyes se abren pronto y el robot saca unas cuantas', () => { assert.ok(P.gr, 'hay pleno'); assert.ok((P.m.leyes ?? 0) >= 2, `salen ${P.m.leyes}`); assert.ok(P.gr.hist.length >= 3); });
test('una ley se propone, se negocia cuatro meses y se vota', () => {
  const Q = copia(), q = Q.gr; q.ley = null; q.pide = null; q.no = {}; Q.din = 1e6; const op = leyesDe(Q).flatMap((n) => [0, 1, 2].map((v) => ({ id: n.id, v, si: G.noPropone(Q, n.id, v) ? -1 : G.recuento(Q, n.id, v).si }))).sort((a, b) => b.si - a.si)[0]; assert.ok(op.si > 55, `alguna sale: ${op.si}`);
  assert.equal(G.proponer(Q, op.id, op.v), ''); assert.ok(G.proponer(Q, op.id, op.v), 'de una en una'); const a = G.recuento(Q, op.id, op.v, q.ley.x).si, k = G.recuento(Q, op.id, op.v).r.filter((g) => g.w).sort((x, y) => x.yes - y.yes)[0].k, d = Q.din; assert.equal(G.hablar(Q, k), ''); assert.ok(Q.din < d); assert.ok(G.recuento(Q, op.id, op.v, q.ley.x).si >= a); assert.ok(G.hablar(Q, k), 'una comida por grupo');
  for (let i = 0; i < 160 && Q.gr.ley; i++) { if (Q.decision) J.elegir(Q, 0); J.pasarDia(Q); } assert.equal(Q.gr.ley, null); assert.equal(Q.gr.hist[0].id, op.id); if (Q.gr.hist[0].pasa) assert.equal(puesta(Q, op.id), op.v); });
test('ninguna opción gusta a todos los grupos', () => { for (const n of LEYES) for (let v = 0; v < 3; v++) { const s = Object.keys(G.GRUPOS).map((k) => G.gusto(n.id, k, v)); assert.ok(s.some((x) => x <= 0), `${n.id}:${v}`); } });
test('lo que manda Madrid no se puede rebajar', () => { const Q = copia(); for (const n of leyesDe(Q)) { const m = minimo(Q, n.id); assert.ok(puesta(Q, n.id) >= m, n.id); if (m) assert.ok(G.noPropone(Q, n.id, m - 1), n.id); } });
test('cada cifra de la barra cuadra con lo que suman sus motivos', () => { const s = J.estado(P), m = J.metas(P, s); for (const [k, b, f] of [['animo', 50, J.motivosAnimo], ['salud', 48, J.motivosSalud], ['sospecha', 46, J.motivosRecelo]]) assert.ok(Math.abs(Math.max(0, Math.min(100, f(P, s).reduce((t, [, v]) => t + v, b))) - m[k]) < 1e-6, k); });
test('todos los globos se abren, también al empezar', () => { const N = J.crear(L, { semilla: 2 }); for (const Q of [P, N]) for (const k in FICHAS) { if (k.startsWith('g-') && !Q.gr) continue; const f = ficha(Q, k); assert.ok(f.t && f.x, k); assert.ok(!/undefined|NaN/.test(JSON.stringify(f)), `${k}: ${JSON.stringify(f).match(/.{30}(undefined|NaN).{20}/)?.[0]}`); } for (const k of Object.values(PALABRAS)) assert.ok(FICHAS[k], k); });
test('en marcha no cambia la partida y siempre dice cuánto queda', () => { const a = J.guardar(P), l = enMarcha(P, J.estado(P)); assert.equal(J.guardar(P), a); for (const o of l) { assert.ok(o.t && Number.isFinite(o.queda) && o.van >= 0 && o.van <= 1, JSON.stringify(o)); } });
test('los iconos de las leyes existen', () => { for (const n of LEYES) assert.ok(existsSync(new URL(`../src/bilbao/interfaz/iconos/${n.icono}.webp`, import.meta.url)), n.icono); });
