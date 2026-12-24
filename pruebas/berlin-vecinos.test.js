// La prensa que cuenta lo mismo de dos maneras, las personas reales, los empresarios y las promesas a los vecinos.
import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync, readdirSync, readFileSync } from 'node:fs';
import * as J from '../src/berlin/simulacion/partida.js'; import { HECHOS } from '../src/berlin/simulacion/hemeroteca.js'; import { FIGURAS } from '../src/berlin/simulacion/figuras.js';
import { EMPRESARIOS, PIDEN, gesto, noGesto } from '../src/berlin/simulacion/empresarios.js'; import { cartaVecinal, PETICIONES, promesas, vivirLucha } from '../src/berlin/simulacion/lucha.js'; import { pendientes } from '../src/berlin/simulacion/pendientes.js'; import { EDIFICIOS } from '../src/berlin/simulacion/catalogo.js';
import { norma, NORMAS, ponNorma, puesta } from '../src/berlin/simulacion/normas.js';
import { SUCESOS } from '../src/berlin/simulacion/sucesos.js'; import { SUCESOS2 } from '../src/berlin/simulacion/decadas.js'; import { MONUMENTOS, RECORTES } from '../src/berlin/simulacion/monumentos.js'; import { LINEAS, paradas, trozo } from '../src/berlin/simulacion/lineas.js'; import { plano } from '../src/berlin/simulacion/ciudad.js';
const mapa = JSON.parse(readFileSync(new URL('../public/datos/berlin.json', import.meta.url))), corre = (P, m) => { while (P.mes < m) J.avanzar(P); return P; };
const vacia = (lado, mes = 40) => { const P = J.crear(mapa, { lado, semilla: 6 }); P.mes = mes; return [P, P.lados[lado]]; };

