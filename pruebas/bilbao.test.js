// Pruebas de Bilbao: el mapa de 1876, las reglas y unas cuantas partidas enteras.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import * as J from '../src/bilbao/simulacion/partida.js';
import { EDIFICIOS as E, OBRAS as O } from '../src/bilbao/simulacion/catalogo.js';
import { BARRIOS, ANCHO, FONDO, MEDIO } from '../src/bilbao/simulacion/plano.js';
import { ENCARGOS } from '../src/bilbao/simulacion/encargos.js';
import * as M from '../src/bilbao/simulacion/mundo.js';
import * as N from '../src/bilbao/simulacion/pais.js';
import { peso, razones, SECTORES } from '../src/bilbao/simulacion/economia.js';
import { PETICIONES, responder } from '../src/bilbao/simulacion/privado.js';
import { RECADOS } from '../src/bilbao/simulacion/recados.js';
import { FIJOS, SUCESOS } from '../src/bilbao/simulacion/sucesos.js';
import { EDAD, INICIO, PROLOGO } from '../src/bilbao/simulacion/datos.js';
import { lugar, pon, jugar } from './bilbao-robot.mjs';
import { viajes } from '../src/bilbao/simulacion/viajes.js';
import * as Emp from '../src/bilbao/simulacion/empresarios.js';
import * as Per from '../src/bilbao/simulacion/personajes.js';
import { RECORTES } from '../src/bilbao/simulacion/recortes.js';
const L = lugar(), T = L.T, S = [...L.solares.values()];
const esquinas = (p, m = 0) => { const c = Math.cos(p.r), s = Math.sin(p.r), w = ANCHO[p.t] / 2 - m, f = FONDO[p.t] / 2 - m; return [[-w, -f], [w, -f], [w, f], [-w, f]].map(([u, v]) => [p.x + u * c - v * s, p.y + u * s + v * c]); };
const pisa = (a, b) => { for (const q of [a, b]) for (let i = 0; i < 4; i++) { const n = [q[(i + 1) % 4][1] - q[i][1], q[i][0] - q[(i + 1) % 4][0]], P = (l) => l.map(([x, y]) => x * n[0] + y * n[1]), A = P(a), B = P(b); if (Math.max(...A) <= Math.min(...B) || Math.max(...B) <= Math.min(...A)) return false; } return true; };
const numeros = (o, r = '') => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'number') assert.ok(Number.isFinite(v), `${r}${k} = ${v}`); else if (v && typeof v === 'object' && k !== 'L') numeros(v, `${r}${k}.`); } };

