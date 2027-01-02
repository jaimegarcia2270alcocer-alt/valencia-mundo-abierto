import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ATRAQUES, rutaBarco } from '../src/simulacion/vias.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const agua = (x, y) => {
  if (x >= 6999) return true; let r = false;
  for (const pol of mapa.mar) for (const a of pol) for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) if ((a[i + 1] > y) !== (a[j + 1] > y) && x < ((a[j] - a[i]) * (y - a[i + 1])) / (a[j + 1] - a[i + 1]) + a[i]) r = !r;
  return r;
};

test('los barcos entran y salen siempre por agua, con el casco entero', () => {
  ATRAQUES.forEach((_, n) => {
    const l = rutaBarco(n); let resta = 0; for (let i = 1; i < l.length; i++) resta += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
    for (let i = 1; i < l.length; i++) {
      const [a, b] = [l[i - 1], l[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      for (let d = 0; d < L; d += 12, resta -= 12) {
        if (resta < 170) break; // el arrimo al muelle
        for (const s of [-45, 0, 45]) for (const v of [-9, 9]) { const x = a[0] + u[0] * (d + s) - u[1] * v, y = a[1] + u[1] * (d + s) + u[0] * v; assert.ok(agua(x, y), `barco ${n} en tierra: ${x | 0},${y | 0}`); }
      }
    }
  });
});
