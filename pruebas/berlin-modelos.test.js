// Los edificios de Berlín, pieza a pieza: nada flota y nada se sale de su solar, en cada época y con cada ampliación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EDIFICIOS } from '../src/berlin/simulacion/catalogo.js';
import { MEJORAS } from '../src/berlin/simulacion/mejoras.js';
import { trazar } from '../src/berlin/vista/edificios.js';
import { flotando, lapiz } from './lapiz.js';

function cajasDe(q, anyo) { const { l, Lapiz } = lapiz(), capas = {}, C = new Proxy(capas, { get: (o, k) => (o[k] ??= new Lapiz()) }); trazar({ x: 0, y: 0, r: 0, e: q.d === 2 ? 3 : 0, d: 0, l: 0, mj: 0, ...q }, C, C, { anyo, luces: [], arboles: [], humos: [], este: q.l }); return l; }
test('en ningún edificio de Berlín hay piezas flotando ni fuera de su solar', () => {
  const mal = new Set();
  for (const [k, x] of Object.entries(EDIFICIOS)) for (const anyo of [1946, 1955, 1965, 1985, 2005]) if (anyo >= (x.desde ?? 0)) for (const d of k === 'altbau' ? [0, 1, 2] : [0, 1]) for (let mj = 0; mj <= (d ? 0 : MEJORAS[k]?.length ?? 0); mj++) for (let id = 0; id < 5; id++) for (const a of k === 'comercio' || k === 'altbau' ? [1900, anyo] : [anyo]) {
    const n = `${k}${d ? ` daño ${d}` : ''} +${mj} ${anyo}${a < 1940 ? ' viejo' : ''}`, l = cajasDe({ k, d, mj, id, s: 1.3 + id * 2.1, a, l: x.lado === 1 ? 1 : 0 }, anyo); assert.ok(l.length, n);
    if (d < 2) for (const q of flotando(l)) mal.add(`${n}: ${q}`);
    for (const c of l) if ((c[2] < 2.6 && (Math.max(-c[0], c[3]) > 13.6 || Math.max(-c[1], c[4]) > 14.6)) || Math.max(-c[0], c[3]) > 15.6 || Math.max(-c[1], c[4]) > 15.6) mal.add(`${n}: se sale hasta ${c.map((v) => v.toFixed(1))}`);
  }
  if (process.env.VER) console.log([...mal].join('\n'));
  assert.deepEqual([...mal].slice(0, 40), []);
});