const gratis = (P) => J.elegir(P, J.suceso(P).op.findIndex((o) => !o.no && o.cuesta <= 0));
const MEMO = new Map(), entera = (s, m) => { const k = `${s}${m}`; if (!MEMO.has(k)) MEMO.set(k, jugar(s, m)); return MEMO.get(k); };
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
  const abre = new Set(['casa', ...J.MODERNO.map(([, k]) => k), ...ENCARGOS.flatMap((e) => e.abre ?? [])]); for (const k of [...Object.keys(E), ...Object.keys(O)]) assert.ok(abre.has(k), `${k} no se abre nunca`); for (const e of ENCARGOS) assert.ok(!e.senal || abre.has(e.senal));
});
test('Bilbao: construir cobra lo que dice, no deja repetir sitio ni gastar lo que no hay', () => {
  const P = J.crear(L, { semilla: 1 }), p = S.find((q) => P.calles.includes(q.calle) && q.t === 0), d = P.din, c = J.precio(P, 'casa', p.id); assert.equal(J.impide(P, 'casa', p.id), ''); assert.ok(!J.construir(P, 'casa', p.id)); assert.equal(P.din, d - c); assert.ok(J.construir(P, 'casa', p.id)); assert.equal(P.din, d - c);
  const q = S.find((z) => P.calles.includes(z.calle) && z.t === 0 && z.id !== p.id); P.din = 10; assert.ok(J.construir(P, 'casa', q.id)); assert.equal(P.din, 10); assert.ok(!P.casas[q.id]); P.din = 1e6; assert.ok(J.construir(P, 'casa', S.find((z) => !P.calles.includes(z.calle)).id), 'sin calle no se construye'); assert.ok(J.construir(P, 'fuente', q.id), 'aún no toca');
  for (let i = 0; i < E.casa.d; i++) { J.pasarDia(P); while (P.decision) gratis(P); } assert.ok(P.casas[p.id].q <= 0);
});
test('Bilbao: los sucesos están completos, marcados, escalan con la villa y siempre dejan una salida gratis', () => {
  const ids = new Set(), pobre = jugar(9, 'listo', 900).P, rico = jugar(9, 'listo', J.cuando(1903)).P; for (const s of SUCESOS) {
    assert.ok(!ids.has(s.id), s.id); ids.add(s.id); assert.ok(['real', 'basado', 'inventado'].includes(s.tipo), s.id); for (const P of [pobre, rico]) { const din = P.din; for (const d of [0, 9e6]) { P.din = d; const q = J.suceso(P, s); assert.ok(q.titulo && q.texto && q.de && q.op.length >= 2, s.id); assert.ok(q.op.some((o) => !o.no && o.cuesta <= 0), `${s.id} no deja salida sin dinero`); for (const o of q.op) { assert.ok(o.t && o.d, s.id); assert.ok(o.n || o.chips.length, `${s.id}: «${o.t}» no dice a qué afecta`); assert.ok(Number.isFinite(o.cuesta) && Number.isFinite(o.din), s.id); } } P.din = din; }
  }
  assert.ok(FIJOS.length > 25); for (const f of [1, 2]) assert.ok(FIJOS.some((s) => s.fin === f), `falta el cierre ${f}`); for (let i = 1; i < FIJOS.length; i++) assert.ok(J.cuando(...FIJOS[i].fijo) >= J.cuando(...FIJOS[i - 1].fijo), FIJOS[i].id);
});
test('Bilbao: con la misma semilla sale lo mismo; guardar y cargar no cambia el futuro', () => {
  const sin = (P) => J.guardar(P); assert.equal(sin(jugar(4, 'listo', 700).P), sin(jugar(4, 'listo', 700).P)); assert.notEqual(sin(jugar(4, 'listo', 700).P), sin(jugar(5, 'listo', 700).P));
  const { P } = jugar(6, 'listo', 1500), Q = J.cargar(J.guardar(P), L), sigue = (X) => { for (let i = 0; i < 700; i++) { J.pasarDia(X); if (X.decision) gratis(X); if (i % 40 === 0) pon(X, 'casa'); } return sin(X); }; assert.equal(sigue(P), sigue(Q));
});
for (const modo of ['listo', 'vago', 'loco', 'mina']) test(`Bilbao: partidas enteras hasta 1914 sin números rotos ni caja imposible (${modo})`, () => {
  for (const semilla of [21, 22]) { const { P, min, sucesos, e } = entera(semilla, modo); numeros(P); numeros(e); assert.ok(min > -P.pib.t * 0.05 - 10000, `caja en ${min}`); assert.ok(sucesos >= 40, `${sucesos} sucesos`); assert.ok(P.m.huelga, 'no llega la huelga de 1890'); assert.ok(P.m.fin1 && P.m.fin2, 'no llegan los cierres'); assert.ok(J.poblacion(P) > 100); for (const k of ['animo', 'salud', 'sospecha', 'tension']) assert.ok(P[k] >= 0 && P[k] <= 100); assert.ok(P.infl >= 0 && P.infl <= 120); assert.ok(P.ed.length > 8); }
});
test('Bilbao: quien juega bien cumple casi todo, nunca pasa dos años sin nada que decidir y el dinero no se desborda', () => {
  for (const s of [21, 22]) { const R = entera(s, 'listo'); assert.ok(R.P.enc >= 34, `${R.P.enc} encargos`); assert.ok(R.muertos < 400, `${R.muertos} días sin decidir`); assert.ok(R.max < 1.6e6, `caja de ${R.max}`); assert.ok(J.fecha(R.hitos.at(12)[1]).a <= 1891, 'el principio va lento'); }
});
test('Bilbao: el peso en España queda en cifras creíbles y las formas de jugar dan economías distintas', () => {
  for (const s of [21, 22]) {
    const q = (m) => { const P = entera(s, m).P, w = peso(P), p = (k) => P.pib.s[k] / P.pib.t; return { P, w, p }; }, bien = q('listo'), mina = q('mina'), vago = q('vago'); assert.deepEqual(Object.keys(bien.P.pib.s).sort(), Object.keys(SECTORES).sort());
    assert.ok(bien.w.parte > 1.8 && bien.w.parte < 5, `${bien.w.parte} % de España`); assert.ok(bien.w.rel > 1 && bien.w.rel < 3.2, `${bien.w.rel} por habitante`); assert.ok(vago.w.parte < bien.w.parte * 0.3 && vago.P.barcosIdos > 50, 'no hacer nada debe ser viable y más pobre');
    assert.ok(mina.p('mina') > bien.p('mina') * 1.4, 'vivir de la mina debe notarse'); assert.ok(bien.P.pib.t > mina.P.pib.t * 1.15); assert.ok(mina.P.tension > bien.P.tension + 20 && mina.P.salud < bien.P.salud - 10); const h = (P) => new Set(P.hechos.map((x) => x.t)), a = h(bien.P), b = h(mina.P); assert.ok([...a].filter((x) => !b.has(x)).length > 25, 'cuentan la misma historia');
  }
});
test('Bilbao: subir tasas y jornales espanta la inversión, y se dice por qué', () => {
  const P = jugar(3, 'listo', J.cuando(1892)).P, Q = J.cargar(J.guardar(P), L); Q.tasas.arbitrio = 1.5; Q.tasas.jornal = 6; const a = P.inv.ing, b = Q.inv.ing; for (const X of [P, Q]) for (let i = 0; i < 540; i++) { J.pasarDia(X); if (X.decision) gratis(X); } assert.ok(Q.inv.clima < P.inv.clima - 25, `${Q.inv.clima} y ${P.inv.clima}`); assert.ok(Q.inv.ing - b < (P.inv.ing - a) * 0.5); const r = Object.fromEntries(razones(Q, J.estado(Q))); assert.ok(r['Tasa del mineral'] < -20 && r.Jornales < -20);
});
test('Bilbao: Bilbao no entra en ninguna guerra, se elija lo que se elija', () => {
  const T = (s, P) => JSON.stringify(J.suceso(P, s)); for (const P of [entera(21, 'listo').P, entera(21, 'vago').P]) for (const s of SUCESOS) { const t = T(s, P); assert.ok(!/(Bilbao|la villa) (entra|va|se suma) (en|a) la guerra|batallón de Bilbao|se alistan/i.test(t), s.id); }
  for (const m of ['listo', 'mina', 'vago', 'loco']) for (const h of entera(21, m).P.hechos) assert.ok(!/Bilbao entra en guerra/i.test(h.t)); for (const id of ['mozos', 'melilla']) assert.match(T(SUCESOS.find((s) => s.id === id), entera(21, 'listo').P), /No va nadie|nadie de Bilbao/i, id);
});
test('Bilbao: los negocios que piden solar se pueden aceptar, compartir o rechazar, y el dinero lo nota', () => {
  const P = jugar(5, 'listo', J.cuando(1890)).P; P.casas = {}; for (const k of Object.keys(PETICIONES).filter((k) => k !== 'horno' && k !== 'ensanche')) for (const que of ['ceder', 'parte', 'no']) { P.din = 1e6; P.inv.bolsa = 1e6; P.peticion = { k, dia: P.dia, hasta: P.dia + 200 }; const n = Object.keys(P.casas).length, c = P.inv.clima, d = P.din; assert.equal(responder(P, que), '', `${k} ${que}`); assert.equal(Object.keys(P.casas).length, n + (que === 'no' ? 0 : 1)); assert.ok(que === 'no' ? P.inv.clima < c : P.inv.clima >= Math.min(100, c)); assert.equal(P.din < d, que === 'parte'); }
});
test('Bilbao: las cartas se contestan según el carácter, los regalos se eligen con cabeza y todo vuelve', () => {
  const nuevo = () => { const P = jugar(7, 'listo', J.cuando(1891, 3)).P; J.desbloquea(P, 'mundo', 'america', 'delegaciones'); P.din = 1e6; P.mundo.cartas = []; P.mundo.viaje = null; return P; }, media = (k, t, x) => { let s = 0; for (let i = 0; i < 40; i++) { const P = nuevo2(i); assert.equal(M.escribir(P, k, t, x), '', `${k} ${t} ${x}`); const c = M.ficha(P, k).conf; P.dia += 400; M.mesMundo(P, J.cuando); const q = P.mundo.cartas.find((z) => z.k === k); assert.ok(q.r.length > 40 && q.como && q.ef.length); s += M.ficha(P, k).conf - c; } return s / 40; }; const base = J.guardar(nuevo()), nuevo2 = (i) => { const P = J.cargar(base, L); P.az = i * 99991 + 5; P.mundo.rutas = []; return P; };
  assert.ok(media('cardiff', 'carta', 'comercial') > media('cardiff', 'carta', 'guasa') + 1); assert.ok(media('buenosaires', 'carta', 'amable') > media('buenosaires', 'carta', 'guasa') + 1); assert.ok(media('bayona', 'regalo', 'makila') > media('bayona', 'regalo', 'chacoli') + 1);
  const P = nuevo2(3); for (const [k, C] of Object.entries(M.CIUDADES)) { assert.ok(C.quien && C.nota && M.ZONAS[C.zona] && M.CARGAS[C.trae] && C.gusta.every((g) => M.REGALOS[g]), k); assert.ok(M.idas(k).length); } assert.ok(M.enviar(P, 'cardiff', []) && M.enviar(P, 'cardiff', ['orfeon', 'curas', 'marinos'])); assert.equal(M.enviar(P, 'buenosaires', ['pelotaris']), ''); assert.ok(M.enviar(P, 'cardiff', ['orfeon'])); P.dia += 500; assert.ok(M.mesMundo(P, J.cuando).some((n) => n.que === 'viaje' && n.q.r)); assert.equal(P.mundo.viaje, null);
  assert.ok(M.esperanza(P, 'boise', ['aizkolaris']) > M.esperanza(P, 'londres', ['bertsolaris']) + 0.2);
});
test('Bilbao: apostar por América o por Europa da otra economía y otras noticias, y las rutas no son dinero gratis', () => {
  for (const s of [21, 22]) { const a = entera(s, 'america').P, e = entera(s, 'europa').P; assert.ok(M.colonia(a) > M.colonia(e) * 2.5); const tira = (P) => P.pib.s.comercio / P.pib.s.hierro; assert.ok(tira(a) > tira(e), 'América vive más del comercio; Europa, del hierro'); assert.ok(M.confianza(a, 'sur') > M.confianza(e, 'sur') + 5); const n = (P) => P.mundo.noticias.map((x) => x[0] + x[2]).join(); assert.notEqual(n(a), n(e), 'el mundo les pilla igual'); assert.ok(a.din < 2e6 && e.din < 2e6); }
  const P = entera(21, 'europa').P, r = P.mundo.rutas[0]; if (r) { const uno = M.rinde(P, { ...r, n: 1 }), seis = M.rinde(P, { ...r, n: 6 }); assert.ok(seis.bruto < uno.bruto * 5, 'llenar una ruta de barcos debe rendir menos'); assert.ok(uno.riesgo > 0); }
});
test('Bilbao: la lista de viajes cuadra con las rutas y no cambia la partida', () => {
  const P = J.cargar(J.guardar(entera(21, 'europa').P), L); P.mundo.rutas = [{ k: 'cardiff', ida: 'mineral', n: 2, seguro: 1, dia: P.dia - 30, ult: 0 }, { k: 'habana', ida: 'hierro', n: 1, seguro: 1, dia: P.dia, ult: 0 }]; const antes = J.guardar(P), vistas = new Set();
  for (let i = 0; i < 260; i++, P.dia++) { const l = viajes(P), m = l.filter((v) => v.propio); assert.equal(m.length, 3); assert.equal(new Set(l.map((v) => v.id)).size, l.length); for (const v of m) { vistas.add(v.fase); assert.ok(v.avance >= 0 && v.avance < 1 && v.llegada > P.dia && v.salida < v.llegada && M.CARGAS[v.carga] && v.ciudad, JSON.stringify(v)); } }
  P.dia -= 260; assert.equal(J.guardar(P), antes); assert.equal(vistas.size, 4);
});
test('Bilbao: Madrid y las comarcas dan y quitan', () => {
  const P = jugar(8, 'listo', J.cuando(1896)).P; P.din = 5e6; P.infl = 120; for (const c of Object.values(P.comarcas)) Object.assign(c, { n: 1, q: 0 }); for (const [k, g] of Object.entries(N.GESTIONES)) { P.leyes = {}; P.infl = 120; const s = P.sospecha, r = Object.keys(g.rel).map((c) => P.comarcas[c].rel); assert.equal(N.gestionar(P, k), '', k); assert.ok(P.infl < 120 && P.sospecha >= Math.min(100, s)); assert.ok(Object.values(g.rel).some((v) => v < 0), `${k} no molesta a nadie`); void r; assert.ok(N.gestionar(P, k), 'dos veces no'); }
  for (const k of Object.keys(N.COMARCAS)) { const d = P.din; assert.equal(N.ayudar(P, k), ''); assert.ok(P.din < d); } assert.ok(RECADOS.every((r) => r.t && r.d && r.n > 0));
});
test('Bilbao: una partida de la primera versión se abre, conserva lo hecho y sigue', () => {
  const v1 = JSON.parse(readFileSync(new URL('./bilbao-v1.json', import.meta.url))), P = J.cargar(JSON.stringify(v1), L); assert.equal(P.v, J.VERSION); assert.equal(Object.keys(P.casas).length, Object.keys(v1.casas).length); assert.equal(Math.round(P.din), Math.round(v1.din)); assert.equal(J.poblacion(P), v1.gente.casco + v1.gente.obrera + v1.gente.rica); for (let i = 0; i < 720; i++) { J.pasarDia(P); if (P.decision) gratis(P); } numeros(P); assert.ok(P.pib.t > 0); assert.throws(() => J.cargar('{"v":99}', L));
});
test('Bilbao: las reglas no dependen del dibujo, y no hay emojis en ningún texto', () => {
  const raiz = new URL('../src/bilbao/', import.meta.url); for (const d of ['simulacion', 'interfaz', 'vista', '.']) for (const f of readdirSync(new URL(`${d}/`, raiz))) { if (!/\.(js|css)$/.test(f)) continue; const s = readFileSync(new URL(`${d}/${f}`, raiz), 'utf8'); assert.ok(!/\p{Extended_Pictographic}/u.test(s.replaceAll('©', '')), `${d}/${f} tiene emojis`); if (d === 'simulacion') assert.ok(!/from '(three|\.\.\/(vista|interfaz))/.test(s) && !/Math\.random|Date\.now/.test(s), f); }
  assert.match(readFileSync(new URL('../bilbao.html', import.meta.url), 'utf8'), /OpenStreetMap contributors/);
});
const HECHA = jugar(21, 'listo').P, copia = () => J.cargar(J.guardar(HECHA), L);
test('Bilbao: los empresarios llegan, abren negocios, escriben, se tienen celos y pueden irse de verdad', () => {
  const P = copia(); P.decision = null; P.din = 1e6; const l = Emp.presentes(P); assert.ok(l.length >= 3, `solo ${l.length}`); for (const k of l) { assert.ok(Emp.negociosDe(P, k).length <= Emp.EMPRESARIOS[k].tope); assert.ok(P.jefes[k].humor >= 0 && P.jefes[k].humor <= 100); assert.ok(Emp.persona(P, k).nombre); }
  for (const k of l) for (const que of Object.keys(Emp.PIDE)) { P.decision = { id: 'empresario', k, que }; const s = J.suceso(P); assert.equal(s.tipo, 'inventado'); assert.equal(s.op.length, 4); assert.ok(!/undefined|NaN|=>/.test([s.titulo, s.de, s.texto, s.porque, ...s.op.flatMap((o) => [o.t, o.n, o.d])].join(' ')), que); }
  const k = l.find((q) => Emp.negociosDe(P, q).some((id) => P.casas[id])), otro = l.find((q) => q !== k); P.jefes[k].humor = P.jefes[otro].humor = 50; P.decision = { id: 'empresario', k, que: 'dinero' }; J.elegir(P, 0); assert.ok(P.jefes[k].humor > 60, 'contento'); assert.ok(P.jefes[otro].humor < 50, 'celos');
  P.jefes[k].humor = 0; const n = Object.keys(P.casas).length, suyos = Emp.negociosDe(P, k).filter((id) => P.casas[id]).length; for (let i = 0; i < 30 && Emp.aqui(P, k); i++) { P.decision = { id: 'empresario', k, que: 'dinero' }; J.elegir(P, 2); } assert.ok(!Emp.aqui(P, k), 'no se ha ido'); assert.equal(Object.keys(P.casas).length, n - suyos); assert.ok(P.hechos.some((h) => /se va de Bilbao/.test(h.t))); numeros(P);
  for (const id of ['trampa', 'pelea']) for (let i = 0; i < 3; i++) { const [a, r] = Emp.presentes(P); P.decision = { id, k: a, r }; if (!a || !r) break; J.elegir(P, i); assert.equal(P.decision, null); }
});
test('Bilbao: los personajes reales salen en sus años, con efecto pequeño y tope de tres obras', () => {
  const P = copia(); P.decision = null; P.din = 1e7; for (const [k, q] of Object.entries(Per.PERSONAJES)) { assert.ok(q.a[0] < q.a[1] && q.x.length > 40, k); const m = q.vida.match(/\d{4}/g).map(Number); assert.ok(q.a[0] > m[0] && q.a[1] <= Math.max(...m) + 1, `${k} sale fuera de su vida`); }
  assert.ok(!Object.keys(Emp.EMPRESARIOS).some((k) => Object.values(Per.PERSONAJES).some((q) => Emp.EMPRESARIOS[k].gente.some(([, n]) => n.includes(q.nombre.split(' ').at(-1)))))); // ningún inventado lleva el apellido de uno real
  const l = Per.vivos(P).filter((k) => Per.PERSONAJES[k].ap); let n = 0; for (const k of l) if (!Per.respaldar(P, k)) n++; assert.equal(n, Math.min(Per.TOPE, l.length)); assert.ok(Per.impideRespaldo(P, l[0])); const e = P.efectos.length; for (let i = 0; i < 2400; i++) { J.pasarDia(P); if (P.decision) J.elegir(P, J.suceso(P).op.findIndex((o) => !o.no)); } assert.ok(P.efectos.filter((q) => q.ap).length === 0 && e); numeros(P);
});
test('Bilbao: los recortes cuentan el mismo hecho de otra manera según la decisión', () => {
  assert.ok(HECHA.recortes.length > 20); for (const [id, r] of Object.entries(RECORTES)) { const s = SUCESOS.find((q) => q.id === id); if (s) assert.equal(s.tipo, 'real', id); if (Array.isArray(r.t)) assert.ok(new Set(r.t).size === r.t.length, `${id} repite titular`); }
  for (const r of HECHA.recortes) assert.ok(r.t && !/undefined|NaN/.test(JSON.stringify(r)), r.id); const q = JSON.parse(J.guardar(HECHA)); delete q.recortes; delete q.jefes; delete q.apoyos; delete q.conocidos; const V = J.cargar(JSON.stringify(q), L); for (let i = 0; i < 400; i++) { J.pasarDia(V); if (V.decision) J.elegir(V, J.suceso(V).op.findIndex((o) => !o.no)); } numeros(V);
});
