// La ría de Bilbao: barcos en su agua, gradas en la orilla, astillero que cobra y paga, y partidas viejas que se abren igual.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../src/bilbao/simulacion/partida.js';
import * as A from '../src/bilbao/simulacion/astilleros.js';
import { barcosEnRia, NAVIERAS, pedirBarco, TIPOS } from '../src/bilbao/simulacion/barcos.js';
import { canal } from '../src/bilbao/simulacion/canal.js';
import { astillero } from '../src/bilbao/simulacion/ria-estado.js';
import { Astilleros, enGrada } from '../src/bilbao/vista/astilleros.js';
import * as D from '../src/bilbao/simulacion/astilleros-dos.js';
import { hay as hayFabril, huella } from '../src/bilbao/simulacion/fabril.js';
import { ANALES, anales, RECORTES_AST, SUCESOS_AST } from '../src/bilbao/simulacion/astilleros-historia.js';
import { Trafico } from '../src/bilbao/vista/barcos/trafico.js';
import { pasoBarquilla } from '../src/bilbao/vista/rodar.js';
import { lugar } from './bilbao-robot.mjs';

const L = lugar(), C = canal(L), villa = (dia, mas = {}) => { const P = J.crear(L, { semilla: 7 }); P.dia = dia; P.din = 4e5; P.barcosIdos = 5; P.gente.obrera = 2600; P.gente.casco = 900; P.hornos.h0 = { k: 'horno', n: 1, q: 0 }; P.muelles.c0 = { k: 'cargadero', n: 2, q: 0 }; P.muelles.c1 = { k: 'cargadero', n: 1, q: 0 }; P.stock.muelle = 4000; return Object.assign(P, mas); };
const corre = (P, n) => { for (let i = 0; i < n; i++) { P.dia++; A.diaAstillero(P, { plantilla: 1 }); } };

