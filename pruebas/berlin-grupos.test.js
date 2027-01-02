import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../src/berlin/simulacion/partida.js';
import * as G from '../src/berlin/simulacion/grupos.js';
import { NORMAS, normasDe, puesta } from '../src/berlin/simulacion/normas.js';
const mapa = JSON.parse(readFileSync(new URL('../public/datos/berlin.json', import.meta.url)));
const hasta = (lado, mes, semilla = 3) => { const P = J.crear(mapa, { lado, semilla, bots: true }); while (P.mes < mes) J.avanzar(P); return P; };
const sigue = (P, m) => { const f = P.mes + m; while (P.mes < f) { if (P.decision) J.elegirBot(P, P.decision), J.elegir(P, 0), (P.decision = null); P.cola.length = 0; J.avanzar(P); } };

test('Berlín: cada ley gusta a alguien y disgusta a alguien, y los grupos nombrados existen', () => {
  for (const n of NORMAS) { for (const k in n.g) { assert.ok(G.GRUPOS[k]?.l.includes(n.lado), `${n.id}: ${k}`); assert.equal(n.g[k][1], 0); } for (const v of [0, 2]) { const q = Object.values(n.g).map((g) => g[v]); assert.ok(q.some((x) => x > 0) && q.some((x) => x < 0), `${n.id} ${v}`); } }
});
test('Berlín: una ley se propone, se negocia y se vota; hablar suma y no se puede atajar', () => {
  for (const lado of [0, 1]) {
    const P = hasta(lado, 90), l = P.lados[lado]; P.bots = false; l.hilos = 6; for (const q in l.gr.t) l.gr.t[q] = 50; l.gr.ley = null; l.gr.pide = null; l.gr.no = {}; l.normas = {};
    const n = normasDe(P, l)[0], mejor = [0, 2].sort((a, b) => G.recuento(P, l, n.id, b).si - G.recuento(P, l, n.id, a).si)[0], k = G.gruposDe(P, l)[0];
    assert.match(G.hablar(P, l, k), /ninguna/); assert.equal(G.proponer(P, l, n.id, mejor), ''); assert.match(G.proponer(P, l, n.id, mejor), /otra ley/); const a = G.recuento(P, l, n.id, mejor, l.gr.ley.x).si;
    assert.equal(G.hablar(P, l, k), ''); assert.match(G.hablar(P, l, k), /café/); assert.ok(G.recuento(P, l, n.id, mejor, l.gr.ley.x).si > a); assert.equal(l.hilos, 5, 'hilos'); assert.equal(puesta(l, n.id), 1, 'hasta votar no cambia nada');
    for (const q of G.gruposDe(P, l)) l.gr.t[q] = 90; const va = G.recuento(P, l, n.id, mejor, l.gr.ley.x); assert.ok(va.si > 50 && va.si <= 100, `${n.id} ${va.si}`); const c = J.guardar(P), Q = J.cargar(c, mapa); assert.deepEqual(Q.lados[lado].gr, l.gr);
    sigue(P, 5); assert.equal(puesta(l, n.id), mejor); assert.ok(l.gr.hist[0].pasa); assert.ok(P.noticias.some((z) => z.titulo?.startsWith(n.n)));
  }
});
test('Berlín: lo prometido a un grupo se cobra, cumplido o sin cumplir', () => {
  const P = hasta(0, 90), l = P.lados[0]; P.bots = false; Object.assign(l.gr, { ley: null, pide: null, no: {}, sig: 999 }); l.normas = {}; G.proponer(P, l, 'luces', 2); assert.equal(G.prometer(P, l, 'sind'), ''); const d = l.gr.pide; assert.equal(d.jura, 1); assert.match(G.prometer(P, l, 'spd'), /promesa/); const a = G.trato(l, 'sind'); sigue(P, 26); assert.equal(l.gr.pide, null); assert.ok(G.trato(l, 'sind') < a + 1);
});
test('Berlín: las dos mitades y la ciudad unida legislan solas, y nada se sale de su sitio', () => {
  for (const lado of [0, 1]) { const P = hasta(lado, J.cuando(1996)), u = P.unida; assert.ok(u && u.gr.hist.length, 'la ciudad unida legisla'); for (const l of [...P.lados, u]) { assert.ok(l.gr.hist.length > 0 && l.gr.hist.length <= 12); for (const k in l.gr.t) assert.ok(l.gr.t[k] >= 0 && l.gr.t[k] <= 100 && Number.isFinite(l.gr.t[k]), k); } const e = G.recuento(P, u, 'resto', 2); assert.ok(Math.abs(e.r.reduce((s, q) => s + q.w, 0) - 100) < 0.01); }
});
test('Berlín: el ánimo es la suma de sus motivos', () => { const P = hasta(1, 120), l = P.lados[1]; assert.ok(Math.abs(J.motivosAnimo(P, l).reduce((s, m) => s + m[1], 0) - l.metaA) < 3); });
