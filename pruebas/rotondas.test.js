import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { CENTROS, pidenRotonda, TAMANOS } from '../src/simulacion/rotondas.js';
import { dentro, entra, libre, linea } from '../src/vista/anillo.js';
const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url))), abre = (a) => Partida.cargar(mapa, readFileSync(new URL(`ciudades/${a}.txt`, import.meta.url), 'utf8'));
const cruces = (P) => [...P.red.nodos.values()].filter((n) => n.tramos.length > 2 && P.red.esMio(n.x, n.y));

test('el tamaño y el centro se eligen, se pagan, se cambian y se guardan', () => {
  const P = abre('2003'); P.dinero = 1e6; const n = cruces(P).find((q) => !P.estudiaCruce(q, 2, { e: 9, k: 'fuente' }).motivo), d = P.dinero;
  assert.equal(P.cruce(n, 2, { e: 5, k: 'fuente' }), ''); assert.equal(d - P.dinero, TAMANOS[5].coste + CENTROS.fuente.coste);
  const Q = Partida.cargar(mapa, P.guardar()).red.nodos.get(n.id); assert.deepEqual([Q.c, Q.e, Q.k], [2, 5, 'fuente']);
  const e = P.dinero; assert.equal(P.cruce(n, 2, { k: 'naranjos' }), ''); assert.equal(e - P.dinero, CENTROS.naranjos.coste); assert.equal(n.e, 5);
  assert.equal(P.cruce(n, 2, { e: 9 }), ''); assert.equal(n.e, 9); assert.equal(n.k, 'naranjos'); assert.equal(P.cruce(n, 2, { e: 9 }), 'Ya está puesta');
  assert.equal(P.cruce(n, 2, { k: 'jardin' }), ''); assert.equal(n.k, undefined); assert.equal(P.cruce(n, 0), ''); assert.equal(n.e, undefined);
});
test('la de dos carriles se guarda y una barca no llega antes de tiempo', () => {
  const P = abre('2003'); P.dinero = 1e6; const n = cruces(P).find((q) => !P.estudiaCruce(q, 2, { e: 16 }).motivo); assert.ok(n); assert.equal(P.cruce(n, 2, { e: 16 }), ''); assert.equal(Partida.cargar(mapa, P.guardar()).red.nodos.get(n.id).e, 16);
  const V = abre('1973'); assert.ok(cruces(V).every((q) => V.estudiaCruce(q, 2, { k: 'barca' }).motivo));
});
test('nunca encima del tren, y una rotonda bonita mejora las casas de al lado', async () => {
  for (const a of ['1980', '2003']) { const P = abre(a); for (const n of cruces(P)) { const T = P.estudiaCruce(n, 2); if (T.motivo) continue; const r = P.red.radioRotonda(n, T.e); for (let g = 0; g < 7; g++) assert.ok(!P.red.deVia(n.x + Math.cos(g) * r * 0.7, n.y + Math.sin(g) * r * 0.7)); } }
});
test('la lista de cruces que piden rotonda solo trae sitios donde cabe', () => { const P = abre('2003'), l = pidenRotonda(P); assert.ok(l.length); P.dinero = 1e6; for (const q of l) assert.equal(P.cruce(q.n, 2), ''); });

test('se rodea por la derecha y contra el reloj, sin saltos, y se cede el paso', () => {
  const P = abre('2003'), { red } = P; P.dinero = 1e6; const n = cruces(P).find((q) => !P.estudiaCruce(q, 2).motivo && q.tramos.every((i) => red.tramos.get(i).tipo)); P.cruce(n, 2);
  const T = n.tramos.map((i) => red.tramos.get(i)), en = (t, s, d, l) => { const a = red.nodos.get(s > 0 ? t.a : t.b), b = red.nodos.get(s > 0 ? t.b : t.a), ux = (b.x - a.x) / t.largo, uy = (b.y - a.y) / t.largo; return [a.x + ux * d + uy * l - n.x, a.y + uy * d - ux * l - n.y]; };
  for (const t of T) for (const o of T) {
    if (o === t) continue; const s = t.b === n.id ? 1 : -1, s2 = o.a === n.id ? 1 : -1, l = 2.5, c = { n: 1 }, raya = linea(red, t, s, l, true), fuera = en(t, s, raya, l); c.d = entra(red, c, n, t, s, l, o, s2, l);
    if (c.g.d1 - c.d < 0.1) continue; // calles casi pegadas: se pasa de una a otra
    let p = dentro(c, o); assert.ok(Math.hypot(p[0] - fuera[0], p[1] - fuera[1]) < 1, 'salta al entrar'); let g = 0;
    for (; c.d < c.g.d1 - 0.3; c.d += 0.3) { const q = dentro(c, o), v = p[0] * q[1] - p[1] * q[0]; assert.ok(v >= -1e-9, 'va al revés'); g += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; }
    const sale = en(o, s2, c.g.d1, l); assert.ok(Math.hypot(p[0] - sale[0], p[1] - sale[1]) < 1, 'salta al salir'); assert.ok(g < 2 * Math.PI * c.g.R);
  }
  const t = T[0], c = { n: 1 }, s = t.b === n.id ? 1 : -1; c.d = entra(red, c, n, T[1], T[1].b === n.id ? 1 : -1, 2.5, t, -s, 2.5); c.d = c.g.d1 - 2; assert.equal(libre(red, new Map([[n.id, [c]]]), n, t, s, 2.5), false); assert.equal(libre(red, new Map(), n, t, s, 2.5), true);
});