test('el canal llega a todos los muelles y cada puesto está sobre agua', () => {
  for (const [k, p] of Object.entries(C.puestos)) { const d = p.clase === 'gabarras' ? 3.2 : 8, h = L.T.altura(p.x + p.nx * d, p.y + p.ny * d); assert.ok(h < -.4, `${k}: el barco quedaría en tierra (${h.toFixed(2)})`); assert.ok(L.T.altura(p.x - p.nx * 14, p.y - p.ny * 14) > .2 || p.clase === 'gabarras' || k.startsWith('c'), `${k}: el muelle no toca tierra`); }
});
test('los barcos no se pisan ni se suben a la orilla en 1880, 1895 y con uno en el astillero', () => {
  for (const dia of [1300, 6600]) { const P = villa(dia); astillero(P).nivel = 2; astillero(P).muelle.push({ id: 1, tipo: 'vapor', casa: 'villa', nombre: 'Prueba', arma: 900, de: 900 }); const T = new Trafico(L); T.poner(P);
    for (let i = 0; i < 9000; i++) { T.paso1(.5); if (i % 30 === 0) T.poner(P); if (i % 8 || i < 400) continue; const v = T.v.filter((b) => !b.atado && b.L > 14 && b.s > 0); for (const b of v) { const c = Math.cos(b.r), s = Math.sin(b.r); if (b.s > C.s.barra + 40) for (const k of [-.35, 0, .35]) assert.ok(L.T.altura(b.x + c * b.L * k, b.y + s * b.L * k) < .05, `${b.nombre} (${b.tipo}, ${b.fase}) en tierra`); }
      for (let a = 0; a < v.length; a++) for (let q = a + 1; q < v.length; q++) { const x = v[a], y = v[q]; if (Math.hypot(x.x - y.x, x.y - y.y) > (x.L + y.L) / 2) continue; const dentro = (m, n) => { const c = Math.cos(n.r), s = Math.sin(n.r); return [-.45, -.2, 0, .2, .45].some((k) => { const dx = m.x + Math.cos(m.r) * m.L * k - n.x, dy = m.y + Math.sin(m.r) * m.L * k - n.y; return Math.abs(dx * c + dy * s) < n.L / 2 - 1 && Math.abs(-dx * s + dy * c) < n.B / 2 - .3; }); }; assert.ok(!dentro(x, y) && !dentro(y, x), `se pisan ${x.nombre} (${x.fase}) y ${y.nombre} (${y.fase})`); } } }
});
test('la barquilla del Puente Vizcaya deja pasar a los barcos y aun así cruza', () => {
  const P = villa(6600); P.lineas.puentev = { k: 'puentev', n: 1, q: 0 }; const T = new Trafico(L); T.poner(P); let t = 0, viajes = 0, antes = 0; for (let i = 0; i < 20000; i++) { T.paso1(.25); if (i % 60 === 0) T.poner(P); t = pasoBarquilla(t, .25, T); const f = (t / 26) % 1; if (f > .2 && f < .8) { if (!antes) viajes++; antes = 1; assert.ok(!T.v.some((b) => b.B > 3 && !b.atado && Math.abs(b.s - C.s.puente) < b.L / 2 + 2), 'un barco pasa por donde está la barquilla'); } else antes = 0; } assert.ok(viajes > 25, `solo ${viajes} viajes`);
});
test('cada grada está en tierra, mira al agua y no pisa a la de al lado', () => {
  const G = Object.entries(A.GRADAS); for (const [k, g] of G) { assert.ok(L.T.altura(g.x0, g.y) > 1.2, `${k}: la proa no pisa tierra`); assert.ok(L.T.altura(g.x1 + 14, g.y) < -.3, `${k}: no entra en el agua`); for (const [t, q] of Object.entries(TIPOS)) if (A.OBRA[t] && q.L <= g.max && (k === 'ribera') === !!q.madera) { const s = enGrada(k, t); assert.ok(s.x - q.L / 2 >= g.x0 - 1.5, `${t} no cabe en ${k}`); for (let d = 0; d <= 1; d += .1) { const x = s.x + (g.x1 + q.L * .5 + 13 - s.x) * d + q.L / 2; if (x > g.x1 + 8) assert.ok(L.T.altura(x, g.y) < .05, `${t} se come la otra orilla al salir de ${k}`); } } }
  for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const [, a] = G[i], [, b] = G[j]; assert.ok(Math.abs(a.y - b.y) > (a.B + b.B) / 2 + 6 || a.x1 < b.x0 || b.x1 < a.x0, 'dos gradas se pisan'); }
});
test('un encargo se firma, se construye, se bota, pasa las pruebas y se cobra', () => {
  const P = villa(700); assert.equal(A.nivel(P), 0); assert.equal(A.impideNivel(P), ''); A.ampliar(P); corre(P, 46); assert.equal(A.nivel(P), 1); corre(P, 60); const a = astillero(P); assert.ok(a.ofertas.length); const o = a.ofertas.find((q) => q.tipo === 'gabarra'), din = P.din; assert.equal(A.aceptar(P, o.id), ''); assert.ok(P.din > din); assert.equal(A.contratar(P, 10), ''); const q = a.gradas[0]; let v = 0; for (let i = 0; i < 90 && q.av < 1; i++) { corre(P, 1); assert.ok(q.av >= v); v = q.av; } assert.equal(q.av, 1); assert.equal(A.botar(P, q.id), ''); assert.equal(a.muelle.length, 1); assert.ok(barcosEnRia(P).some((b) => b.id === `obra-${q.id}` && b.fijo)); corre(P, 40); assert.equal(a.hechos, 1); assert.ok(Math.abs(q.cobrado - o.precio) < o.precio * .2); assert.ok(a.gana > 0); assert.ok(P.hechos.some((h) => h.t.includes(q.nombre)));
});
test('sin dinero no hay hierro, con prisa hay huelga y tarde se cobra menos', () => {
  const P = villa(3000); const a = astillero(P); a.nivel = 2; a.obreros = 95; a.gradas.push({ id: 9, tipo: 'vapor', casa: 'arriaran', nombre: 'Prueba', cliente: 'X', grada: 'hierro', precio: 30000, plazo: 3010, desde: 3000, av: 0, cal: 0, ritmo: 2, coste: 0, cobrado: 9000 }); P.din = 0; corre(P, 10); assert.equal(a.gradas[0].av, 0); assert.equal(a.falta, 'madera'); P.din = 3e5; corre(P, 70); assert.ok(a.cansa > 40, `cansancio ${a.cansa}`); a.sig = 50; for (let i = 0; i < 900 && !a.huelga; i++) { if (!a.gradas.some((q) => q.av < 1)) a.gradas.push({ id: ++a.sig, tipo: 'vapor', casa: 'arriaran', nombre: 'Otro', cliente: 'X', grada: 'hierro', precio: 30000, plazo: 0, av: 0, cal: 0, ritmo: 2, coste: 0, cobrado: 0 }); a.cansa = 90; corre(P, 1); } assert.ok(a.huelga > 0); const av = a.gradas.map((q) => q.av).join(); corre(P, 5); assert.equal(a.gradas.map((q) => q.av).join(), av); A.pactar(P); assert.equal(a.huelga, 0);
  const h = a.historia.find((q) => q.nombre === 'Prueba') ?? null; if (h) assert.ok(h.tarde > 0);
});
test('misma partida, mismo astillero; y quien no tiene astillero ni se entera', () => {
  const uno = () => { const P = villa(3000); astillero(P).nivel = 2; corre(P, 700); return JSON.stringify(P.ria); }; assert.equal(uno(), uno()); const P = J.crear(L, { semilla: 3 }); for (let i = 0; i < 200; i++) J.pasarDia(P); assert.equal(P.ria, undefined);
});
test('las partidas de antes se abren y las nuevas se guardan enteras', () => {
  const v = J.cargar(readFileSync(new URL('./bilbao-v1.json', import.meta.url), 'utf8'), L); assert.equal(A.nivel(v), 0); assert.ok(barcosEnRia(v).length); for (let i = 0; i < 40; i++) J.pasarDia(v); const P = villa(3000); astillero(P).nivel = 2; corre(P, 200); const Q = J.cargar(J.guardar(P), L); assert.deepEqual(Q.ria, JSON.parse(JSON.stringify(P.ria)));
});
test('las mejoras de otra época no se venden antes de tiempo, y los encargos son de su año', () => {
  const P = villa(6000); astillero(P).nivel = 2; P.lineas.astillero = { k: 'astillero', n: 1, q: 0 }; assert.ok(!A.conocida(P, 'carola')); assert.notEqual(A.impideMejora(P, 'martillo'), ''); for (const dia of [12500, 21500, 34500]) { P.dia = dia; const a = astillero(P); a.ofertas = []; for (let i = 0; i < 500; i++) { corre(P, 1); for (const o of a.ofertas) assert.ok(1876.6 + P.dia / 360 <= TIPOS[o.tipo].hasta + 1.5, `${o.tipo} en ${Math.round(1876 + P.dia / 360)}`); } } P.dia = 12000; P.din = 9e6; assert.equal(A.mejorar(P, 'martillo'), ''); corre(P, 160); assert.ok(A.tiene(P, 'martillo'));
});
test('pedirBarco trae uno, y ninguno sale antes de su época', () => {
  const P = villa(2000); assert.equal(pedirBarco(P, 'petrolero'), ''); const id = pedirBarco(P, 'pasaje', 'villa', { nombre: 'Visita' }); assert.equal(id, ''); P.dia = 3000; const b = pedirBarco(P, 'pasaje', 'villa', { nombre: 'Visita' }); assert.ok(barcosEnRia(P).some((q) => q.id === b && q.nombre === 'Visita')); for (const d of [10, 1500, 5000, 13000]) { P.dia = d; for (const q of barcosEnRia(P)) { const a = 1876.6 + d / 360; assert.ok(a >= TIPOS[q.tipo].desde || q.id === b, `${q.tipo} en ${a}`); assert.ok(NAVIERAS[q.casa]); } }
});
test('el puente de Deusto se abre antes de que llegue el barco, y nadie roza las pilas', async () => {
  const { pideDeusto } = await import('../src/bilbao/vista/rodar.js'), { DEUSTO } = await import('../src/bilbao/vista/grandes.js'), { a, z } = L.sitios.puented, D = Math.hypot(z[0] - a[0], z[1] - a[1]), s0 = C.cerca((a[0] + z[0]) / 2, (a[1] + z[1]) / 2);
  const P = villa(18000); P.lineas.puented = { k: 'puented', n: 1, q: 0 }; const T = new Trafico(L); T.poner(P); let pasan = 0, abre = 0, cerrado = 0;
  for (let i = 0; i < 24000; i++) { T.paso1(.25); if (i % 40 === 0) T.poner(P); abre += Math.max(-.25 / 6, Math.min(.25 / 6, pideDeusto(T, s0) - abre)); if (!abre) cerrado++; for (const b of T.v) { const v = ((b.x - a[0]) * (z[0] - a[0]) + (b.y - a[1]) * (z[1] - a[1])) / D, w = Math.abs((b.x - a[0]) * (z[1] - a[1]) - (b.y - a[1]) * (z[0] - a[0])) / D; if (w > 4) continue; pasan++; assert.ok(v - b.B / 2 > DEUSTO.p1 * D && v + b.B / 2 < DEUSTO.p2 * D, `${b.id} roza una pila (${v.toFixed(1)} de ${D.toFixed(0)})`); if (b.B >= 3) assert.ok(abre > .9, `${b.id} pasa con el puente al ${(abre * 100).toFixed(0)} %`); } }
  assert.ok(pasan > 50, 'no ha pasado nadie'); assert.ok(cerrado > 6000, 'no se cierra nunca');
});

