// La lista de pulido (docs/PULIDO.md): demanda con motivo, urgencias en los atascos y deshacer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { alcance, SERVICIOS, URGE } from '../src/simulacion/economia.js';
import { motivosDemanda } from '../src/simulacion/motivos.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const abre = (n) => Partida.cargar(mapa, readFileSync(new URL(`./ciudades/${n}.txt`, import.meta.url), 'utf8'));

test('cada tipo de suelo dice por qué hace falta o por qué no', () => {
  for (const n of ['1973', '1980', '2003']) { const P = abre(n); P.avanzar(); const l = motivosDemanda(P); assert.equal(l.length, 5); for (const d of l) { assert.ok(Number.isFinite(d.v), d.k); assert.ok(d.por.length > 9 && !/NaN|undefined/.test(d.por), d.por); } }
});

test('un atasco acorta hasta dónde llegan los bomberos, pero no un jardín', () => {
  const P = abre('1973'); P.avanzar(); const t = [...P.red.tramos.values()].find((x) => x.tipo), pon = (sv) => ({ sv, t: t.id, z: 7, n: 1 }); t.flujo = [0, 0, 0];
  P.trafico.atasco = 0; assert.equal(alcance(P, pon('bomberos')), SERVICIOS.bomberos.radio); P.trafico.atasco = 0.4; const r = alcance(P, pon('bomberos')); assert.ok(r < SERVICIOS.bomberos.radio * 0.8 && r > SERVICIOS.bomberos.radio * 0.5);
  assert.equal(alcance(P, pon('parque')), SERVICIOS.parque.radio); assert.ok(URGE.has('hospital'));
});

test('la copia de antes de una obra devuelve las calles y el dinero (en eso se apoya deshacer)', () => {
  const P = abre('1973'), texto = P.guardar(), d = P.dinero, n = P.red.tramos.size, t = P.red.tramos.keys().next().value;
  P.red.tramos.delete(t); P.dinero -= 999; const Q = Partida.cargar(mapa, texto); assert.equal(Q.red.tramos.size, n); assert.ok(Q.red.tramos.has(t)); assert.ok(Math.abs(Q.dinero - d) < 1);
});

test('la rotonda se ajusta al sitio, no pisa edificios y se guarda con su tamaño', () => {
  const P = abre('1973'), red = P.red, l = [...red.nodos.values()].filter((n) => n.tramos.length > 2 && red.esMio(n.x, n.y)), hechas = []; P.dinero = 1e5;
  for (const n of l) { const T = P.estudiaCruce(n, 2), d = P.dinero; if (T.motivo) { assert.equal(P.cruce(n, 2), T.motivo); continue; } assert.equal(P.cruce(n, 2), ''); assert.ok(Math.abs(d - P.dinero - T.coste) < 1e-6); hechas.push(n); }
  assert.ok(hechas.length >= 18, `solo ${hechas.length} de ${l.length}`); assert.ok(new Set(hechas.map((n) => n.e)).size === 3);
  for (const n of hechas) { const r = red.radioRotonda(n); assert.ok(red.isla(n) > 2 && red.isla(n) < r - 4); for (const p of red.parcelas.values()) if ((p.n || p.obra) && p.z !== 4 && Math.hypot(p.x - n.x, p.y - n.y) < 60) assert.ok(!red.pisa(p, (x, y) => Math.hypot(x - n.x, y - n.y) < r)); }
  const Q = Partida.cargar(mapa, P.guardar()); for (const n of hechas) { assert.equal(Q.red.nodos.get(n.id).e, n.e); assert.equal(Q.red.nodos.get(n.id).c, 2); }
  assert.equal(P.cruce(hechas[0], 0), ''); assert.equal(hechas[0].e, undefined);
});
