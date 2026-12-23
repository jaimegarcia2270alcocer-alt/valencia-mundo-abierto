// Cada partida es distinta: familias, sucesos, historias largas, periódico y preocupaciones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { elenco, FAMILIAS, mazo, suerte } from '../src/simulacion/reparto.js';
import { TRAMAS, tramasDe } from '../src/simulacion/tramas.js';
import { AZAR } from '../src/simulacion/sucesos.js';
import { AZAR_2, FECHAS_3 } from '../src/simulacion/sucesos2.js';
import { cerrarPeriodico, numero, reaccion, VENTA } from '../src/simulacion/prensa.js';
import { cerrarOpinion, encuesta, TEMAS } from '../src/simulacion/opinion.js';
import { periodico } from '../src/interfaz/periodico.js';
import { vecinos } from '../src/interfaz/vecinos.js';
import { pasar, pueblo } from './ayuda.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const nueva = (s) => { const P = Partida.nueva(mapa, s); pueblo(P); return P; };

test('dos partidas casi nunca comparten reparto, historias ni mazo; la misma semilla, siempre', () => {
  const l = Array.from({ length: 40 }, (_, i) => ({ cuna: 1000 + i * 77 }));
  assert.ok(new Set(l.map((P) => elenco(P).join())).size > 36); assert.ok(new Set(l.map((P) => tramasDe(P).sort().join())).size > 30);
  for (const P of l) { assert.deepEqual(elenco(P), elenco({ cuna: P.cuna })); assert.equal(new Set(elenco(P).map((k) => FAMILIAS[k].papel)).size, 7); }
  for (const s of [...AZAR, ...AZAR_2]) assert.ok(l.some((P) => mazo(P, s.id) > 0), s.id);
  for (const k of Object.keys(FAMILIAS)) assert.ok(l.some((P) => elenco(P).includes(k)), k);
  const m = Array.from({ length: 4000 }, (_, i) => suerte({ cuna: i }, 'x')).reduce((a, b) => a + b) / 4000; assert.ok(m > 0.47 && m < 0.53);
});
test('las familias se siguen generación a generación', () => { for (const [k, F] of Object.entries(FAMILIAS)) for (let i = 1; i < F.gente.length; i++) { const d = F.gente[i][1] - F.gente[i - 1][1]; assert.ok(d >= 22 && d <= 32, `${k} ${i} ${d}`); } });
test('las partidas de antes conservan sus familias', () => {
  const P = pasar(nueva(57), 80), d = JSON.parse(P.guardar()); for (const k of ['cuna', 'opinion', 'cabecera']) delete d.s[k];
  const Q = Partida.cargar(mapa, JSON.stringify(d)); assert.equal(Q.cuna, 0); assert.deepEqual(elenco(Q).slice(0, 6), ['soler', 'cano', 'ferrer', 'monzo', 'vidal', 'quispe']); pasar(Q, 40); assert.ok(!/undefined|NaN/.test(periodico(Q) + vecinos(Q)));
});
test('las historias en tres partes tienen texto entero con cualquier respuesta anterior', () => {
  const P = nueva(5), malas = /undefined|NaN|null|\[object/;
  for (const s of [...TRAMAS, ...VENTA, ...AZAR_2, ...FECHAS_3]) for (const op of [undefined, 0, 1, 2]) {
    P.memoria = op === undefined ? {} : Object.fromEntries(TRAMAS.map((t) => [t.id, [op, 1970]])); P.suceso = { id: s.id }; const f = P.fichaSuceso();
    assert.ok(f.titulo && f.texto && f.op.length >= 1 && f.tipo, s.id); assert.ok(!malas.test(f.titulo + f.texto + JSON.stringify(f.op)), s.id);
    for (let i = 0; i < f.op.length; i++) { P.suceso = { id: s.id }; P.responder(i); }
  }
  for (const v of [...Object.values(P.grupos), P.dinero, P.cabecera.linea]) assert.ok(Number.isFinite(v));
});
test('una historia sigue en orden y con años por medio', () => {
  const P = nueva(5); P.pob = 9000; P.avance = 30 * 12; const k = tramasDe(P)[0], [a, b, c] = TRAMAS.filter((t) => t.id.startsWith(`t_${k}_`));
  assert.ok(a.cuando(P)); assert.ok(!b.cuando(P)); P.lanzar(a); assert.ok(P.diario[0].titulo); P.responder(0); assert.ok(!a.cuando(P)); assert.ok(!b.cuando(P));
  P.avance += 5 * 12; assert.ok(b.cuando(P)); P.lanzar(b); P.responder(1); assert.ok(!c.cuando(P)); P.avance += 7 * 12; assert.ok(c.cuando(P));
});
test('el periódico cambia de tono con quien manda en él', () => {
  const P = pasar(nueva(8), 60); P.leyes.prensa = 2; P.cabecera.de = 'empresa'; P.grupos.empresa = 95; P.corrupcion = 0; for (let i = 0; i < 80; i++) cerrarPeriodico(P); const bien = numero(P).tono, r = reaccion(P, 0);
  P.grupos.empresa = 10; for (let i = 0; i < 80; i++) cerrarPeriodico(P); assert.notEqual(numero(P).tono, bien); assert.notEqual(reaccion(P, 0), r); assert.ok(!/undefined|NaN/.test(periodico(P)));
});
test('la ciudad pide algo y, si se arregla, lo agradece', () => {
  const P = pasar(nueva(8), 60); P.suceso = null; P.semana = 4 * 30; const f = TEMAS.trabajo.nivel; for (const k in TEMAS) P.opinion.v[k] = 0; P.opinion.pide = null; P.opinion.calma = 0; P.opinion.ultimo = null;
  P.paro = 40; P.opinion.v.trabajo = 95; cerrarOpinion(P); assert.ok(P.opinion.pide, 'pide'); const que = P.opinion.pide.que; assert.equal(que, encuesta(P)[0][0]);
  const antes = P.influencia; P.opinion.v[que] = 5; TEMAS[que].nivel = () => 0; cerrarOpinion(P); assert.equal(P.opinion.pide, null); assert.ok(P.influencia > antes); TEMAS.trabajo.nivel = f;
  const Q = Partida.cargar(mapa, P.guardar()); assert.deepEqual(Q.opinion, P.opinion); assert.deepEqual(Q.cabecera, P.cabecera);
});
test('las fallas no se repiten igual cada año', () => {
  const P = nueva(8); P.memoria.fallas = [0, 1966]; P.trafico.atasco = 0.4; P.vida.ahogo = 20; P.corrupcion = 20; const t = new Set();
  for (let y = 0; y < 50; y++) { P.avance = y * 12; P.suceso = { id: 'fallas' }; const f = P.fichaSuceso(); assert.ok(!/undefined|NaN/.test(f.titulo + f.texto + JSON.stringify(f.op))); t.add(f.titulo); P.responder(y % f.op.length); } assert.ok(t.size > 10, String(t.size));
});
