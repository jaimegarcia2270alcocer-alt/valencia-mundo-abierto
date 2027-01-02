// El pleno y los grupos: las normas se proponen, se negocian y se votan; y los grupos empujan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { GRUPOS, LEYES } from '../src/simulacion/politica.js';
import { apoyos, cerrarCortes, dirigente, gesto, golpe, pegaPropuesta, proponer, queja, recibir, REPOSO, retirar, votos } from '../src/simulacion/cortes.js';
import { motivosGrupo, suma } from '../src/simulacion/motivos.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const TEXTOS = Object.fromEntries(['1973', '1980', '2003'].map((n) => [n, readFileSync(new URL(`./ciudades/${n}.txt`, import.meta.url), 'utf8')]));
const abre = (n) => { const P = Partida.cargar(mapa, TEXTOS[n]); P.capitulos.push('grupos'); P.puntos.politica = 150; return P; };
const pasa = (P, n) => { for (let i = 0; i < n; i++) { P.semana += 4; cerrarCortes(P); } };

test('los votos salen de sus sumandos en cualquier época y nunca pasan del total', () => {
  for (const n of ['1973', '1980', '2003']) { const P = abre(n), de = P.regimen() === 'democracia' ? 99 : 100; for (const [k, L] of Object.entries(LEYES)) if (!L.ayuda) for (const i of [0, 1, 2]) { const v = votos(P, k, i); assert.ok(v >= 0 && v <= de, `${n} ${k}`); assert.equal(v, Math.max(0, Math.min(de, suma(apoyos(P, k, i))))); } }
});

test('una norma se propone, se vota en su plazo y entra en vigor solo si gana', () => {
  const P = abre('1980'); P.parlamento.escanos = { tuyo: 60, vecinos: 20, comercio: 12, huerta: 7 }; P.leyes.prensa = 1; P.cortes.empuja = null;
  assert.ok(proponer(P, 'prensa', 2)); assert.ok(!proponer(P, 'calle', 2)); assert.equal(P.leyes.prensa, 1); pasa(P, 3); assert.equal(P.leyes.prensa, 2); assert.equal(P.cortes.actas[0].si, true);
  P.parlamento.escanos = { tuyo: 10, vecinos: 30, comercio: 49, huerta: 10 }; P.rumbo.socio = null; P.leyes.industria = 0; for (const g in P.grupos) P.grupos[g] = 30;
  assert.ok(proponer(P, 'industria', 2)); pasa(P, 4); assert.equal(P.leyes.industria, 0); assert.equal(P.cortes.actas[0].si, false); assert.match(pegaPropuesta(P, 'industria', 2), /espera/); pasa(P, REPOSO); assert.equal(pegaPropuesta(P, 'industria', 2), '');
});

test('negociar suma votos una vez por grupo, y ceder cuesta dinero cada mes', () => {
  const P = abre('1980'); P.parlamento.escanos = { tuyo: 30, vecinos: 25, comercio: 29, huerta: 15 }; P.rumbo.socio = null; P.leyes.industria = 1; proponer(P, 'industria', 2);
  const T = P.cortes.curso, a = votos(P, 'industria', 2, T), g = P.mod('gasto', 0); assert.ok(gesto(P, 'empresa', 'ceder')); assert.ok(!gesto(P, 'empresa', 'hablar')); assert.ok(gesto(P, 'huerta', 'hablar')); assert.ok(votos(P, 'industria', 2, T) > a); assert.ok(P.mod('gasto', 0) > g); assert.ok(retirar(P)); assert.equal(P.cortes.curso, null);
});

test('el decreto es inmediato y escuece cada vez más', () => {
  const P = abre('1973'); P.leyes.industria = 1; const a = P.grupos.empresa; P.ley('industria', 2); assert.equal(P.leyes.industria, 2); const b = P.grupos.empresa; assert.ok(b < a); P.leyes.reparto = 0; P.ley('reparto', 1); assert.ok(b - P.grupos.empresa > a - b);
});

test('un grupo enfadado pide una norma que le conviene; si no llega, actúa', () => {
  for (const g of Object.keys(GRUPOS)) {
    const P = abre('1973'); P.cortes.ultimo = -99; for (const q in P.grupos) P.grupos[q] = q === g ? 10 : 90; P.leyes = { ...P.leyes, lengua: 0, prensa: 0, calle: 0, industria: 2, salario: 2, tienda: 0, campo: 0 };
    pasa(P, 1); const E = P.cortes.empuja; assert.equal(E.g, g); assert.ok(LEYES[E.k][g][E.nivel] > LEYES[E.k][g][P.leyes[E.k]]);
    const f = E.fuerza; assert.ok(recibir(P)); assert.ok(E.fuerza < f); P.semana += 0; let n = 0; while (P.cortes.empuja && n++ < 90) pasa(P, 1); assert.equal(P.cortes.empuja, null); assert.ok(P.nota.startsWith(golpe(g).nombre));
    P.cortes.empuja = { ...E, fuerza: 50 }; P.leyes[E.k] = E.nivel; const v = P.grupos[g]; pasa(P, 1); assert.equal(P.cortes.empuja, null); assert.ok(P.grupos[g] > v);
  }
});

test('dirigentes, motivos y pleno sobreviven al guardado', () => {
  const P = abre('2003'); proponer(P, 'lengua', P.leyes.lengua ? P.leyes.lengua - 1 : 1); const Q = Partida.cargar(mapa, P.guardar()); assert.deepEqual(Q.cortes, P.cortes);
  for (const g of Object.keys(GRUPOS)) { assert.deepEqual(dirigente(Q, g), dirigente(P, g)); for (const m of motivosGrupo(P, g)) assert.ok(Number.isFinite(m.v), `${g} ${m.id}`); const q = queja(P, g); if (q) assert.ok(LEYES[q.k].niveles[q.nivel]); }
  const V = JSON.parse(P.guardar()); delete V.s.cortes; assert.equal(Partida.cargar(mapa, JSON.stringify(V)).cortes.curso, null);
});
