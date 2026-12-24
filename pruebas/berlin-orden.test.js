// Lo que se roba, las patrullas y el canje con el otro lado.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { EDIFICIOS as E } from '../src/berlin/simulacion/catalogo.js'; import { CARACTERES, censo, deBarrio, encaja, noCaracter, ponCaracter } from '../src/berlin/simulacion/barrios.js'; import { comercio, ENCARGOS, firmaRuta, leFalta, maximo, rompeRuta, RUTAS, rutasDe, vivirRutas } from '../src/berlin/simulacion/rutas.js';
import * as J from '../src/berlin/simulacion/partida.js'; import { CASOS, delito, noRonda, orden, ponRonda, tiende, vivirOrden } from '../src/berlin/simulacion/orden.js'; import { canje, cierra, deja, FIRMA, LOTES, noCanje, vivirCanje } from '../src/berlin/simulacion/canje.js'; import { SUCESOS, AZAR } from '../src/berlin/simulacion/sucesos.js';
const mapa = JSON.parse(readFileSync(new URL('../public/datos/berlin.json', import.meta.url))), corre = (P, m) => { while (P.mes < m) J.avanzar(P); return P; };
test('Berlín: más patrullas, menos robos y más miedo; y no se cambian cada semana', () => {
  const P = corre(J.crear(mapa, { lado: 0, semilla: 4, bots: true }), 40), l = P.lados[0]; P.bots = false; P.decision = null; P.cola.length = 0; l.ord.p = 1; l.ord.m = -99;
  const antes = tiende(P, l); assert.equal(ponRonda(P, l, 2), ''); assert.ok(tiende(P, l) < antes - 5); assert.ok(orden(l, 'miedo') > 0); assert.ok(noRonda(P, l)); assert.ok(ponRonda(P, l, 0)); assert.equal(l.ord.p, 2);
  l.ord.v = 90; assert.ok(orden(l, 'ani') < -3 && orden(l, 'conf') < -5); J.aplicar(P, 0, { del: -30 }); assert.equal(Math.round(delito(l)), 60);
});
test('Berlín: los casos de la comisaría llegan, cada uno a su lado y en su época', () => {
  const ecos = new Set([...SUCESOS, ...AZAR].map((s) => s.id)); for (const s of CASOS) { assert.ok(s.a < s.b, s.id); assert.ok(['real', 'basado', 'inventado'].includes(s.tipo)); assert.ok(s.op.length > 1); for (const o of s.op) if (o.e.eco) assert.ok(ecos.has(o.e.eco[1]), s.id); }
  for (const lado of [0, 1]) { const P = J.crear(mapa, { lado, semilla: 9 }); P.mes = 46; P.lados[lado].ord = { v: 40, p: 1, m: -99, sig: 0, vio: {}, hecho: 0 }; vivirOrden(P, P.lados[lado], 0.5); const d = P.decision ?? P.cola[0]; assert.ok(d?.id.startsWith('or-')); const s = CASOS.find((q) => `or-${q.id}` === d.id); assert.ok(s.lado === undefined || s.lado === lado); }
});
test('Berlín: el canje no existe antes de 1951, conviene a los dos y se puede dejar pasar', () => {
  const P = J.crear(mapa, { lado: 0, semilla: 3 }); P.mes = 60; assert.ok(noCanje(P)); vivirCanje(P, 1); assert.equal(canje(P).of, null);
  P.mes = Math.ceil(FIRMA) + 1; vivirCanje(P, 1); assert.ok(canje(P).of); const des = P.des; assert.equal(cierra(P), ''); assert.equal(canje(P).n, 1); assert.ok(P.des > des); assert.equal(canje(P).of, null); assert.ok(cierra(P));
  P.mes += 20; vivirCanje(P, 1); assert.ok(canje(P).of); assert.equal(deja(P), ''); assert.equal(canje(P).of, null); P.ten = 90; P.mes += 20; vivirCanje(P, 1); assert.equal(canje(P).of, null); assert.ok(noCanje(P));
  for (const s of LOTES) for (const e of s.e) assert.ok(Object.values(e).some((v) => typeof v === 'object' || v > 0), s.id);
});
test('Berlín: en partidas enteras los robos no se atascan arriba ni desaparecen, y se comercia', () => {
  for (const semilla of [2, 7]) { const P = J.crear(mapa, { lado: semilla % 2, semilla, bots: true }), v = []; while (P.mes < 330 && !P.unida) { J.avanzar(P); if (P.mes > 60) v.push(...P.lados.map((l) => l.ord.v)); } const m = v.reduce((a, b) => a + b, 0) / v.length; console.log('robos', m.toFixed(1), Math.min(...v).toFixed(0), Math.max(...v).toFixed(0), 'canjes', P.canje.n, 'casos', P.lados.map((l) => l.ord.hecho).join('/')); assert.ok(m > 8 && m < 50); assert.ok(P.canje.n > 5); assert.ok(P.lados.every((l) => l.ord.hecho > 3)); }
});
test('Berlín: un barrio coge carácter si hay barrio, rinde si encaja y no se cambia cada mes', () => {
  const P = corre(J.crear(mapa, { lado: 0, semilla: 5, bots: true }), 130), l = P.lados[0]; P.bots = false; l.bar = {}; l.barE = {}; const C = censo(P, l), b = Object.keys(C).sort((x, y) => C[y].total - C[x].total)[0];
  assert.ok(noCaracter(P, l, b, 'visita')); assert.ok(noCaracter(P, l, '1:nada', 'dormir')); assert.equal(ponCaracter(P, l, b, 'dormir'), ''); assert.ok(deBarrio(l, 'ani') > 0.5); assert.ok(noCaracter(P, l, b, 'noche'));
  assert.ok(encaja({ total: 10, de: { altbau: 10 } }, CARACTERES[0]) > encaja({ total: 10, de: { industria: 10 } }, CARACTERES[0])); for (const q of CARACTERES) for (const k of q.pide) assert.ok(E[k], `${q.id} ${k}`);
});
test('Berlín: se vende fuera desde 1949, con tope de contratos, y los encargos mueven la fama', () => {
  const P = corre(J.crear(mapa, { lado: 1, semilla: 6, bots: true }), 200), l = P.lados[1]; P.bots = false; P.decision = null; P.cola.length = 0; for (const q of RUTAS) assert.ok(E[q.pide[0]], q.id);
  assert.ok(Object.keys(comercio(l).con).length > 0, 'la máquina también comercia'); for (const id of Object.keys(comercio(l).con)) rompeRuta(P, l, id); l.rut.no = {}; const S = rutasDe(P, l).filter((q) => !leFalta(P, l, q.id)); assert.ok(S.length >= 2);
  P.ten = 30; for (const q of S.slice(0, maximo(P))) assert.equal(firmaRuta(P, l, q.id), ''); if (S[maximo(P)]) assert.ok(firmaRuta(P, l, S[maximo(P)].id)); const f = l.rut.fama; J.aplicar(P, 1, { fama: 5 }); assert.equal(l.rut.fama, f + 5); assert.equal(firmaRuta(P, l, 'milan') !== '', true);
  l.rut.sig = 0; l.rut.vio = {}; vivirRutas(P, l, 0.5); const d = P.decision ?? P.cola[0]; assert.ok(d.id.startsWith('ru-') && !d.texto.includes('{')); assert.ok(ENCARGOS.length > 4);
});
