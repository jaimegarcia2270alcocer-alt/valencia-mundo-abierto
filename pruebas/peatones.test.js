// La gente que va a pie: cuenta por calles, prefiere las peatonales y se guarda.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Partida } from '../src/simulacion/partida.js';
import { calcularTrafico, paseo, tiempo } from '../src/simulacion/trafico.js';
import { mapa, pasar, pueblo } from './ayuda.js';

const ciudad = () => { const P = Partida.nueva(mapa, 57); P.tutorial = 99; pueblo(P); for (let i = 0; i < 60; i++) { P.dinero = 50000; pasar(P, 1); } return P; };

test('La gente anda por las calles con casas y no por las vacías', () => {
  const P = ciudad(), t = P.masAndada(); assert.ok(P.trafico.andando > 0); assert.ok(t.pie > 1, `${t.pie}`);
  assert.ok([...P.red.tramos.values()].some((q) => q.pie < 0.01));
});

test('Una calle peatonal se hace corta al andar y larga en coche, cuesta dinero, se deshace y se guarda', () => {
  const P = ciudad(), t = [...P.red.tramos.values()].find((q) => q.tipo === 1), a = paseo(t), c = tiempo(t);
  P.abierto = () => false; assert.equal(P.peatonal(t), 'Todavía no toca'); P.abierto = () => true; P.dinero = 5000; assert.equal(P.peatonal(t), ''); assert.ok(P.dinero < 5000);
  assert.ok(paseo(t) < a && tiempo(t) > c * 2); assert.notEqual(P.pegaBici(t), '');
  const Q = Partida.cargar(mapa, P.guardar()); assert.equal(Q.red.tramos.get(t.id).peatonal, 1); assert.equal(Q.guardar(), P.guardar());
  P.peatonal(t); assert.equal(t.peatonal, 0); calcularTrafico(P);
});