test('Berlín: cada hecho lo cuentan los dos periódicos de forma distinta, y se dice qué pasó de verdad', () => {
  const ids = new Set(); for (const h of HECHOS) { assert.ok(!ids.has(h.id), h.id); ids.add(h.id); assert.ok(h.v?.length > 20, h.id); for (const q of ['o', 'e']) assert.equal(h[q].length, 2, h.id); assert.notEqual(h.o[0], h.e[0], h.id); }
  const P = corre(J.crear(mapa, { lado: 0, semilla: 5, bots: true }), 120), ed = P.prensa.ed.filter((e) => e.enfrente); assert.ok(ed.length > 3); for (const e of ed) assert.notEqual(e.enfrente.t, e.portada.t);
});
test('Berlín: de las personas reales solo se cuentan hechos, sin frases puestas en su boca', () => {
  const F = Object.values(FIGURAS); assert.ok(F.length > 20); for (const f of F) assert.doesNotMatch(JSON.stringify(f), /[«»“”]/, f.n);
  const reales = F.map((f) => f.n); for (const q of Object.values(EMPRESARIOS)) assert.ok(!reales.includes(q.n), q.n);
});
test('Berlín: favorecer a un empresario enfada al que le vigila, y maltratarlo acaba en amenaza', () => {
  for (const lado of [0, 1]) { const [P, l] = vacia(lado, 200), [a, b] = lado ? ['dobrick', 'harnisch'] : ['knauer', 'marquardt']; l.din = l.mat = 5000; l.hilos = 5; l.emp = { [a]: { h: 50, d: 100, n: 1 }, [b]: { h: 50, d: 100, n: 1 } };
    assert.equal(gesto(P, l, a, 'favor'), ''); assert.ok(l.emp[a].h > 50 && l.emp[b].h < 50); assert.match(noGesto(P, l, a, 'visita'), /meses/); P.mes += 7; gesto(P, l, a, 'apretar'); gesto(P, l, b, 'apretar'); assert.ok(l.emp[b].h < 24);
    P.decision = null; P.cola.length = 0; l.empSig = 0; const Q = []; for (let i = 0; i < 40 && !Q.length; i++) { J.avanzar(P); Q.push(...[P.decision, ...P.cola].filter((d) => d?.id.startsWith('am-'))); P.decision = null; P.cola.length = 0; } assert.equal(Q.length, 1, 'escribe quien se quiere ir'); }
  for (const p of PIDEN) assert.ok(EMPRESARIOS[p.q], p.id);
});
test('Berlín: lo prometido a los vecinos sale en la lista, se cumple construyendo y se paga si no', () => {
  for (const lado of [0, 1]) { const [P, l] = vacia(lado); J.aplicar(P, lado, { prom: 'verde' }); assert.equal(promesas(l).length, 1); assert.ok(pendientes(P).some((d) => d.id === 'lu-verde' && d.queda === 9)); const f = l.lucha.fama;
    l.hechas.parque = (l.hechas.parque ?? 0) + promesas(l)[0].n; vivirLucha(P, l); assert.equal(promesas(l).length, 0); assert.ok(l.lucha.fama > f); assert.equal(l.lucha.hist[0].r, 'cumplida');
    const a = l.ani; J.aplicar(P, lado, { prom: 'aula' }); P.mes += 13; vivirLucha(P, l); assert.equal(l.lucha.hist[0].r, 'rota'); assert.ok(l.ani < a); }
  const [P, l] = vacia(0); J.aplicar(P, 0, { prom: '!jornada' }); assert.ok(l.paraHasta > P.mes, 'decir que no a los albañiles acaba en huelga'); assert.ok(l.bonos.some((b) => b.brig < 0));
});
test('Berlín: las cartas de los vecinos piden cosas que se pueden hacer', () => {
  const ids = new Set(); for (const p of PETICIONES) { assert.ok(!ids.has(p.id), p.id); ids.add(p.id); if (p.pieza) { assert.ok(EDIFICIOS[p.pieza], p.id); assert.ok(p.lado === undefined || EDIFICIOS[p.pieza].lado === undefined || EDIFICIOS[p.pieza].lado === p.lado, p.id); } const c = cartaVecinal({ k: p.lado ?? 0 }, p); assert.equal(c.op.length, 3); assert.equal(c.texto.split('\n').length, 2); }
  for (const lado of [0, 1]) { const P = corre(J.crear(mapa, { lado, semilla: 4, bots: true }), 240), h = P.lados[lado].lucha.hist; assert.ok(h.length > 8, `${h.length}`); assert.ok(h.some((x) => x.r === 'cumplida')); }
});
test('Berlín: una partida guardada antes de los empresarios se sigue abriendo', () => {
  const P = corre(J.crear(mapa, { lado: 1, semilla: 3, bots: true }), 60), o = JSON.parse(J.guardar(P)); o.v = 3; for (const l of o.lados) { delete l.emp; delete l.lucha; } const Q = J.cargar(JSON.stringify(o), mapa); assert.equal(Q.v, J.VERSION); corre(Q, 80); assert.ok(Q.mes >= 80);
});
test('Berlín: toda foto de archivo tiene autor y licencia apuntados', () => {
  const D = new URL('../src/berlin/interfaz/', import.meta.url); if (!existsSync(new URL('creditos.js', D))) return; const t = readFileSync(new URL('creditos.js', D), 'utf8');
  for (const c of ['fotos', 'retratos']) if (existsSync(new URL(c, D))) for (const f of readdirSync(new URL(c, D))) assert.ok(t.includes(`'${f.slice(0, -5)}'`), f);
});
test('Berlín: cada norma cambia algo, la de en medio no, y solo se toca una vez al año', () => {
  for (const n of NORMAS) { assert.equal(n.op.length, 3); assert.deepEqual(n.op[1][2], {}); for (const i of [0, 2]) { const v = Object.values(n.op[i][2]); assert.ok(v.some((x) => x > 0) && v.some((x) => x < 0), `${n.id} ${i}: algo bueno y algo malo`); } }
  const [P, l] = vacia(0, 60); assert.match(ponNorma(P, l, 'pan', 0), /Todavía/); assert.equal(ponNorma(P, l, 'alquiler', 2), ''); assert.equal(puesta(l, 'alquiler'), 2); assert.equal(norma(l, 'ani'), 4); assert.match(ponNorma(P, l, 'alquiler', 0), /12 meses/);
  const mide = (v) => { const Q = corre(J.crear(mapa, { lado: 0, semilla: 6, bots: true }), 60); if (v !== 1) ponNorma(Q, Q.lados[0], 'alquiler', v); corre(Q, 72); return Q.lados[0].conf; }; const [a, b, d] = [mide(0), mide(1), mide(2)]; assert.ok(a > d, `libres ${a}, tope ${b}, congelados ${d}`);
});
test('Berlín: cada año hay liga y la calle comenta lo que hay construido', () => {
  for (const lado of [0, 1]) { const P = J.crear(mapa, { lado, semilla: 4, bots: true }), A = []; while (P.mes < 200) { J.avanzar(P); A.push(...P.avisos.splice(0).filter((a) => a.clase === 'calle')); } assert.ok(A.length > 25, `${A.length}`); assert.ok(A.some((a) => a.x !== undefined)); for (const a of A) assert.doesNotMatch(a.t, /undefined|NaN/); assert.ok(P.lados.every((l) => l.club.a >= 1960)); }
});
test('Berlín: de 1950 a 1988 no hay huecos largos sin un hecho o una decisión con fecha', () => {
  for (const lado of [0, 1]) { const M = [...HECHOS.filter((h) => !h.si || h.si(Object.assign(J.crear(mapa, { lado, semilla: 1 }), { muro: 1 }))), ...SUCESOS, ...SUCESOS2].filter((s) => s.mes !== undefined && (s.lado === undefined || s.lado === lado)).map((s) => s.mes).filter((m) => m >= 54 && m < 522).sort((a, b) => a - b); for (let i = 1; i < M.length; i++) assert.ok(M[i] - M[i - 1] <= 20, `lado ${lado}: hueco de ${M[i] - M[i - 1]} meses tras el mes ${M[i - 1]}`); }
  assert.doesNotMatch(JSON.stringify(HECHOS), /104 países/);
});
test('Berlín: cada monumento tiene su recorte en los dos periódicos', () => {
  for (const k of Object.keys(MONUMENTOS)) { assert.equal(RECORTES[k]?.length, 2, k); for (const r of RECORTES[k]) assert.ok(r[0].length > 12 && r[1].length > 40, k); assert.notEqual(RECORTES[k][0][0], RECORTES[k][1][0]); }
});
test('Berlín: las líneas siguen la historia: túnel inundado, estaciones a oscuras con el Muro y metro nuevo en 1961', () => {
  const P = J.crear(mapa, { lado: 0, semilla: 3 }), [x0, y0, x1, y1] = mapa.limite, S = plano(mapa).parcelas, L = (id) => LINEAS.find((l) => l.id === id), en = (n) => paradas(P).find((q) => q.n === n);
  for (const q of paradas(P)) { assert.ok(q.x > x0 && q.x < x1 && q.y > y0 && q.y < y1, q.n); const c = [...S.values()].map((p) => [Math.hypot(p.x - q.x, p.y - q.y), p.l]).sort((a, b) => a[0] - b[0])[0]; if (c[0] < 60 && Math.min(...mapa.frontera.map(([x, y]) => Math.hypot(x - q.x, y - q.y))) > 120) assert.equal(q.este, c[1], `${q.n}: lado`); }
  assert.equal(en('Potsdamer Platz').l.find((x) => x.L.id === 'S Norte-Sur').e, 'agua'); assert.equal(en('Hansaplatz'), undefined);
  P.mes = J.cuando(1965, 1); P.muro = 1; P.m.muro = 193; assert.ok(en('Hansaplatz')); const F = paradas(P).filter((q) => q.l.some((x) => x.e === 'fantasma')); assert.equal(F.length, 15); assert.ok(F.every((q) => q.este)); assert.equal(en('Friedrichstraße').e, 'paso'); assert.equal(trozo(P, L('U1'), 9), 'cortado'); assert.equal(trozo(P, L('U8'), 3), 'pasa'); assert.ok(L('U5').p.slice(1).every((_, i) => trozo(P, L('U5'), i) === 'va'));
  P.muro = 0; assert.ok(paradas(P).every((q) => q.e === 'abierta'));
});
test('Berlín: un número con muertos en portada no lleva chistes alrededor', () => {
  const P = J.crear(mapa, { lado: 0, semilla: 8, bots: true }); let n = 0, vistas = 0; while (P.mes < J.cuando(1984, 1)) { J.avanzar(P); if (P.prensa.n === n) continue; n = P.prensa.n; const e = P.prensa.ed.at(-1); if (!e.portada.grave) continue; vistas++; assert.equal(e.breves.length, 0); assert.ok(!e.tiempo && !e.editorial && !e.fe && !e.carta && !e.anuncio, e.portada.t); } assert.ok(vistas >= 5);
});
