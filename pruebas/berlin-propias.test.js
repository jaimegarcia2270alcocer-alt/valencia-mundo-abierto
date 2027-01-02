// Construir en cualquier dirección en Berlín: calles fuera del plano, con sus cruces, sus solares y su guardado.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as J from '../src/berlin/simulacion/partida.js';
import { aLinde, mitad, pisa } from '../src/berlin/simulacion/propias.js';
const mapa = JSON.parse(readFileSync(new URL('../public/datos/berlin.json', import.meta.url)));
const rica = (lado, semilla = 5) => { const P = J.crear(mapa, { lado, semilla }), l = P.lados[lado]; l.mat = 9000; l.din = 9000; return [P, l]; };
/** Nada encima de nada: solares entre sí y solares con el asfalto. */
function sano(P) {
  const R = P.red, S = [...R.parcelas.values()]; R.indexar(); for (const t of R.tramos.values()) { assert.ok(t.l === 0 || t.l === 1, `calle ${t.id} sin lado`); assert.ok(t.largo > 5); for (const n of [t.a, t.b]) assert.ok(R.nodos.get(n).tramos.includes(t.id)); }
  for (const p of S) { assert.ok(R.tramos.has(p.t), `solar ${p.id} sin calle`); assert.ok(p.b !== undefined && p.fr !== undefined); if (p.id >= 1e6) { assert.ok(!R.vecinas(p).some((q) => q.id !== p.id && R.pega(p, q)), `solar ${p.id} encima de otro`); } }
  for (const t of R.tramos.values()) for (const p of pisa(R, R.nodos.get(t.a), R.nodos.get(t.b), t.tipo)) if (p.id >= 1e6 || t.id >= 1e6) assert.fail(`solar ${p.id} en la calle ${t.id}`);
  const N = new Map(); for (const t of R.tramos.values()) for (const n of [t.a, t.b]) N.set(n, 1); assert.equal(N.size, R.nodos.size);
}
const azar = (s) => { let r = s; return () => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return (r >>> 8) / 16777216; }; };
/** Tira calles al azar desde las que hay, en todas las direcciones y con todas las formas. */
function garabatea(P, l, n, s) {
  const z = azar(s); let hechas = 0; for (let i = 0; i < n; i++) { const T = [...P.red.tramos.values()].filter((t) => l.k === 2 || t.l === l.k), t = T[Math.floor(z() * T.length)], A = P.red.nodos.get(t.a), B = P.red.nodos.get(t.b), u = z(), a = J.punta(P, A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u), g = z() * 6.28, d = 60 + z() * 260, f = ['recta', 'recta', 'curva', 'manzana'][Math.floor(z() * 4)]; const r = J.trazarPropia(P, J.camino(P, a, a.x + Math.cos(g) * d, a.y + Math.sin(g) * d, f), 1 + Math.floor(z() * 3), l); if (!r.no) hechas++; if (z() < 0.5) { const q = J.porAbrir(P, l); if (q.length) J.abrirCalle(P, q[Math.floor(z() * q.length)], l); } } return hechas;
}
test('Berlín: se traza una calle en diagonal, salen solares y se construye en ellos', () => {
  const [P, l] = rica(0), t = P.red.tramos.get(J.INICIO[0]), A = P.red.nodos.get(t.a), B = P.red.nodos.get(t.b), a = J.punta(P, (A.x + B.x) / 2, (A.y + B.y) / 2), antes = P.red.parcelas.size, mat = l.mat; assert.equal(a.tramo, t.id);
  const c = Math.atan2(B.y - A.y, B.x - A.x) + 0.8; let r; for (const g of [c, c + Math.PI, c + 1.6, c - 1.6]) { r = J.trazarPropia(P, J.camino(P, a, a.x + Math.cos(g) * 190, a.y + Math.sin(g) * 190), 1, l); if (!r.no) break; }
  assert.equal(r.no, undefined); assert.ok(r.solares >= 4, `${r.solares} solares`); assert.ok(l.mat < mat); assert.ok(r.nombre && r.es); assert.ok(!P.red.tramos.has(t.id) && P.red.cortadas.has(t.id)); assert.ok(!J.porAbrir(P, l).includes(t.id)); assert.match(J.faltaCalle(P, t.id, l), /ya existe/); void antes;
  const s = [...P.red.parcelas.values()].find((p) => p.id >= 1e6); assert.equal(J.construir(P, 'barracon', s.id, l), ''); sano(P); for (let i = 0; i < 20; i++) J.avanzar(P); assert.equal(s.k, 'barracon');
});
test('Berlín: no se cruza la linde, ni se pisa un edificio, ni se empieza en mitad de la nada', () => {
  const [P, l] = rica(1), F = mapa.frontera[20], t = P.red.tramos.get(J.INICIO[1]), A = P.red.nodos.get(t.a); assert.match(J.proyecto(P, [[{ x: F[0] - 120, y: F[1] }, { x: F[0] + 120, y: F[1] }]], 1, l).no, /otro lado|linde|monumento/); assert.match(J.proyecto(P, [[{ x: 900, y: 700 }, { x: 1000, y: 760 }]], 1, l).no, /tocar una calle|agua|monumento/);
  const p = [...P.red.parcelas.values()].find((q) => q.t === t.id); J.construir(P, 'barracon', p.id, l); const q = P.red.proyectar(t, p.x, p.y), a = J.punta(P, q.x, q.y); assert.match(J.proyecto(P, [[a, { x: p.x * 3 - q.x * 2, y: p.y * 3 - q.y * 2 }]], 1, l).no, /edificio/); void A;
});
test('Berlín: cien garabatos al azar en los dos lados no dejan nada encima de nada, y la partida guardada vuelve igual', () => {
  for (const [lado, s] of [[0, 11], [1, 12], [0, 13], [1, 14], [0, 15], [1, 16]]) { const [P, l] = rica(lado, s), n = garabatea(P, l, 50, s * 977); assert.ok(n > 8, `solo ${n} calles`); sano(P); for (const p of P.red.parcelas.values()) if (p.id >= 1e6) { assert.equal(p.l, lado); assert.equal(mitad(mapa, p.x, p.y), lado); assert.ok(aLinde(mapa, p.x, p.y) >= 17); }
    let k = 0; for (const p of P.red.parcelas.values()) if (p.l === lado && k++ % 3 === 0) J.construir(P, 'barracon', p.id, l); const t = J.guardar(P), Q = J.cargar(t, mapa); assert.equal(J.guardar(Q), t); sano(Q); for (let i = 0; i < 30; i++) { for (const X of [P, Q]) if (X.decision) J.elegir(X, 0); else J.avanzar(X); } assert.equal(J.guardar(Q), J.guardar(P)); }
});
test('Berlín: una calle propia sin edificios se puede quitar; con edificios o del plano, no', () => {
  const [P, l] = rica(0, 21); garabatea(P, l, 12, 5); const m = [...P.red.tramos.values()].filter((t) => t.mia); assert.ok(m.length); const con = m.find((t) => [...P.red.parcelas.values()].some((p) => p.t === t.id)), s = [...P.red.parcelas.values()].find((p) => p.t === con.id); J.construir(P, 'barracon', s.id, l); assert.match(J.quitarCalle(P, con.id, l), /edificios/); const v = m.find((t) => t !== con); if (v) assert.equal(J.quitarCalle(P, v.id, l), ''); sano(P); const plan = [...P.red.tramos.values()].find((t) => !t.mia); assert.match(J.quitarCalle(P, plan.id, l), /plano/);
});
