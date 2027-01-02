// Las fichas que explican cada cifra: tienen que cuadrar con lo que usa el juego y no fallar en ninguna época.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { ficha, FICHAS, PALABRAS } from '../src/interfaz/conceptos.js';
import { motivosMadrid, suma } from '../src/simulacion/motivos.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const ciudades = ['1973', '1980', '2003'].map((a) => Partida.cargar(mapa, readFileSync(new URL(`ciudades/${a}.txt`, import.meta.url), 'utf8')));

test('todas las fichas salen en todas las épocas, sin huecos ni números rotos', () => {
  for (const P of [Partida.nueva(mapa, 7), ...ciudades]) {
    for (let i = 0; i < 8; i++) P.avanzar();
    for (const k in FICHAS) { const t = JSON.stringify(ficha(P, k), (c, v) => (v === undefined ? '' : v)); assert.ok(!/NaN|undefined|Infinity|null/.test(t), `${P.anyo()} ${k}: ${t.slice(0, 300)}`); }
  }
});
test('cada palabra subrayada y cada fila lleva a una ficha que existe', () => {
  for (const k of Object.values(PALABRAS)) assert.ok(FICHAS[k], k);
  for (const P of ciudades) for (const k in FICHAS) for (const f of ficha(P, k).filas) if (f[3]) assert.ok(FICHAS[f[3]], `${k} → ${f[3]}`);
});
test('la lista de quién aporta suma lo mismo que la cifra', () => {
  for (const P of ciudades) {
    for (const k of ['vecinosMeta', 'madridMeta', 'demandaT']) { const l = []; const v = P.mod(k, 0, l); assert.ok(Math.abs(l.reduce((s, m) => s + m[1], 0) - v) < 1e-9); }
    for (const k of ['recaudacion', 'influencia']) { const l = []; const v = P.mod(k, 1, l); assert.ok(Math.abs(l.reduce((s, m) => s * m[1], 1) - v) < 1e-9); }
    const g = P.ganancia(); assert.ok(Number.isFinite(suma(motivosMadrid(P)))); assert.ok(g.politica > 0);
  }
});
test('el historial largo no pierde el principio ni crece sin parar', () => {
  const P = ciudades[0], n = P.historia.at(-1); P.historia = Array.from({ length: 401 }, (_, i) => [i, ...n.slice(1)]); const primero = P.historia[0][0];
  for (let i = 0; i < 60; i++) P.avanzar();
  assert.ok(P.historia.length <= 401); assert.equal(P.historia[0][0], primero); assert.ok(P.historia.every((h, i, l) => !i || h[0] >= l[i - 1][0]));
});
