import test from 'node:test';
import assert from 'node:assert/strict';
import { Partida } from '../src/simulacion/partida.js';
import { pasosNivel, VIAS } from '../src/simulacion/vias.js';
import { calcularTrafico, tiempo } from '../src/simulacion/trafico.js';
import { PRECIO_NIVEL } from '../src/simulacion/niveles.js';
import { alto } from '../src/vista/pasos.js';
import { mapa } from './ayuda.js';

const conVia = () => { const P = Partida.nueva(mapa, 3); P.red.abierto = true; P.dinero = 1e5; P.hechos.push('trensur'); P.red.ponerVia(VIAS.trensur, 11); return P; };
test('donde una calle cruza la vía hay paso a nivel, y se espera; por un puente, no', () => {
  const P = conVia(), antes = pasosNivel(P).length, r = P.calle(-1300, -1300, -700, -1300, 1); assert.ok(r.ok, r.motivo); const l = pasosNivel(P); assert.equal(l.length, antes + 1);
  const t = P.red.tramos.get(l.at(-1).t); assert.equal(t.pasos, 1); const con = tiempo(t); t.pasos = 0; assert.ok(con > tiempo(t) + 5);
  const q = P.red.estudiar(-1300, -1200, -600, -1200, 1, 1); assert.ok(q.ok, q.motivo); assert.ok(q.coste > P.red.estudiar(-1300, -1200, -600, -1200, 1).coste * 3); assert.ok(P.calles([{ x: -1300, y: -1200 }, { x: -600, y: -1200 }], 1, 1));
  calcularTrafico(P); assert.equal(pasosNivel(P).length, antes + 1);
});
test('una calle no puede ir por encima de la vía a lo largo', () => { const P = conVia(), r = P.red.estudiar(-900, -1080, -1070, -1600, 1); assert.ok(!r.ok); assert.match(r.motivo, /vía/); });
test('más alto o más hondo, más caro', () => { assert.ok(PRECIO_NIVEL(0) < PRECIO_NIVEL(1) && PRECIO_NIVEL(1) < PRECIO_NIVEL(2) && PRECIO_NIVEL(-1) > PRECIO_NIVEL(2)); });
test('con la barrera bajada se para antes; si no cabe al otro lado, también; ya dentro, se sale', () => {
  const t = { id: 1, largo: 100 }, p = { t: 1, s: 50, M: 8, baja: 1, cerrado: true }, l = { l: [p] };
  assert.ok(Math.abs(alto(l, t, 1, 10) - 38.6) < 0.01); assert.equal(alto(l, t, 1, 47), Infinity); Object.assign(p, { baja: 0, cerrado: false }); assert.equal(alto(l, t, 1, 10), Infinity); assert.ok(alto(l, t, 1, 10, 55) < 50);
});
