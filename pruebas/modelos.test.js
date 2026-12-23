// Mira cada edificio pieza a pieza: un cable, un poste o una viga no puede atravesar una pared ni un tejado de su propio edificio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANTAS } from '../src/vista/plantas.js';
import { Edificios, Obra } from '../src/vista/edificios.js';
import { flotando, lapiz } from './lapiz.js';
import { SERVICIOS } from '../src/simulacion/economia.js';
import { MEJORAS } from '../src/simulacion/mejoras.js';
import '../src/vista/plantas2.js';
import '../src/vista/plantas3.js';

/** Hace de lápiz: apunta lo que cada modelo dibuja en vez de dibujarlo. */
function apuntar(modelo, s, mj = 0, an = 1964) {
  const cajas = [], barras = [], capa = new Proxy({}, { get: (_, k) => (k === 'barra' ? (a, b, g, h) => { barras.push([a, b, Math.max(g, h ?? 0)]); return capa; } : () => capa) });
  const o = { p: { x: 0, y: 0, r: 0, s }, k: 1, c: 1, s: 0, por: () => capa, en: (u, v) => [u, v], n: (u, v) => [u, v, 0], suelo() {}, caja: (a, b, c, d, h0, h1) => cajas.push([a, b, c, d, () => h0, () => h1]),
    tejado: (a, b, c, d, h, alto) => { const m = (b + d) / 2; cajas.push([a, b, c, d, () => h - 0.2, (u, v) => h + alto * (1 - Math.abs(v - m) / (m - b))]); } };
  modelo(new Proxy(o, { get: (t, k) => t[k] ?? (() => capa) }), { s, id: s, x: 0, y: 0, r: 0, n: 1, mj, an }, []); return { cajas, barras };
}
export function atraviesan({ cajas, barras }) {
  const mal = [];
  for (const [a, b, g] of barras) { const L = Math.hypot(...a.map((v, i) => v - b[i])); if (L < 3 || g > 0.6) continue; // solo piezas largas y finas
    for (const [u0, v0, u1, v1, bajo, alto] of cajas) { let dentro = 0; for (let d = 0.8; d < L - 0.8; d += 0.2) { const [u, v, h] = a.map((x, i) => x + ((b[i] - x) * d) / L); if (u > u0 + 0.1 && u < u1 - 0.1 && v > v0 + 0.1 && v < v1 - 0.1 && h > bajo(u, v) + 0.1 && h < alto(u, v) - 0.1) dentro += 0.2; } if (dentro > 0.6) mal.push(`de ${a.map((x) => x.toFixed(1))} a ${b.map((x) => x.toFixed(1))}`); } }
  return mal;
}
test('ningún cable ni poste atraviesa su propio edificio', () => {
  const l = []; for (const [k, m] of Object.entries(PLANTAS)) for (let mj = 0; mj <= MEJORAS[k].length; mj++) for (const an of [1964, 1985, 2005, 2030]) for (const q of atraviesan(apuntar(m, mj, mj, an))) l.push(`${k} +${mj}: ${q}`);
  if (process.env.VER) console.log([...new Set(l)].join('\n'));
  assert.deepEqual([...new Set(l)].slice(0, 60), []); assert.ok(Object.keys(PLANTAS).length > 15);
});
test('el inspector de piezas reconoce el fallo de la caseta vieja', () => {
  const vieja = (o) => { o.tejado(-2.6, -7, 2.6, -1.8, 8.6, 1.6); o.caja(-2.6, -7, 2.6, -1.8, 0, 8.6); o.por('liso').barra([6, -6, 8.9], [-7, 2, 8.9], 0.12); };
  assert.ok(atraviesan(apuntar(vieja, 1)).length);
});

/** Las cajas que ocupa un edificio. */
function cajasDe(p) {
  const { l, Lapiz } = lapiz();
  const capas = {}, q = { x: 0, y: 0, r: 0, id: 1, s: 1, n: 1, e: 1, v: 0.5, t: 4, ...p };
  const o = new Obra(q, (c) => (capas[c] ??= new Lapiz())), caja = o.caja; o.caja = (u0, v0, u1, v1, h0, h1, ...m) => { { const [a, b] = [o.en(u0, v0), o.en(u1, v1)]; l.push([Math.min(a[0], b[0]), Math.min(a[1], b[1]), h0, Math.max(a[0], b[0]), Math.max(a[1], b[1]), h1]); } return caja.call(o, u0, v0, u1, v1, h0, h1, ...m); }; // una caja es maciza, no cuatro paredes
  Edificios.prototype.alzar.call({ red: { tramos: new Map([[4, { tipo: p.tierra ? 4 : 1 }]]) } }, o, q, []); return l;
}
test('en ningún edificio hay piezas flotando ni fuera de su parcela', () => {
  const mal = new Set(), mira = (n, p) => { const l = cajasDe(p); for (const q of flotando(l)) mal.add(`${n}: ${q}`); if (!/^(molino|marina) /.test(n)) for (const c of l) if ((c[2] < 2.6 && (Math.max(-c[0], c[3]) > 13.6 || Math.max(-c[1], c[4]) > 14.3)) || Math.max(-c[0], c[3]) > 15.6 || Math.max(-c[1], c[4]) > 15.2) mal.add(`${n}: se sale hasta ${c.map((x) => x.toFixed(1))}`); };
  for (const sv of Object.keys(SERVICIOS)) for (let mj = 0; mj <= MEJORAS[sv].length; mj++) for (const an of [1964, 1985, 2005, 2030]) mira(`${sv} +${mj}`, { z: 5, sv, s: 1 + mj, mj, an });
  for (const z of [1, 2, 3, 6]) for (const n of [1, 2, 3]) for (let s = 0; s < 12; s++) for (const e of z === 1 ? [0, 1, 2, 3] : [1]) for (const tierra of z === 1 ? [0, 1] : [0]) for (const an of z === 1 ? [1964] : [1964, 1985, 2005, 2030]) mira(`zona ${z} densidad ${n} clase ${e} de ${an}${tierra ? ' vieja' : ''}`, { z, n, e, s, id: s, c: s % 5, tierra, an });
  if (process.env.VER) console.log([...mal].join('\n'));
  assert.deepEqual([...mal].slice(0, 60), []);
});
