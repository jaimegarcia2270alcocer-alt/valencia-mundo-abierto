// Pruebas de Bilbao: el mapa de 1876, las reglas y unas cuantas partidas enteras.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import * as J from '../src/bilbao/simulacion/partida.js';
import { EDIFICIOS as E, OBRAS as O } from '../src/bilbao/simulacion/catalogo.js';
import { BARRIOS, ANCHO, FONDO, MEDIO } from '../src/bilbao/simulacion/plano.js';
import { ENCARGOS } from '../src/bilbao/simulacion/encargos.js';
import { SUCESOS } from '../src/bilbao/simulacion/sucesos.js';
import { EDAD, INICIO, PROLOGO } from '../src/bilbao/simulacion/datos.js';
import { lugar, pon, jugar } from './bilbao-robot.mjs';
const L = lugar(), T = L.T, S = [...L.solares.values()];
const esquinas = (p, m = 0) => { const c = Math.cos(p.r), s = Math.sin(p.r), w = ANCHO[p.t] / 2 - m, f = FONDO[p.t] / 2 - m; return [[-w, -f], [w, -f], [w, f], [-w, f]].map(([u, v]) => [p.x + u * c - v * s, p.y + u * s + v * c]); };
const pisa = (a, b) => { for (const q of [a, b]) for (let i = 0; i < 4; i++) { const n = [q[(i + 1) % 4][1] - q[i][1], q[i][0] - q[(i + 1) % 4][0]], P = (l) => l.map(([x, y]) => x * n[0] + y * n[1]), A = P(a), B = P(b); if (Math.max(...A) <= Math.min(...B) || Math.max(...B) <= Math.min(...A)) return false; } return true; };
const numeros = (o, r = '') => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'number') assert.ok(Number.isFinite(v), `${r}${k} = ${v}`); else if (v && typeof v === 'object' && k !== 'L') numeros(v, `${r}${k}.`); } };

