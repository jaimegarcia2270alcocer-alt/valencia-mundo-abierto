// Mira cada edificio pieza a pieza: un cable, un poste o una viga no puede atravesar una pared ni un tejado de su propio edificio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANTAS } from '../src/vista/plantas.js';
import { Edificios, Obra } from '../src/vista/edificios.js';
import { Piezas } from '../src/vista/geometria.js';
import { SERVICIOS } from '../src/simulacion/economia.js';
import '../src/vista/plantas2.js';
import '../src/vista/plantas3.js';

/** Hace de lápiz: apunta lo que cada modelo dibuja en vez de dibujarlo. */
function apuntar(modelo, s) {
  const cajas = [], barras = [], capa = new Proxy({}, { get: (_, k) => (k === 'barra' ? (a, b, g, h) => { barras.push([a, b, Math.max(g, h ?? 0)]); return capa; } : () => capa) });
  const o = { p: { x: 0, y: 0, r: 0, s }, c: 1, s: 0, por: () => capa, en: (u, v) => [u, v], n: (u, v) => [u, v, 0], suelo() {}, caja: (a, b, c, d, h0, h1) => cajas.push([a, b, c, d, () => h0, () => h1]),
    tejado: (a, b, c, d, h, alto) => { const m = (b + d) / 2; cajas.push([a, b, c, d, () => h - 0.2, (u, v) => h + alto * (1 - Math.abs(v - m) / (m - b))]); } };
  modelo(new Proxy(o, { get: (t, k) => t[k] ?? (() => capa) }), { s, id: s, x: 0, y: 0, r: 0, n: 1 }, []); return { cajas, barras };
}
export function atraviesan({ cajas, barras }) {
  const mal = [];
  for (const [a, b, g] of barras) { const L = Math.hypot(...a.map((v, i) => v - b[i])); if (L < 3 || g > 0.6) continue; // solo piezas largas y finas
    for (const [u0, v0, u1, v1, bajo, alto] of cajas) { let dentro = 0; for (let d = 0.8; d < L - 0.8; d += 0.2) { const [u, v, h] = a.map((x, i) => x + ((b[i] - x) * d) / L); if (u > u0 + 0.1 && u < u1 - 0.1 && v > v0 + 0.1 && v < v1 - 0.1 && h > bajo(u, v) + 0.1 && h < alto(u, v) - 0.1) dentro += 0.2; } if (dentro > 0.6) mal.push(`de ${a.map((x) => x.toFixed(1))} a ${b.map((x) => x.toFixed(1))}`); } }
  return mal;
}
test('ningún cable ni poste atraviesa su propio edificio', () => {
  const l = []; for (const [k, m] of Object.entries(PLANTAS)) for (let s = 0; s < 6; s++) for (const q of atraviesan(apuntar(m, s))) l.push(`${k}: ${q}`);
  assert.deepEqual([...new Set(l)], []); assert.ok(Object.keys(PLANTAS).length > 15);
});
test('el inspector de piezas reconoce el fallo de la caseta vieja', () => {
  const vieja = (o) => { o.tejado(-2.6, -7, 2.6, -1.8, 8.6, 1.6); o.caja(-2.6, -7, 2.6, -1.8, 0, 8.6); o.por('liso').barra([6, -6, 8.9], [-7, 2, 8.9], 0.12); };
  assert.ok(atraviesan(apuntar(vieja, 1)).length);
});

/** Un lápiz de verdad que además apunta la caja que ocupa cada pieza. */
function cajasDe(p) {
  const l = []; class Lapiz extends Piezas { vertice(x, y, h, ...m) { super.vertice(x, y, h, ...m); let c = this.c; if (!c) { this.k = (this.k ?? -1) + 1; if (this.k % 3 === 0) l.push(this.t = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); c = this.t; } if (c) { c[0] = Math.min(c[0], x); c[1] = Math.min(c[1], y); c[2] = Math.min(c[2], h); c[3] = Math.max(c[3], x); c[4] = Math.max(c[4], y); c[5] = Math.max(c[5], h); } } }
  for (const k of ['cuadro', 'barra', 'tapa', 'paredes']) { const f = Piezas.prototype[k]; Lapiz.prototype[k] = function (...a) { const mia = !this.c; if (mia) this.c = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; const r = f.apply(this, a); if (mia) { if (this.c[0] < 1e9) l.push(this.c); this.c = null; } return r; }; }
  const capas = {}, q = { x: 0, y: 0, r: 0, id: 1, s: 1, n: 1, e: 1, v: 0.5, t: 4, ...p };
  const o = new Obra(q, (c) => (capas[c] ??= new Lapiz())), caja = o.caja; o.caja = (u0, v0, u1, v1, h0, h1, ...m) => { l.push([Math.min(u0, u1), Math.min(v0, v1), h0, Math.max(u0, u1), Math.max(v0, v1), h1]); return caja.call(o, u0, v0, u1, v1, h0, h1, ...m); }; // una caja es maciza, no cuatro paredes
  Edificios.prototype.alzar.call({ red: { tramos: new Map([[4, { tipo: p.tierra ? 4 : 1 }]]) } }, o, q, []); return l;
}
/** Grupos de piezas que se tocan entre sí pero no llegan al suelo. */
function flotando(l, m = 0.3) {
  const visto = new Set(); const mal = [];
  for (let i = 0; i < l.length; i++) { if (visto.has(i)) continue; const cola = [i]; let bajo = 1e9, n = 0; visto.add(i); while (cola.length) { const a = l[cola.pop()]; n++; bajo = Math.min(bajo, a[2]); for (let j = 0; j < l.length; j++) if (!visto.has(j) && [0, 1, 2].every((k) => a[k] < l[j][k + 3] + m && l[j][k] < a[k + 3] + m)) { visto.add(j); cola.push(j); } } if (bajo > 0.6) mal.push(`${n} piezas a ${bajo.toFixed(1)} m, en ${l[i].slice(0, 2).map((x) => x.toFixed(1))}`); }
  return mal;
}
test('en ningún edificio hay piezas flotando ni fuera de su parcela', () => {
  const mal = new Set(), mira = (n, p) => { const l = cajasDe(p); for (const q of flotando(l)) mal.add(`${n}: ${q}`); if (!['molino', 'marina'].includes(n)) for (const c of l) if (Math.max(-c[0], c[3]) > 15.6 || Math.max(-c[1], c[4]) > 18.6) mal.add(`${n}: se sale hasta ${c.map((x) => x.toFixed(1))}`); };
  for (const sv of Object.keys(SERVICIOS)) if (sv !== 'politecnica') for (const s of [0, 1, 2]) mira(sv, { z: 5, sv, s });
  for (const z of [1, 2, 3, 6]) for (const n of [1, 2, 3]) for (let s = 0; s < 12; s++) for (const e of z === 1 ? [0, 1, 2, 3] : [1]) for (const tierra of z === 1 ? [0, 1] : [0]) mira(`zona ${z} densidad ${n} clase ${e}${tierra ? ' vieja' : ''}`, { z, n, e, s, id: s, c: s % 4, tierra });
  assert.deepEqual([...mal]  .slice(0, 60), []);
});
