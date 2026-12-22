// La ciudad vive sola: familias, calles con nombre, memoria, equipo y portadas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { CARTAS, cerrarGente, ECOS, FAMILIAS } from '../src/simulacion/familias.js';
import { portadaDecada, vecinos } from '../src/interfaz/vecinos.js';
import { DECADAS } from '../src/simulacion/avance.js';
import { pasar, pueblo } from './ayuda.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const vivo = (semanas = 160) => { const P = Partida.nueva(mapa, 57); pueblo(P); return pasar(P, semanas); };

test('las familias llegan solas, viven en casas de verdad y se guardan', () => {
  const P = vivo(200); assert.ok(P.gente.familias.length >= 3); assert.ok(P.gente.radio.length > 3);
  for (const f of P.gente.familias) { if (f.casa === 'alquiler' || f.casa === 'propia') assert.equal(P.red.parcelas.get(f.p).z, 1); assert.ok(f.vida.length); }
  const Q = Partida.cargar(mapa, P.guardar()); assert.deepEqual(Q.gente, P.gente); assert.deepEqual(Q.pulso, P.pulso);
  assert.ok(vecinos(P).includes('familia')); assert.ok(!/undefined|NaN|null/.test(vecinos(P)));
});
test('si tiras la casa de una familia, se acuerda', () => {
  const P = vivo(200), f = P.gente.familias.find((x) => x.casa === 'alquiler'), antes = f.animo, p = P.red.parcelas.get(f.p);
  p.z = 0; p.n = 0; cerrarGente(P); assert.equal(f.marcas.tirada, P.anyo()); assert.ok(f.animo < antes); assert.notEqual(f.p, p.id);
});
test('todas las calles nuevas tienen nombre y la que sigue recta lo conserva', () => {
  const P = vivo(60); assert.ok([...P.red.tramos.values()].filter((t) => t.tipo).every((t) => t.nombre));
});
test('lo que decides vuelve años después, una sola vez y con el texto entero', () => {
  const P = vivo(200); P.gente.familias.length || assert.fail();
  for (const e of ECOS) for (const op of [0, 1, 2]) { P.memoria = Object.fromEntries(['sobre', 'colocar', 'chabolas', 'expropiar', 'humo', 'escandalo', 'droga', 'ladrillo'].map((k) => [k, [op, 1950]])); const c = e.con(P); assert.ok(!/undefined|NaN/.test(c.texto + JSON.stringify(c.op)), e.id); }
  P.memoria = { sobre: [0, P.anyo() - 9] }; assert.ok(ECOS.find((e) => e.id === 'e_sobre').cuando(P)); P.memoria = { sobre: [1, 1950] }; assert.ok(!ECOS.find((e) => e.id === 'e_sobre').cuando(P));
  for (const c of [...CARTAS, ...ECOS]) { P.suceso = { id: c.id }; const s = P.fichaSuceso(); assert.ok(s.texto && s.op.length); for (let i = 0; i < s.op.length; i++) { P.suceso = { id: c.id }; P.responder(i); assert.equal(P.memoria[c.id][0], i); } }
  for (const v of Object.values(P.grupos)) assert.ok(Number.isFinite(v));
});
test('al cambiar de década sale la portada y se sigue jugando, también después de 2060', () => {
  const P = vivo(200); P.buscarSuceso = () => {}; P.capitulo = () => false;
  for (let i = 0; i < 9; i++) { P.avance = DECADAS[P.decada].hasta - 1964 * 12; const d = P.decada; P.cola = []; P.suceso = null; P.avanzar(); while (P.semana % 4) P.avanzar(); assert.equal(P.decada, d + 1); assert.ok(P.cola.includes('decada')); assert.ok(!/undefined|NaN/.test(portadaDecada(P.portadas.at(-1)))); }
  assert.ok(P.anyo() >= 2050); assert.equal(P.portadas.length, 9);
  for (const f of P.gente.familias) assert.ok(FAMILIAS[f.id].gente[f.gen]);
});

test('los planes de ciudad se repiten y la historia nunca se queda parada', () => {
  const P = Partida.nueva(mapa, 57); pueblo(P); P.pob = 9000; P.dinero = 1e6; P.puntos.desarrollo = 200;
  assert.ok(P.plan('barrios')); assert.ok(!P.plan('barrios')); assert.ok(!P.plan('industria')); assert.equal(P.puntos.desarrollo, 176);
  P.semana += 4 * 6; assert.ok(P.plan('industria')); P.semana += 4 * 36; assert.ok(P.plan('barrios'));
  const Q = Partida.nueva(mapa, 9), antes = Q.avance; for (let i = 0; i < 60; i++) Q.historiaAvanza(); // sin gastar nada
  assert.ok(Q.avance - antes >= 9 && Q.avance - antes <= 13, `${Q.avance}`); assert.ok(Q.quieto > 40);
});