test('Bilbao: ningún solar cae en la ría, se sale del mapa ni pisa a otro', () => {
  assert.ok(S.length > 250); const Q = S.map((p) => [p, esquinas(p, 0.05)]);
  for (const [p, e] of Q) for (const [x, y] of [...e, [p.x, p.y]]) { assert.ok(T.altura(x, y) > 0.5, `solar ${p.id} de ${p.b} en el agua`); assert.ok(x > T.x0 && x < T.x1 && y > T.y0 && y < T.y1); }
  for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) if (Math.hypot(Q[i][0].x - Q[j][0].x, Q[i][0].y - Q[j][0].y) < 42) assert.ok(!pisa(Q[i][1], Q[j][1]), `${Q[i][0].id} pisa a ${Q[j][0].id}`);
});
test('Bilbao: ninguna calle, vía ni camino pasa por encima de un solar', () => {
  for (const c of L.calles) { const l = Math.hypot(c.z[0] - c.a[0], c.z[1] - c.a[1]), nx = -(c.z[1] - c.a[1]) / l * (MEDIO - 0.1), ny = (c.z[0] - c.a[0]) / l * (MEDIO - 0.1), q = [[c.a[0] + nx, c.a[1] + ny], [c.z[0] + nx, c.z[1] + ny], [c.z[0] - nx, c.z[1] - ny], [c.a[0] - nx, c.a[1] - ny]]; for (const p of S) assert.ok(!pisa(q, esquinas(p, 0.05)), `${c.nombre} (${c.id}) pisa el solar ${p.id}`); }
  for (const k of ['carros', 'tren', 'sirga', 'subida']) for (const [x, y] of L.rutas[k]) for (const p of S) { const c = Math.cos(p.r), s = Math.sin(p.r), u = (x - p.x) * c + (y - p.y) * s, v = -(x - p.x) * s + (y - p.y) * c; assert.ok(Math.abs(u) > ANCHO[p.t] / 2 || Math.abs(v) > FONDO[p.t] / 2, `${k} pisa el solar ${p.id}`); }
});
test('Bilbao: la ría lleva del muelle al mar sin tocar tierra', () => {
  const R = L.rutas.ria; assert.ok(L.largos.ria.at(-1) > 1500); for (const [x, y] of R) assert.ok(T.altura(x, y) < 0, `encalla en ${x | 0}, ${y | 0}`); for (const c of L.muelles) { assert.ok(T.altura(c.x + c.nx * 15, c.y + c.ny * 15) < 0, `${c.id} no da al agua`); assert.ok(R.some(([x, y]) => Math.hypot(x - c.x, y - c.y) < 140), `${c.id} queda lejos de la canal`); }
  for (const b of Object.values(BARRIOS)) assert.ok(T.altura(b.x, b.y) > 0.5, b.nombre); assert.ok(BARRIOS.casco.orilla === 'derecha' && BARRIOS.desierto.orilla === 'izquierda');
});
test('Bilbao: el año y el prólogo salen de un solo sitio', () => { assert.equal(J.fecha(0).a, INICIO.anyo); assert.equal(EDAD, INICIO.anyo - 1300); assert.ok(PROLOGO.hojas.length >= 3 && PROLOGO.entrada.includes(EDAD)); });
test('Bilbao: al empezar solo hay casas; lo demás se abre por encargos y todo acaba abierto', () => {
  const P = J.crear(L, { semilla: 1 }); assert.deepEqual([...P.abre], ['casa']); for (const k of [...Object.keys(E), ...Object.keys(O)]) if (k !== 'casa') assert.ok(!J.hay(P, k), k);
  const abre = new Set(['casa', ...ENCARGOS.flatMap((e) => e.abre)]); for (const k of [...Object.keys(E), ...Object.keys(O)]) assert.ok(abre.has(k), `${k} no se abre nunca`); for (const e of ENCARGOS) assert.ok(!e.senal || abre.has(e.senal));
});
test('Bilbao: construir cobra lo que dice, no deja repetir sitio ni gastar lo que no hay', () => {
  const P = J.crear(L, { semilla: 1 }), p = S.find((q) => P.calles.includes(q.calle) && q.t === 0), d = P.din, c = J.precio(P, 'casa', p.id); assert.equal(J.impide(P, 'casa', p.id), ''); assert.ok(!J.construir(P, 'casa', p.id)); assert.equal(P.din, d - c); assert.ok(J.construir(P, 'casa', p.id)); assert.equal(P.din, d - c);
  const q = S.find((z) => P.calles.includes(z.calle) && z.t === 0 && z.id !== p.id); P.din = 10; assert.ok(J.construir(P, 'casa', q.id)); assert.equal(P.din, 10); assert.ok(!P.casas[q.id]); P.din = 1e6; assert.ok(J.construir(P, 'casa', S.find((z) => !P.calles.includes(z.calle)).id), 'sin calle no se construye'); assert.ok(J.construir(P, 'fuente', q.id), 'aún no toca');
  for (let i = 0; i < E.casa.d; i++) { J.pasarDia(P); while (P.decision) J.elegir(P, SUCESOS.find((s) => s.id === P.decision.id).op.findIndex((o) => !o.cuesta)); } assert.ok(P.casas[p.id].q <= 0);
});
test('Bilbao: los sucesos están completos, marcados y siempre dejan una salida gratis', () => {
  const ids = new Set(); for (const s of SUCESOS) { assert.ok(!ids.has(s.id), s.id); ids.add(s.id); assert.ok(['real', 'basado', 'inventado'].includes(s.tipo), s.id); assert.ok(s.titulo && s.texto && s.de && s.op.length >= 2, s.id); assert.ok(s.op.some((o) => !o.cuesta), `${s.id} no deja salida sin dinero`); for (const o of s.op) assert.ok(o.t && o.n && o.d, s.id); }
  assert.ok(SUCESOS.some((s) => s.fijo?.[0] === INICIO.cierre.anyo && s.fin));
});
test('Bilbao: con la misma semilla sale lo mismo; guardar y cargar no cambia el futuro', () => {
  const sin = (P) => J.guardar(P); assert.equal(sin(jugar(4, 'listo', 700).P), sin(jugar(4, 'listo', 700).P)); assert.notEqual(sin(jugar(4, 'listo', 700).P), sin(jugar(5, 'listo', 700).P));
  const { P } = jugar(6, 'listo', 1500), Q = J.cargar(J.guardar(P), L), sigue = (X) => { for (let i = 0; i < 700; i++) { J.pasarDia(X); if (X.decision) J.elegir(X, SUCESOS.find((s) => s.id === X.decision.id).op.findIndex((o) => !o.cuesta)); if (i % 40 === 0) pon(X, 'casa'); } return sin(X); }; assert.equal(sigue(P), sigue(Q));
});
for (const modo of ['listo', 'vago', 'loco']) test(`Bilbao: partidas enteras hasta 1890 sin números rotos ni caja imposible (${modo})`, () => {
  for (const semilla of [21, 22]) { const { P, min, sucesos, e } = jugar(semilla, modo); numeros(P); numeros(e); assert.ok(min > -10000, `caja en ${min}`); assert.ok(sucesos >= 12); assert.ok(P.hechos.some((h) => /mina se para|huelga|horas/i.test(h.t)) || P.m.huelga, 'no llega la huelga de 1890'); assert.ok(P.gente.casco + P.gente.obrera + P.gente.rica > 100); for (const k of ['animo', 'salud', 'sospecha']) assert.ok(P[k] >= 0 && P[k] <= 100); if (modo !== 'loco') assert.ok(P.enc >= 9 && P.barcosIdos > 50); assert.ok(P.ed.length > 8); }
});
test('Bilbao: las reglas no dependen del dibujo, y no hay emojis en ningún texto', () => {
  const raiz = new URL('../src/bilbao/', import.meta.url); for (const d of ['simulacion', 'interfaz', 'vista', '.']) for (const f of readdirSync(new URL(`${d}/`, raiz))) { if (!/\.(js|css)$/.test(f)) continue; const s = readFileSync(new URL(`${d}/${f}`, raiz), 'utf8'); assert.ok(!/\p{Extended_Pictographic}/u.test(s.replaceAll('©', '')), `${d}/${f} tiene emojis`); if (d === 'simulacion') assert.ok(!/from '(three|\.\.\/(vista|interfaz))/.test(s) && !/Math\.random|Date\.now/.test(s), f); }
  assert.match(readFileSync(new URL('../bilbao.html', import.meta.url), 'utf8'), /OpenStreetMap contributors/);
});
