// Cada aviso tiene que significar algo: una causa con cifra, una consecuencia, un sitio donde se arregla y que no se repita sin motivo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { avisos, Tablon } from '../src/simulacion/avisos.js';
import { causaCalle, motivosCalle, motivosVecinos, suma } from '../src/simulacion/motivos.js';
import { calcularVida } from '../src/simulacion/vida.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const abre = (n) => Partida.cargar(mapa, readFileSync(new URL(`./ciudades/${n}.txt`, import.meta.url), 'utf8'));
const semana = (P) => { let i = 0; while (P.suceso && i++ < 9) P.responder(0); P.avanzar(); };

test('un problema dice qué pasa, qué ocurre si no haces nada y dónde se arregla', () => {
  for (const n of ['1973', '1980', '2003']) { const P = abre(n); for (let i = 0; i < 24; i++) { semana(P); for (const a of avisos(P)) { assert.ok(a.titulo && a.texto && a.ir && a.boton, a.id); assert.ok(a.c === 'idea' || a.si, a.id); assert.ok(!/NaN|undefined|Infinity/.test(Object.values(a).join(' ')), a.texto); } } }
});

test('pocos a la vez, y lo que ya sabes no se repite hasta que empeora', () => {
  const P = abre('1973'), T = new Tablon(); let l; for (let i = 0; i < 8; i++) { semana(P); l = T.mira(P).lista; assert.ok(l.length <= 3); }
  assert.ok(l.length, 'esa ciudad tiene algún problema'); const a = l[0]; T.calla(P, a); assert.ok(!T.mira(P).lista.some((x) => x.id === a.id)); P.callados[a.id][0] = a.v / 2; assert.ok(T.mira(P).lista.some((x) => x.id === a.id), 'ha empeorado: vuelve');
  T.calla(P, a); assert.deepEqual(Partida.cargar(mapa, P.guardar()).callados, P.callados, 'se guarda con la partida');
});

test('al arreglarse lo dice una vez', () => {
  const P = abre('1973'), T = new Tablon(); P.paro = 30; T.mira(P); P.semana += 4; assert.ok(T.mira(P).lista.some((a) => a.id === 'paro')); P.semana += 5; P.paro = 4; assert.match(T.mira(P).hecho, /paro/); assert.equal(T.mira(P).hecho, null);
});

test('si la gente vive bien, la calle enfadada no manda a mirar cómo vive', () => {
  const P = abre('1980'); semana(P); P.lucha.malestar = 80; P.lucha.por = ['Encierro en la Politécnica', P.luna()]; const c = causaCalle(P); assert.ok(c.pasa); assert.match(c.dice, /Encierro/);
  P.paro = 45; P.lucha.malestar = 60; assert.equal(causaCalle(P).id, 'paro');
});

test('las cifras que se enseñan son las que usa el juego', () => {
  const P = abre('2003'); calcularVida(P); assert.ok(Math.abs(P.vida.ahogo - P.vida.apuro.reduce((s, v, l) => s + (v * P.cuenta.gente[l]) / P.cuenta.gente.reduce((a, b) => a + b, 0), 0)) < 1e-6);
  for (const l of [motivosVecinos(P), motivosCalle(P)]) assert.ok(Number.isFinite(suma(l)) && l.every((m) => Number.isFinite(m.v)));
});

test('un edificio sin agua por estar en otra red tiene esa causa', () => {
  const P = abre('1973'); semana(P); const p = [...P.red.parcelas.values()].find((q) => q.z === 1 && q.n && q.o), t = P.red.tramos.get(p.t); P.redes.push({ agua: { da: 0, pide: 1 }, luz: { da: 9, pide: 1 } }); const r = t.red; t.red = P.redes.length - 1;
  const a = avisos(P).find((x) => x.id === 'agua'); t.red = r; assert.match(a.titulo, /edificios? sin agua/); assert.match(a.texto, /unidas/); assert.equal(a.ir, 'sitio');
});