test('la ría se despeja en unos segundos para botar, con el tráfico que haya', () => {
  for (const [dia, grada, tipo] of [[1700, 'ribera', 'bergantin'], [6000, 'hierro', 'vapor'], [9000, 'grande', 'carguero20']]) {
    const P = villa(dia), T = new Trafico(L); T.poner(P); for (let i = 0; i < 1500; i++) { T.paso1(.5); if (i % 20 === 0) T.poner(P); } const tramo = Astilleros.prototype.barrido.call({ ria: { flota: { trafico: T } } }, { grada, S: enGrada(grada, tipo) });
    for (let k = 0; k < 30; k++) { let t = 0, w = 0; while (t < 30) { const l = T.corta('b', ...tramo); if (l && t >= 3.3) break; if (!l) { w += .05; for (let q = 0; q < 10; q++) T.paso1(.05 * Math.min(1, Math.max(.2, w))); } T.paso1(.05); t += .05; } assert.ok(t < 3.3 + 5, `${grada}: ${t.toFixed(1)} s`); T.abre('b'); for (let i = 0; i < 170; i++) T.paso1(.5); T.poner(P); }
  }
});
test('Euskalduna y La Naval no pisan casas, calles, vías, muelles ni el astillero de la villa', () => {
  const C = canal(L), S = D.suelo(); assert.ok(S.length > 20); for (const [x, y, r] of S) {
    for (const p of L.solares.values()) assert.ok(Math.hypot(p.x - x, p.y - y) > r + 6, `solar ${p.b} ${x | 0},${y | 0}`); for (const k of ['carros', 'subida', 'sirga', 'tren', 'tranvia']) for (const [a, b] of L.rutas[k]) assert.ok(Math.hypot(a - x, b - y) > r * .8, `${k} ${x | 0},${y | 0}`); for (const [k, m] of Object.entries(C.puestos)) assert.ok(Math.hypot(m.x - x, m.y - y) > r + 10, `${k} ${x | 0},${y | 0}`);
    { const { a, z } = L.sitios.puented, l = Math.hypot(z[0] - a[0], z[1] - a[1]), k = Math.max(0, Math.min(1, ((x - a[0]) * (z[0] - a[0]) + (y - a[1]) * (z[1] - a[1])) / l / l)); assert.ok(Math.hypot(a[0] + (z[0] - a[0]) * k - x, a[1] + (z[1] - a[1]) * k - y) > r + 10, `puente de Deusto ${x | 0},${y | 0}`); }
    for (const g of Object.values(A.GRADAS)) assert.ok(x + r * .7 < g.x0 - 10 || x - r * .7 > g.x1 || Math.abs(y - g.y) > g.B / 2 + r * .7, `grada ${x | 0},${y | 0}`); }
  for (const G of [D.GRADA_E, D.GRADA_N]) { const en = (u) => L.T.altura(G.x + Math.cos(G.r) * u, G.y + Math.sin(G.r) * u); assert.ok(en(0) > 1.5 && en(G.l + 12) < 0, `${G.x}`); assert.ok(en(0) < G.h + .6); }
});
test('los otros astilleros llegan en su año, y su historia se cuenta entera y con respeto', () => {
  assert.equal(D.estadoE(J.cuando(1899)), 0); assert.equal(D.estadoE(J.cuando(1905)), 2); assert.equal(D.estadoE(J.cuando(1989)), 3); assert.equal(D.estadoN(J.cuando(1910)), 0); assert.equal(D.enGradaE(J.cuando(1902, 8)).nombre, 'Portu'); assert.equal(D.enGradaN(J.cuando(1918)).nombre, 'Alfonso XIII');
  for (let d = 0; d < J.cuando(1990); d += 97) for (const [q, G] of [[D.enGradaE(d), D.GRADA_E], [D.enGradaN(d), D.GRADA_N]]) if (q) { assert.ok(q.av >= 0 && q.av <= 1); assert.ok(TIPOS[q.tipo].L * (q.talla ?? 1) < G.l, q.tipo); assert.ok(NAVIERAS[q.casa], q.casa); }
  for (const s of SUCESOS_AST) { assert.equal(s.tipo, 'real'); assert.ok(RECORTES_AST[s.id], s.id); } for (const id of ['reconversion83', 'noviembre84', 'cierre88']) assert.ok(SUCESOS_AST.find((s) => s.id === id).grave && RECORTES_AST[id].serio, id); assert.equal(anales({ dia: J.cuando(1896) }).length, 6); assert.equal(anales({ dia: J.cuando(1990) }).length, ANALES.length);
  const P = villa(700); P.dia = J.cuando(1983, 9); for (let i = 0; i < 2000; i++) { J.pasarDia(P); if (P.decision) { const l = J.suceso(P).op, k = l.findIndex((o) => !o.no); assert.ok(k >= 0, P.decision.id); J.elegir(P, k); } } assert.ok(P.m.reconversion83 && P.m.noviembre84 && P.m.cierre88); assert.ok(Number.isFinite(P.din) && Number.isFinite(P.pib.t));
});
test('la hoja del astillero tiene su botón en el menú', async () => {
  const { readFile } = await import('node:fs/promises'), t = await readFile(new URL('../src/bilbao/interfaz/hojas.js', import.meta.url), 'utf8'); assert.match(t.match(/GRUPOS = .*/)[0], /'astillero'/); assert.match(t, /astillero: hojaAstillero/);
});
test('las gradas se consultan también en una partida de antes, sin que haya pasado un día', () => {
  const P = villa(J.cuando(1904)); P.lineas.astillero = { n: 1, q: 0 }; delete P.ria; const l = A.gradasDe(P); assert.equal(l.length, 3); assert.ok(l.every((g) => g.barco === null)); assert.equal(P.ria, undefined);
});
test('el tranvía no pisa Deusto, ni su puente levadizo, ni el campo de fútbol', () => {
  { const e = L.sitios.estadio, c = Math.cos(e.r), n = Math.sin(e.r); for (const [x, y] of L.rutas.tranvia) { const X = x - e.x, Y = y - e.y; assert.ok(Math.abs(X * c + Y * n) > e.w / 2 + 3 || Math.abs(Y * c - X * n) > e.f / 2 + 3, `campo ${x | 0},${y | 0}`); } }
  const { a, z } = L.sitios.puented, l = Math.hypot(z[0] - a[0], z[1] - a[1]); for (const [x, y] of L.rutas.tranvia) { const k = Math.max(0, Math.min(1, ((x - a[0]) * (z[0] - a[0]) + (y - a[1]) * (z[1] - a[1])) / l / l)); assert.ok(Math.hypot(a[0] + (z[0] - a[0]) * k - x, a[1] + (z[1] - a[1]) * k - y) > 30, `puente ${x | 0},${y | 0}`); }
  for (const s of L.solares.values()) if (s.b === 'deusto') assert.ok(L.rutas.tranvia.every(([x, y]) => Math.hypot(x - s.x, y - s.y) > 16), `solar ${s.x | 0},${s.y | 0}`);
});
test('las grúas de mástil tienen los pies en tierra y la explanada de la villa no toca La Naval', () => {
  for (const [k, l] of Object.entries(A.MASTILES)) for (const [u, s] of l) { const g = A.GRADAS[k], y = g.y + s * (g.B / 2 + (k === 'hierro' ? 4.8 : 3.6)); for (const a of [-1.7, 1.7]) for (const b of [-1.7, 1.7]) assert.ok(L.T.altura(u + a, y + b) > .5, `${k} ${u} ${s}`); }
  const G = D.GRADA_N, c = Math.cos(G.r), n = Math.sin(G.r); for (const [u, s] of D.MASTILES_N) assert.ok(L.T.altura(G.x + u * c - s * 13.4 * n, G.y + u * n + s * 13.4 * c) > .8, `La Naval ${u} ${s}`);
  for (const [x, y, r] of D.suelo()) assert.ok(x + r < -42 || y < 380 || x > 200, `${x | 0},${y | 0} pegado al astillero de la villa`);
});
test('vías, tapias, montones y casas obreras: cada cosa en su sitio y nada antes de 1901', () => {
  assert.equal(huella(J.cuando(1900)).length, 0); assert.ok(huella(J.cuando(1920)).length > huella(J.cuando(1904)).length); assert.ok(hayFabril('olabeaga', J.cuando(1990)).every((q) => q.k !== 'monton' || q.a === undefined));
  const H = huella(), S = D.suelo(), C = canal(L), cerca = (p, l, m) => l.find((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < m), P = A.GRADAS;
  for (const [x, y, r, q] of H) { const d = `${q.k} ${x | 0},${y | 0}`, p = [x, y]; assert.ok(L.T.altura(x, y) > 1.2, `${d} en el agua`); assert.ok(L.T.altura(x, y) < 13, `${d} en el monte`); const s = S.find((w) => Math.hypot(w[0] - x, w[1] - y) < w[2] * .8 + r); assert.ok(!s, `${d} pisa un astillero (${s?.map((v) => v | 0)})`);
    for (const k of ['carros', 'subida', 'sirga', 'tren', 'tranvia']) assert.ok(!cerca(p, L.rutas[k], r + 3.5), `${d} pisa ${k}`); for (const w of L.solares.values()) assert.ok(Math.hypot(w.x - x, w.y - y) > r + 9, `${d} pisa un solar`); for (const [k, m] of Object.entries(C.puestos)) assert.ok(Math.hypot(m.x - x, m.y - y) > r + 14, `${d} pisa ${k}`); for (const h of L.hornos) assert.ok(Math.abs(h.x - x) > 36 + r || Math.abs(h.y - y) > 20 + r, `${d} pisa un horno`);
    for (const e of Object.values(L.sitios)) if (e.w && e !== L.sitios.astillero) { const c = Math.cos(e.r), n = Math.sin(e.r), X = x - e.x, Y = y - e.y; assert.ok(Math.abs(X * c + Y * n) > e.w / 2 + r || Math.abs(Y * c - X * n) > e.f / 2 + r, `${d} pisa un sitio`); }
    assert.ok(!(x > -31 - r && x < 41 + r && y > 493 - r) && !(x > -15 - r && x < 135 + r && y > 399 - r && y < 471 + r) && !(x > 129 - r && x < 207 + r && y > 325 - r && y < 377 + r), `${d} pisa el astillero de la villa`);
    for (const [X, Y, R, Q] of H) if (Q !== q && !(q.k === 'via' && Q.k === 'via')) assert.ok(Math.hypot(X - x, Y - y) > r + R - .5, `${d} pisa ${Q.k} ${X | 0},${Y | 0}`); }
});
