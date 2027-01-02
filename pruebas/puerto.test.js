import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ATRAQUES, rutaBarco } from '../src/simulacion/muelles.js';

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
        for (const s of [-45, 0, 45]) for (const v of ATRAQUES[n].k > 1 ? [-14, 14] : [-9, 9]) { const x = a[0] + u[0] * (d + s) - u[1] * v, y = a[1] + u[1] * (d + s) + u[0] * v; assert.ok(agua(x, y), `barco ${n} en tierra: ${x | 0},${y | 0}`); }
      }
    }
  });
});

const { Partida } = await import('../src/simulacion/partida.js'), PU = await import('../src/simulacion/puerto.js');
const nueva = () => { const P = Partida.nueva(mapa, 57); P.dinero = 1e6; return P; };

test('el puerto empieza cerrado y se abre pagando la puerta', () => {
  const P = nueva(); assert.equal(PU.aforo(P).frena, 'puerta'); assert.ok(PU.pegaEtapa(P)); P.libre = true; const d = P.dinero; assert.equal(PU.hacerEtapa(P), ''); assert.ok(P.dinero < d); assert.ok(PU.abierto(P)); assert.ok(PU.aforo(P).total > 0);
});

test('cada obra pide más PIB que la anterior, y las hay para después de 2027', () => {
  const l = PU.ETAPAS.map((e) => PU.pideEtapa(e)); for (let i = 1; i < l.length; i++) assert.ok(l[i] >= l[i - 1], PU.ETAPAS[i].id); assert.ok(PU.ETAPAS.some((e) => e.desde > 2027));
});

test('el camino manda: más ancho, pasa más; y el tránsito no gasta carretera', () => {
  const P = nueva(); P.comercio.puerto.hechas = ['puerta', 'dique', 'sur', 'levante']; P.accesos = { salidas: [], puerto: { llega: true, aguanta: PU.AGUANTA[0], tipo: 0 } }; const a = PU.aforo(P).total; P.accesos.puerto.aguanta = PU.AGUANTA[2]; assert.ok(PU.aforo(P).total > a);
  P.uso.barco = 0; P.uso.entraMar = 0; P.comercio.puerto.paso = 500; P.accesos.puerto.aguanta = 1; assert.notEqual(PU.aforo(P).frena, 'via');
});

test('el puerto se guarda y se vuelve a abrir igual', () => {
  const P = nueva(); Object.assign(P.comercio.puerto, { hechas: ['puerta', 'dique', 'sur'], hay: 321 }); const C = Partida.cargar(mapa, P.guardar()); assert.deepEqual(C.comercio.puerto.hechas, ['puerta', 'dique', 'sur']); assert.equal(C.comercio.puerto.hay, 321);
});
