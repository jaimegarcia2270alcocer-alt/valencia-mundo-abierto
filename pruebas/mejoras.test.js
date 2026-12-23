// Mejorar un edificio público y poner al día una fábrica: se compra, se hace la obra, cambia lo que da y se guarda.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { SERVICIOS } from '../src/simulacion/economia.js';
import { TECNICAS } from '../src/simulacion/ciencia.js';
import { atraso, avanzarMejoras, costeModernizar, EFECTO, epocaDe, MEJORAS, mejorar, modernizar, modernizarTodo, pegaMejora, rinde, ser, siguiente, vecinosViejos } from '../src/simulacion/mejoras.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const muestra = readFileSync(new URL('../public/datos/escaparate.json', import.meta.url), 'utf8');
const ciudad = () => { const P = Partida.cargar(mapa, muestra); P.suceso = null; P.cola = []; P.dinero = 5e5; P.avance += 12 * Math.max(0, 2006 - P.anyo()); return P; }, lista = (P) => [...P.red.parcelas.values()];

test('las mejoras están bien escritas y ninguna sale gratis', () => {
  for (const sv of Object.keys(SERVICIOS)) {
    const l = MEJORAS[sv]; assert.ok(l?.length >= 2, `${sv} tiene pocas mejoras`); let antes = 0;
    for (const [n, t, coste, x, desde, tec] of l) { assert.ok(n && t && coste > 0 && x, `${sv}: ${n}`); assert.ok(Object.keys(x).some((k) => k === 'm' || k === 'para' || EFECTO[k]), `${sv}: ${n} no hace nada`); assert.ok((desde ?? antes) >= antes, `${sv}: ${n} va antes que la anterior`); antes = desde ?? antes; if (tec) assert.ok(TECNICAS[tec], tec); }
  }
  assert.ok(MEJORAS.politecnica.length >= 8 && MEJORAS.nuclear.length >= 4);
});

test('comprar una mejora cuesta, tarda, cambia el edificio y se guarda a medias', () => {
  const P = ciudad(), p = lista(P).find((q) => q.sv && q.n && MEJORAS[q.sv][0][3].empleo); P.libre = true; assert.ok(p); p.mj = 0;
  const M = siguiente(p), d = P.dinero, antes = ser(p).empleo; assert.equal(mejorar(P, p), ''); assert.equal(P.dinero, d - M[2]); assert.equal(pegaMejora(P, p), 'Ya hay obras');
  for (let i = 0; i < 3; i++) avanzarMejoras(P); const Q = Partida.cargar(mapa, P.guardar()), q = Q.red.parcelas.get(p.id); assert.ok(q.mo > 0 && q.mq === 'mejora', 'la obra sigue tras cargar');
  for (let i = 0; i < 200 && p.mo !== undefined; i++) avanzarMejoras(P); assert.equal(p.mj, 1); assert.ok(ser(p).empleo > antes); assert.equal(Partida.cargar(mapa, P.guardar()).red.parcelas.get(p.id).mj, 1);
  P.libre = false; P.dinero = 0; assert.notEqual(pegaMejora(P, p), '');
});

test('la primera torre de una nuclear mejorada da más luz', () => {
  const p = { sv: 'nuclear', n: 1 }, a = ser(p).luz; for (let mj = 1; mj <= MEJORAS.nuclear.length; mj++) assert.ok(ser({ ...p, mj }).luz >= a); assert.ok(ser({ ...p, mj: MEJORAS.nuclear.length }).luz > a * 1.5);
});

test('una fábrica vieja rinde menos y modernizar el polígono la pone al día; las casas no envejecen', () => {
  const P = ciudad(), e = epocaDe(P.anyo()); assert.ok(e > 0, 'la ciudad de muestra es posterior a 1980'); const f = lista(P).find((q) => q.z === 3 && q.n && !q.obra); f.an = 1964; f.mo = undefined; P.calcularBarrios();
  assert.equal(atraso(P, f), e); assert.ok(rinde(f) < 1); assert.equal(atraso(P, { z: 1, n: 1, an: 1964 }), 0); const c = costeModernizar(f), d = P.dinero; assert.equal(modernizar(P, f), ''); assert.equal(P.dinero, d - c);
  for (let i = 0; i < 40 && f.mo !== undefined; i++) avanzarMejoras(P); assert.equal(f.an, P.anyo()); assert.equal(atraso(P, f), 0); assert.equal(rinde(f), 1);
  for (const q of lista(P)) if (q.z === 3) { q.an = 1964; q.mo = undefined; } const n = vecinosViejos(P, f).length; assert.ok(n >= 1); assert.equal(modernizarTodo(P, f), ''); assert.equal(vecinosViejos(P, f).length, 0);
});
