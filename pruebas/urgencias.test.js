import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Partida } from '../src/simulacion/partida.js';
import { avisarUrgencias, camino, CLASES, cubierto, minutosCruce, nuevasUrgencias, peorSitio, tarda } from '../src/simulacion/urgencias.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
/** Una ciudad de mentira: casas junto a las calles que ya hay. */
function ciudad(n = 60) {
  const P = Partida.nueva(mapa, 57); P.libre = true; P.semana = 4 * 40; const l = [...P.red.parcelas.values()].filter((p) => P.red.tramos.get(p.t)?.tipo && !p.f);
  l.slice(0, n).forEach((p, i) => { p.z = i % 9 ? 1 : 2; p.n = 1; p.o = 20; }); P.pob = 20000; return { P, l };
}
test('la base más cercana por calle es la que sale y el camino une las dos', () => {
  const { P, l } = ciudad(); const casa = l[3]; assert.equal(tarda(P, 'fuego', casa), null); assert.equal(cubierto(P, 'fuego'), 0);
  const ini = P.red.tramos.get(casa.t), cerca = P.red.rutas(ini.a, (t) => (t.tipo ? t.largo : Infinity)).dist, b = l.filter((p) => p !== casa && Number.isFinite(cerca.get(P.red.tramos.get(p.t).a) ?? Infinity)).at(-1); Object.assign(b, { z: 5, sv: 'bomberos', n: 1 }); P.red.cambio++; const d = tarda(P, 'fuego', casa), c = camino(P, 'fuego', casa);
  assert.ok(d && d.min >= 1 && d.b === b); const t = P.red.tramos.get(casa.t); assert.ok([t.a, t.b].includes(c.l.at(-1)));
  for (let i = 1; i < c.l.length; i++) assert.ok(P.red.nodos.get(c.l[i]).tramos.some((k) => { const q = P.red.tramos.get(k); return q.a === c.l[i - 1] || q.b === c.l[i - 1]; }));
  assert.ok(cubierto(P, 'fuego') > 0); assert.ok(minutosCruce(P, 'fuego', t.a) < 30);
});
test('sin bomberos lo que arde tarda en abrir; con bomberos al lado, no se pierde nada', () => {
  const mide = (pon) => { const { P, l } = ciudad(); if (pon) for (const i of [5, 20, 40, 55]) Object.assign(l[i], { z: 5, sv: 'bomberos', n: 1 }); P.red.cambio++; P.cacheUrge = null; for (let i = 0; i < 160; i++) { P.semana++; avisarUrgencias(P); } return { P, d: l.reduce((s, p) => s + (p.dano ?? 0), 0) }; };
  const a = mide(false), b = mide(true); assert.ok(a.P.urgencias.c.fuego.casos > 5); assert.ok(a.d > 0); assert.ok(b.d < a.d); assert.ok(b.P.urgencias.c.fuego.media < a.P.urgencias.c.fuego.media);
  assert.equal(a.P.urgencias.c.fuego.bien, 0); assert.ok(peorSitio(a.P, 'fuego').gente > 0);
});
test('no pasa nada los dos primeros años ni antes de poder construir la base', () => {
  const { P } = ciudad(); P.semana = 8; avisarUrgencias(P); assert.equal(P.urgencias.n, 0); P.semana = 400; P.libre = false; P.avance = nuevoAvance(P); avisarUrgencias(P); assert.ok(Object.keys(CLASES).every((k) => P.urgencias.c[k].casos === 0));
});
const nuevoAvance = (P) => (Array.isArray(P.avance) ? [] : { ...P.avance });
test('se guarda, y una partida vieja empieza con el contador a cero', () => {
  const { P } = ciudad(); P.semana++; for (let i = 0; i < 20; i++) { P.semana++; avisarUrgencias(P); } const t = P.guardar(), Q = Partida.cargar(mapa, t); assert.deepEqual(Q.urgencias.c, P.urgencias.c);
  const d = JSON.parse(t); delete d.s.urgencias; assert.deepEqual(Partida.cargar(mapa, JSON.stringify(d)).urgencias, nuevasUrgencias());
});
