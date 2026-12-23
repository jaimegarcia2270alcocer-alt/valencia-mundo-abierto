import assert from 'node:assert/strict';
import test from 'node:test';
import { Partida } from '../src/simulacion/partida.js';
import { APUESTAS, AZAR_PLAN, cuota, DURA, firmar, hecho, metaDe, pegaPlan, romper, TALLAS } from '../src/simulacion/plan.js';
import { plan } from '../src/interfaz/plan.js';
import { mapa, mayor } from './ayuda.js';

const lista = () => { const P = mayor(30); if (!P.capitulos.includes('plan')) P.capitulos.push('plan'); P.dinero = 9e5; P.suceso = null; P.cuatro.mano = Object.keys(APUESTAS).slice(0, 5); return P; };
test('la meta siempre queda por delante y pide más cuanto más se promete', () => {
  for (const [k, A] of Object.entries(APUESTAS)) for (const a of [30, 80]) { const d = TALLAS.map((_, q) => (A.meta(a, TALLAS[q].f) - a) * (A.baja ? -1 : 1)); assert.ok(d[1] > d[0] && d[2] >= d[1] && d[2] > 0, k); }
});
test('un plan se firma, se paga, pregunta a mitad y se cierra con premio', () => {
  const P = lista(); P.pob = 5000; assert.equal(firmar(P, 'techo', 2), ''); assert.notEqual(pegaPlan(P, 'barrio', 0), ''); assert.ok(cuota(P, 2) > cuota(P, 0));
  const a = P.cuatro.firmadas[0]; assert.ok(!/undefined|NaN/.test(plan(P))); let medio = 0, fin = 0;
  for (let i = 0; i < DURA + 24 && !fin; i++) { P.novedad = null; P.pob = a.meta + 50; P.semana += 4; P.cerrarMes(); P.pob = a.meta + 50; if (P.cuatro.pide) { const pide = P.cuatro.pide; if (!P.suceso) continue; const f = P.fichaSuceso(); if (!f.id.startsWith('pl_')) { P.suceso = null; continue; } assert.ok(f.op.length > 1 && !/undefined|NaN/.test(f.texto + f.op.map((o) => o.t))); if (pide === 'medio') medio++; else { fin++; P.cuatro.acta[0].h = 1; } P.responder(f.op.length - 1); } P.suceso = null; }
  assert.equal(medio, 1); assert.equal(fin, 1); assert.ok(P.cuatro.bien === 1 && P.cuatro.premios.techo === 4 && !P.cuatro.firmadas.length); assert.ok(P.cuatro.m.demandaV > 0); assert.ok(a.pagado > 1000);
  const Q = Partida.cargar(mapa, P.guardar()); assert.deepEqual(Q.cuatro, P.cuatro); assert.ok(!/undefined|NaN/.test(plan(Q)));
});
test('sin dinero se para y se puede romper', () => { const P = lista(); firmar(P, 'techo', 0); P.dinero = -5000; P.cerrarMes(); assert.ok(P.cuatro.parado && P.cuatro.gasto === 0); assert.equal(romper(P), ''); assert.ok(!P.cuatro.firmadas.length && P.cuatro.mal === 1); });
test('las partidas de antes no tienen plan y siguen', () => { const P = lista(), d = JSON.parse(P.guardar()); delete d.s.cuatro; const Q = Partida.cargar(mapa, JSON.stringify(d)); assert.deepEqual(Q.cuatro.firmadas, []); Q.cerrarMes(); assert.ok(AZAR_PLAN.length > 4 && metaDe(Q, 'techo', 0) > Q.pob && hecho); });
