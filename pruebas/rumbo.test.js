// El rumbo: la ciudad cambia la política, la política cambia la historia y la historia se acuerda.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { FECHAS } from '../src/simulacion/sucesos.js';
import { FECHAS_2 } from '../src/simulacion/historia.js';
import { FECHAS_4 } from '../src/simulacion/historia2.js';
import { FECHAS_5 } from '../src/simulacion/leyes.js';
import { FECHAS_3 } from '../src/simulacion/sucesos2.js';
import { agrava, condiciones, exposicion, pactarCon, pesos, PLAZO, RASGOS, RECUERDOS, seAcerca, SOCIOS, VIENEN } from '../src/simulacion/rumbo.js';
import { efectos } from '../src/interfaz/rumbo.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const abre = (n) => Partida.cargar(mapa, readFileSync(new URL(`./ciudades/${n}.txt`, import.meta.url), 'utf8'));
const TODAS = [...FECHAS, ...FECHAS_2, ...FECHAS_3, ...FECHAS_4, ...FECHAS_5], sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const ficha = (P, id) => { P.suceso = { id }; const s = P.fichaSuceso(); P.suceso = null; return s; };

test('el peso de cada grupo suma uno y sale de lo que se construye', () => {
  const P = abre('1973'), a = pesos(P); assert.ok(Math.abs(sum(a) - 1) < 1e-9);
  P.cuenta.huerta *= 4; assert.ok(pesos(P).huerta > a.huerta); P.cuenta.taller = 0; assert.ok(pesos(P).empresa < a.empresa);
});

test('cada suceso anunciado existe, cae en su fecha y mide de 0 a 100', () => {
  for (const [id, V] of Object.entries(VIENEN)) {
    const s = TODAS.find((x) => x.id === id); assert.ok(s, id); assert.equal(s.mes, V.mes, id);
    for (const n of ['1973', '1980', '2003']) { const x = exposicion(abre(n), id); assert.ok(x.v >= 0 && x.v <= 100, id); for (const m of x.por) assert.ok(Number.isFinite(m.v) && m.v >= 0, `${id}: ${m.nombre}`); }
  }
  const P = abre('1973'); assert.deepEqual(seAcerca(P).map((a) => a.id)[0], 'petroleo');
});

test('estar preparado hace el golpe más flojo, y lo bueno no cambia', () => {
  const e = { dinero: -700, empresa: 8, vecinos: -10, malestar: 10, mod: ['Crisis', 20, { ventas: 0.9, demandaT: -10, compra: 1.1, turismo: 30 }] }, f = agrava(e, 1.4), s = agrava(e, 0.6);
  assert.equal(f.empresa, 8); assert.equal(f.dinero, -700); assert.ok(f.vecinos < e.vecinos && s.vecinos > e.vecinos); assert.ok(f.malestar > s.malestar);
  assert.ok(f.mod[1] > 20 && s.mod[1] < 20); assert.ok(f.mod[2].ventas < 0.9 && s.mod[2].ventas > 0.9); assert.ok(f.mod[2].compra > s.mod[2].compra); assert.equal(f.mod[2].turismo, 30); assert.equal(e.mod[1], 20);
  const P = abre('1973'), pobre = ficha(P, 'petroleo'); P.dinero = 1e6; const rico = ficha(P, 'petroleo'); assert.ok(rico.op[1].e.mod[1] <= pobre.op[1].e.mod[1] && rico.op[1].e.mod[2].ventas > pobre.op[1].e.mod[2].ventas);
});

test('los sucesos recuerdan decisiones que existen', () => {
  for (const id of Object.keys(RECUERDOS)) {
    assert.ok(TODAS.some((x) => x.id === id), id); const P = abre('2003'); let hay = 0;
    for (const o of TODAS) P.memoria[o.id] = [0, 1970]; for (const i of [0, 1, 2]) { for (const o of TODAS) P.memoria[o.id] = [i, 1970]; const r = RECUERDOS[id](P); if (!r) continue; hay++; const de = TODAS.find((x) => x.id === r.id), op = de.con ? de.con(P).op : de.op; assert.ok(op[i], `${id} recuerda ${r.id}`); const s = ficha(P, id); assert.equal(s.recuerda.texto, r.texto); }
    assert.ok(hay, id);
  }
});

test('los rasgos dicen por qué, cambian algo que se sabe nombrar y se guardan', () => {
  const P = abre('1980'); assert.ok(P.rumbo.rasgos.includes('pinar')); assert.ok(P.mod('recaudacion', 1) > 0);
  for (const k of P.rumbo.rasgos) assert.match(RASGOS[k].si(P), /.+/);
  for (const [k, r] of Object.entries(RASGOS)) { assert.ok(r.fin && r.nombre, k); assert.doesNotMatch(efectos(r.m), /undefined|NaN| [a-z]+[A-Z]/, k); }
  const Q = Partida.cargar(mapa, P.guardar()); assert.deepEqual(Q.rumbo, P.rumbo);
  P.corrupcion = 60; P.cerrarRasgos(); assert.ok(P.rumbo.rasgos.includes('sobres')); assert.ok(!P.rumbo.rasgos.includes('libros')); P.corrupcion = 28; P.cerrarRasgos(); assert.ok(P.rumbo.rasgos.includes('sobres')); P.corrupcion = 10; P.cerrarRasgos(); assert.ok(!P.rumbo.rasgos.includes('sobres'));
});

test('un pacto da votos mientras se cumple y se rompe si no', () => {
  const P = abre('1980'); P.parlamento.escanos = { tuyo: 40, vecinos: 30, comercio: 20, huerta: 9 }; P.puntos.politica = 100; P.rumbo.socio = null;
  const antes = P.pactar({ huerta: 5 }); assert.ok(pactarCon(P, 'vecinos')); assert.ok(!pactarCon(P, 'huerta')); assert.ok(P.pactar({ huerta: 5 }) < antes);
  P.leyes.salario = P.leyes.alquiler = 1; assert.ok(condiciones(P, 'vecinos').every((c) => c.ok)); for (let i = 0; i < 30; i++) P.cerrarRasgos(); assert.ok(P.rumbo.socio);
  P.leyes.alquiler = 0; for (let i = 0; i < PLAZO; i++) P.cerrarRasgos(); assert.equal(P.rumbo.socio, null); for (const k of Object.keys(SOCIOS)) assert.equal(condiciones(P, k).length, 2);
});

test('ganar muchas veces seguidas cansa', () => { const P = abre('1980'); P.rumbo.seguidas = 0; for (const k in P.grupos) P.grupos[k] = 60; const a = P.encuesta().escanos.tuyo; P.rumbo.seguidas = 6; assert.ok(P.encuesta().escanos.tuyo < a); });
