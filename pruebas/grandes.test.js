import assert from 'node:assert/strict';
import test from 'node:test';
import { AZAR_GRANDES, CONTRATAS, cortarCinta, empezarGrande, GRANDES, pararGrande, pegaGrande, presupuesto, sitioDe } from '../src/simulacion/grandes.js';
import { Partida } from '../src/simulacion/partida.js';
import { curva, VIAS } from '../src/simulacion/vias.js';
import { mapa, mayor } from './ayuda.js';

const lista = (dinero = 9e5) => { const P = mayor(30); P.hechos = P.hechos.filter((h) => h !== 'via'); if (!P.hechos.includes('cesion')) P.hechos.push('cesion'); P.pob = 60000; P.avance = Math.max(P.avance, 900); P.dinero = dinero; P.suceso = null; return P; };
const mes = (P) => { P.pob = 60000; P.cerrarMes(); if (P.grandes.pide) { P.efecto({ grande: { extra: 0.1 } }); } P.suceso = null; P.novedad = null; };

test('cada gran obra cabe en el cauce, sin pisar a otra ni a la vía del tren', () => {
  const P = Partida.nueva(mapa, 3), vias = Object.values(VIAS).map((v) => curva(v));
  for (const k in GRANDES) for (const q of sitioDe(mapa, k)) {
    const c = Math.cos(q.r), s = Math.sin(q.r); let fuera = 0, n = 0;
    for (let u = -q.a / 2; u <= q.a / 2; u += 4) for (let v = -q.b / 2; v <= q.b / 2; v += 4) { const d = P.red.celda(q.x + u * c - v * s, q.y + u * s + v * c); n++; if (P.red.base[d] !== 5) fuera++; }
    assert.ok(fuera / n < 0.01, `${k}/${q.pieza}: el ${Math.round((fuera / n) * 100)} % queda fuera del cauce`);
    for (const l of vias) for (let i = 1; i < l.length; i++) { const L = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); for (let d = 0; d < L; d += 5) { const x = l[i - 1][0] + ((l[i][0] - l[i - 1][0]) * d) / L - q.x, y = l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * d) / L - q.y; assert.ok(Math.abs(x * c + y * s) > q.a / 2 + 4 || Math.abs(-x * s + y * c) > q.b / 2 + 4, `el tren pasa por encima de ${q.pieza}`); } }
    for (const j in GRANDES) for (const o of sitioDe(mapa, j)) if (o.pieza !== q.pieza) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const x = o.x + (a * o.a * Math.cos(o.r) - b * o.b * Math.sin(o.r)) / 2 - q.x, y = o.y + (a * o.a * Math.sin(o.r) + b * o.b * Math.cos(o.r)) / 2 - q.y; assert.ok(Math.abs(x * c + y * s) > q.a / 2 || Math.abs(-x * s + y * c) > q.b / 2, `${o.pieza} pisa ${q.pieza}`); }
  }
});

test('una gran obra se paga, crece, sorprende y se acaba', () => {
  const P = lista(); assert.equal(pegaGrande(P, 'palau'), ''); assert.equal(empezarGrande(P, 'palau', 'barata'), ''); assert.notEqual(pegaGrande(P, 'paella'), '');
  assert.ok(presupuesto(P, 'palau') < GRANDES.palau.coste); let n = 0; while (P.grandes.obras.palau.hecho < 1 && n++ < 60) mes(P);
  const o = P.grandes.obras.palau; assert.equal(o.hecho, 1); assert.ok(o.pagado > 0 && o.extra > 1); mes(P); assert.ok(P.grandes.m.turismo > 0); assert.equal(cortarCinta(P, 'palau'), ''); assert.notEqual(cortarCinta(P, 'palau'), '');
  const Q = Partida.cargar(mapa, P.guardar()); assert.deepEqual(Q.grandes.obras, P.grandes.obras); const q = sitioDe(mapa, 'palau')[0]; assert.equal(Q.red.que(q.x, q.y), 4, 'su sitio sigue reservado al cargar');
});

test('sin dinero se queda en esqueleto, y se puede volver', () => {
  const P = lista(); empezarGrande(P, 'paella', 'concurso'); mes(P); P.dinero = -5000; mes(P); assert.ok(P.grandes.obras.paella.quieta); const h = P.grandes.obras.paella.hecho; P.dinero = 5e5; mes(P); assert.equal(P.grandes.obras.paella.hecho, h); assert.equal(pararGrande(P, 'paella'), ''); mes(P); assert.ok(P.grandes.obras.paella.hecho > h);
});

test('con autopista en el cauce no hay grandes obras', () => { const P = lista(); P.hechos.push('via'); assert.notEqual(pegaGrande(P, 'artes'), ''); });

test('las preguntas de las obras se leen y se responden con cualquier contrata', () => {
  for (const c in CONTRATAS) for (const k in GRANDES) { const P = lista(); assert.equal(empezarGrande(P, k, c), ''); P.grandes.pide = k; P.grandes.obras[k].fase = 1;
    for (const s of AZAR_GRANDES) if (s.cuando(P)) { P.suceso = { id: s.id }; const f = P.fichaSuceso(); assert.ok(f.op.length > 1 && !/undefined|NaN/.test(f.texto + f.op.map((o) => o.t).join()), s.id); P.grandes.pide = k; P.responder(0); assert.equal(P.grandes.pide, null, s.id); }
  }
});
