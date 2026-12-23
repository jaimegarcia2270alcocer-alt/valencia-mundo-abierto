// La Albufera: comprarla, las barcas, las compuertas, el agua y los vecinos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lista, mapa, mayor, pasar } from './ayuda.js';
import * as A from '../src/simulacion/albufera.js';
import { lago } from '../src/interfaz/lago.js';
import { Partida } from '../src/simulacion/partida.js';

const conLago = () => { const P = mayor(16); assert.equal(A.comprarLago(P), ''); return P; };
const meses = (P, n) => { for (let i = 0; i < n; i++) { P.dinero = 90000; P.semana += 4; A.cerrarAlbufera(P); } return P; };

test('la Albufera se compra entera y con ella salen parcelas en sus caminos', () => {
  const P = mayor(10), antes = lista(P).length, d = P.dinero; const k = P.red.albufera[0]; assert.match(P.pegaTerreno(k), /un solo lote/); const caro = P.precioTerreno('1,0').dinero;
  assert.equal(A.comprarLago(P), ''); assert.ok(P.red.terrenos.has(k)); assert.equal(P.dinero, d - A.PRECIO_LAGO.dinero); assert.ok(lista(P).length > antes); assert.equal(P.precioTerreno('1,0').dinero, caro);
  assert.notEqual(A.comprarLago(P), ''); for (const p of lista(P)) assert.ok(P.red.que(p.x, p.y) !== 1, 'parcela en el agua');
});
test('sin embarcadero no hay barcas; con él entra dinero y turismo', () => {
  const P = conLago(); assert.notEqual(A.ponerBarca(P, 1), ''); assert.equal(A.empezarObra(P, 'palmar'), ''); assert.notEqual(A.empezarObra(P, 'pujol'), ''); meses(P, 2);
  assert.ok(P.albufera.obras.includes('palmar')); while (!A.ponerBarca(P, 1)); assert.equal(P.albufera.barcas, A.PLAZAS); meses(P, 6); assert.ok(P.albufera.gente > 0 && P.albufera.ingreso > 0 && P.mod('turismo', 0) > 0);
});
test('cada manera de llevar el agua contenta a unos y enfada a otros', () => {
  const con = (c) => { const P = conLago(); A.cambiarLago(P, 'compuertas', c); return meses(P, 60).albufera.voz; }, arroz = con('arroz'), alta = con('lago'), baja = con('ciudad');
  assert.ok(alta.patos > arroz.patos && alta.llauradors < arroz.llauradors); assert.ok(baja.saler > arroz.saler && baja.palmar < arroz.palmar);
});
test('una ciudad grande ensucia el lago y el colector lo salva', () => {
  const P = conLago(); P.pob = 60000; const sin = A.metaAgua(P); P.albufera.obras.push('colector', 'filtro'); assert.ok(A.metaAgua(P) > sin + 15); assert.ok(sin < 60);
});
test('el lago se guarda y se carga igual, y las partidas de antes empiezan sin él', () => {
  const P = conLago(); A.empezarObra(P, 'palmar'); meses(P, 5); const g = P.guardar(), Q = Partida.cargar(mapa, g); assert.deepEqual(Q.albufera, P.albufera); assert.equal(Q.guardar(), g);
  const d = JSON.parse(mayor().guardar()); delete d.s.albufera; delete d.s.lejos; const V = Partida.cargar(mapa, JSON.stringify(d)); assert.equal(V.albufera.mia, null); pasar(V, 8);
});
test('la pestaña del lago se lee entera en cualquier año', () => {
  for (const a of [0, 12, 23, 50]) { const P = mayor(a); assert.ok(!/undefined|NaN/.test(lago(P))); A.comprarLago(P); A.empezarObra(P, 'palmar'); meses(P, 3); assert.ok(!/undefined|NaN/.test(lago(P)), String(a)); }
});
