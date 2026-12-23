import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { cerrarLucha } from '../src/simulacion/lucha.js';
import { pendientes } from '../src/simulacion/pendientes.js';
import { entorno, mezcla } from '../src/interfaz/sonido.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const suma = (m) => Object.values(m).reduce((a, b) => a + b, 0);
const zona = (z, n, ruido = 0) => { // un barrio entero de una sola cosa
  const parcelas = new Map(Array.from({ length: n }, (_, i) => [i, { id: i, x: (i % 5) * 26, y: Math.floor(i / 5) * 26, z, n: 1, ruido }]));
  return { red: { parcelas, tramos: new Map(), nodos: new Map() } };
};

test('lo prometido sale como tarea y se va al cumplirse', () => {
  const P = Partida.nueva(mapa, 3); assert.equal(pendientes(P).length, 0);
  P.efecto({ promesa: 'salario' }); P.efecto({ promesa: 'barrio' });
  const l = pendientes(P); assert.deepEqual(l.map((d) => d.id), ['p_salario', 'p_barrio'], 'primero la que antes vence');
  for (const d of l) { assert.ok(d.titulo && d.pide && d.ir && d.queda > 0); if (d.van !== null) assert.ok(d.van >= 0 && d.van <= 1); }
  P.leyes.salario = 2; cerrarLucha(P); assert.ok(P.lucha.cumplidas >= 1); assert.ok(!pendientes(P).some((d) => d.id === 'p_salario'));
});

test('una calle de casas suena mucho menos que las fábricas', () => {
  const casas = entorno(zona(1, 25), 52, 52, 200), fabricas = entorno(zona(3, 25), 52, 52, 200), campo = entorno(zona(1, 0), 0, 0, 200);
  assert.ok(casas.casas > 0.9 && fabricas.fabricas > 0.9 && campo.campo === 1);
  assert.ok(suma(mezcla(casas, false, true)) < 0.04, 'casi silencio entre casas'); assert.ok(suma(mezcla(casas, false, true)) * 2.5 < suma(mezcla(fabricas, false, true)));
  assert.ok(suma(mezcla(fabricas, true, true)) < suma(mezcla(fabricas, false, true)), 'de noche, menos');
  const lejos = entorno(zona(3, 25), 52, 52, 2500); assert.ok(suma(mezcla(lejos, false, true)) < suma(mezcla(fabricas, false, true)), 'desde muy arriba, menos');
});
