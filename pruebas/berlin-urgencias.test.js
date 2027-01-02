import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../src/berlin/simulacion/partida.js';
import * as U from '../src/berlin/simulacion/urgencias.js';
import { EDIFICIOS } from '../src/berlin/simulacion/catalogo.js';
const mapa = JSON.parse(readFileSync(new URL('../public/datos/berlin.json', import.meta.url)));
const hasta = (lado, mes, P = J.crear(mapa, { lado, semilla: 4, bots: true })) => { while (P.mes < mes) J.avanzar(P); return P; };

test('Berlín: las urgencias salen de su edificio, van por calle y no cruzan la raya', () => {
  for (const lado of [0, 1]) {
    const P = hasta(lado, 120), otro = new Set([...P.red.parcelas.values()].filter((p) => p.l !== lado).map((p) => p.t)); let n = 0;
    for (const k of ['fuego', 'salud', 'robo']) for (const p of P.red.parcelas.values()) {
      if (p.l !== lado || !p.k || n > 400) continue; const c = U.camino(P, k, p); if (!c) continue; n++; assert.equal(c.b.l, lado); assert.ok(U.CLASES[k].quien.includes(c.b.k));
      for (let i = 1; i < c.l.length; i++) { const a = P.red.nodos.get(c.l[i - 1]), b = P.red.nodos.get(c.l[i]), t = a.tramos.find((t) => b.tramos.includes(t)); assert.ok(t, 'camino seguido'); assert.ok(!otro.has(t), 'no pasa por calles de enfrente'); }
    }
    assert.ok(n > 50); assert.ok(P.ur.n > 10); for (const c of Object.values(P.ur.c)) if (c.casos) assert.ok(c.media > 0 && c.media <= 30 && c.bien >= 0 && c.bien <= 1);
  }
});
test('Berlín: sin base tardan más, y al cargar sigue igual', () => {
  const P = hasta(0, 120), q = [...P.red.parcelas.values()].filter((p) => p.k === 'bomberos' && p.l === 0); assert.ok(q.length); const antes = U.cubierto(P, 'fuego'); for (const p of q) p.k = 'parque'; assert.equal(U.cubierto(P, 'fuego'), 0); assert.ok(antes > 0.2); for (const p of q) p.k = 'bomberos'; assert.equal(U.cubierto(P, 'fuego'), antes);
  const Q = J.cargar(J.guardar(P), mapa); hasta(0, 126, P); hasta(0, 126, Q); assert.deepEqual(Q.ur, P.ur);
});
test('Berlín: una partida guardada antes de las urgencias sigue leyendo bien sus edificios', () => {
  const ks = Object.keys(EDIFICIOS); assert.deepEqual(ks.slice(-2), ['bomberos', 'guardia'], 'lo nuevo va al final: las partidas guardan el número de orden'); assert.equal(ks.indexOf('barracon'), 0);
  const P = hasta(0, 40), o = JSON.parse(J.guardar(P)); delete o.ur; for (const l of o.lados) delete l.gr; const Q = J.cargar(JSON.stringify(o), mapa); hasta(0, 60, Q); assert.ok(Q.ur);
});
