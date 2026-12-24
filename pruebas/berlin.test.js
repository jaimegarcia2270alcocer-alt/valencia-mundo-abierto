import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import * as J from '../src/berlin/simulacion/partida.js'; import { SUCESOS2 } from '../src/berlin/simulacion/decadas.js'; import { EDIFICIOS } from '../src/berlin/simulacion/catalogo.js'; import { CARTAS } from '../src/berlin/simulacion/cartas.js'; import { SUCESOS, AZAR } from '../src/berlin/simulacion/sucesos.js'; import { RAMAS, TRAMAS } from '../src/berlin/simulacion/ramas.js'; import { TRAS } from '../src/berlin/simulacion/linde.js'; import * as E from '../src/berlin/simulacion/enfrente.js'; import { DESPUES } from '../src/berlin/simulacion/despues.js'; import { MUNDOS, coser, fabrica } from '../src/berlin/simulacion/union.js'; import { formar, maniobra, inspeccion } from '../src/berlin/simulacion/gabinete.js'; import { retocar } from '../src/berlin/simulacion/prensa.js'; import { TITULARES } from '../src/berlin/simulacion/titulares.js';
import { recadoDe } from '../src/berlin/simulacion/recados.js'; import { MONUMENTOS, sitio } from '../src/berlin/simulacion/monumentos.js';
const mapa = JSON.parse(readFileSync(new URL('../public/datos/berlin.json', import.meta.url)));
const corre = (P, hasta) => { while (P.mes < hasta) J.avanzar(P); return P; };
const TODOS = [...SUCESOS, ...SUCESOS2, ...AZAR, ...RAMAS, ...TRAMAS, ...DESPUES, ...TRAS];
const numeros = (o, r = '') => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'number') assert.ok(Number.isFinite(v), `${r}${k} = ${v}`); else if (v && typeof v === 'object' && !['red', 'mapa', 'az', 'cambios'].includes(k)) numeros(v, `${r}${k}.`); } };

test('Berlín: el plano tiene dos lados, calles enlazadas y solares fuera del agua y de los parques', () => {
  const Z = J.plano(mapa), n = [0, 0]; for (const t of Z.tramos.values()) assert.ok(Z.nodos.has(t.a) && Z.nodos.has(t.b)); for (const p of Z.parcelas.values()) { assert.ok(Z.tramos.has(p.t)); n[p.l]++; } assert.ok(n[0] > 2500 && n[1] > 1500);
});
test('Berlín: se empieza desde cero, con una sola calle por lado, sin edificios, sin escombro y sin monumentos', () => {
  for (const lado of [0, 1]) { const P = J.crear(mapa, { lado, semilla: 3 }); assert.deepEqual([...P.red.tramos.keys()], J.INICIO); assert.deepEqual([...P.red.tramos.values()].map((t) => t.l), [0, 1]); for (const p of P.red.parcelas.values()) assert.ok(!p.k && p.d === 3 && !p.e && !p.obra && !p.m, 'solar limpio'); assert.deepEqual(P.mon, {}); for (const l of P.lados) { assert.ok(l.pob < 400); assert.deepEqual(Object.keys(EDIFICIOS).filter((k) => !EDIFICIOS[k].solo && EDIFICIOS[k].h && J.abierto(P, k, l)), ['barracon'], 'al principio solo hay barracones'); } }
});
test('Berlín: las calles se abren desde las que ya existen, en tu lado, y traen solares', () => {
  const P = J.crear(mapa, { lado: 0, semilla: 3 }), l = P.lados[0]; l.mat = 50; l.din = 50; const Z = J.plano(mapa), hay = J.porAbrir(P, l), lejos = [...Z.tramos.keys()].find((id) => Z.tramos.get(id).l === 0 && !hay.includes(id) && !P.red.tramos.has(id)), ajena = [...Z.tramos.keys()].find((id) => Z.tramos.get(id).l === 1 && !P.red.tramos.has(id));
  assert.match(J.abrirCalle(P, lejos, l), /Tiene que salir/); assert.match(J.abrirCalle(P, ajena, l), /otro lado/); const id = hay.find((q) => Z.deTramo.get(q).length > 3), n = P.red.parcelas.size; assert.equal(J.abrirCalle(P, id, l), ''); assert.equal(P.red.parcelas.size, n + Z.deTramo.get(id).length); assert.ok(l.mat < 50); assert.match(J.abrirCalle(P, id, l), /ya existe/); const Q = J.cargar(J.guardar(P), mapa); assert.equal(J.guardar(Q), J.guardar(P));
});
for (const lado of [0, 1]) test(`Berlín: quien solo sigue los recados levanta un barrio en dos años y no se arruina (lado ${lado})`, () => {
  const P = J.crear(mapa, { lado, semilla: 21 }), l = P.lados[lado]; let peor = 1e9, quieto = 0, maximo = 0, antes = '';
  while (P.mes < 30) { // hace lo que pide el recado; si no hay, casas y agua; y contesta siempre lo primero
    if (P.decision) J.elegir(P, 0); else J.avanzar(P); P.avisos.length = 0; const R = recadoDe(P, l), A = P.A[lado], pone = (k) => { if (!k || !J.abierto(P, k, l)) return; const s = [...P.red.parcelas.values()].find((p) => p.l === lado && !J.puede(P, k, p, l)); if (s) J.construir(P, k, s.id, l); };
    if (l.cola.length < 3) { if (l.s.agua < 0.95) pone('bomba'); else if (R?.pieza && R.va + l.cola.length < R.n) pone(R.pieza); else if (A.casa < l.pob + 200) pone(J.casaDe(P, l)); else if (l.com < (l.pob / 1000) * 0.6) pone('huerto'); }
    if (A.dano[3] - A.obras < 4) { const c = J.porAbrir(P, l).filter((id) => !J.faltaCalle(P, id, l) && J.plano(mapa).deTramo.get(id).length > 3)[0]; if (c) J.abrirCalle(P, c, l); }
    peor = Math.min(peor, l.din); const f = `${l.rec},${l.tope > 1.02 * maximo}`; if (l.tope > maximo * 1.02) { maximo = l.tope; quieto = P.mes; } antes = f; assert.ok(P.mes - quieto < 9, `lado ${lado}: nueve meses sin crecer (mes ${P.mes}, recado ${R?.t}, ${Math.round(l.pob)} vecinos)`);
  } void antes;
  assert.ok(l.pob > 3000, `vecinos: ${l.pob}`); assert.ok(P.A[lado].dano[0] > 20, 'edificios en pie'); assert.ok(P.red.tramos.size > 6); assert.ok(peor > (lado ? -4 : -1), `lo peor de caja: ${peor}`); assert.ok(l.ani > 25, `ánimo ${l.ani}`); assert.ok(l.rec > 8, `recados cumplidos: ${l.rec}`);
});
test('Berlín: los monumentos se recuperan uno a uno, con su coste, y se inauguran', () => {
  const P = J.crear(mapa, { lado: 0, semilla: 3 }), l = P.lados[0]; assert.match(J.recuperar(P, 'puerta', l), /otro lado/); assert.match(J.recuperar(P, 'zoo', l), /Hacen falta/); l.tope = l.pob = 5000; l.mat = 60; l.din = 60; assert.equal(J.recuperar(P, 'zoo', l), ''); assert.match(J.recuperar(P, 'victoria', l), /a medias/); let n = 0; while (P.mon.zoo !== 1 && n++ < 200) { if (P.decision) J.elegir(P, 0); else J.avanzar(P); } assert.equal(P.mon.zoo, 1);
  for (const [k, M] of Object.entries(MONUMENTOS)) { assert.ok(sitio(mapa, k)?.length >= 4, k); assert.ok(M.real && M.cartel && ['real', 'basado', 'inventado'].includes(M.sello), k); }
});
test('Berlín: una partida de la versión anterior no se abre a medias, avisa', () => { const t = JSON.parse(J.guardar(J.crear(mapa, { semilla: 1 }))); t.v = 2; assert.throws(() => J.cargar(JSON.stringify(t), mapa), /otra versión/); });
test('Berlín: con la misma semilla sale siempre lo mismo, y con otra, no', () => {
  const a = J.guardar(corre(J.crear(mapa, { semilla: 5, bots: true }), 120)), b = J.guardar(corre(J.crear(mapa, { semilla: 5, bots: true }), 120)), c = J.guardar(corre(J.crear(mapa, { semilla: 6, bots: true }), 120)); assert.equal(a, b); assert.notEqual(a, c);
});
for (const lado of [0, 1]) test(`Berlín: guardar y cargar a mitad da el mismo futuro (lado ${lado})`, () => { for (const m of [70, 560]) { const P = corre(J.crear(mapa, { lado, semilla: 8, bots: true }), m), Q = J.cargar(J.guardar(P), mapa); assert.equal(J.guardar(P), J.guardar(Q)); corre(P, m + 40); corre(Q, m + 40); assert.equal(J.guardar(P), J.guardar(Q)); } });
for (const lado of [0, 1]) test(`Berlín: de 1945 a 2005 sin números rotos y las mitades se juntan (lado ${lado})`, () => {
  for (const semilla of [11, 12]) { const P = corre(J.crear(mapa, { lado, semilla, bots: true }), J.cuando(1989, 11, 1)); numeros(P); assert.equal(P.unida, null); assert.ok(P.lados[1 - lado].jugadas > 20, 'la otra mitad responde'); assert.ok(P.A[1 - lado].dano[0] > 1200, 'la otra mitad construye'); corre(P, J.cuando(1990, 1)); assert.ok(P.unida && MUNDOS[P.unida.mundo]); corre(P, J.cuando(2005)); numeros(P); const t = JSON.stringify([P.prensa, P.noticias, P.avisos, P.familias]); assert.ok(!/undefined|NaN|\{\w+\}/.test(t), t.match(/.{60}(undefined|NaN|\{\w+\}).{30}/)?.[0]); }
});
test('Berlín: las reglas no dependen del dibujo ni de la interfaz', () => { for (const f of readdirSync(new URL('../src/berlin/simulacion/', import.meta.url))) { const s = readFileSync(new URL(`../src/berlin/simulacion/${f}`, import.meta.url), 'utf8'); assert.ok(!/from '[^']*(vista|interfaz|three)/.test(s), f); assert.ok(!/Math\.random|Date\.now/.test(s), f); } });
test('Berlín: los sucesos están completos, marcados y sin nombres repetidos', () => {
  const ids = new Set(); for (const s of TODOS) { assert.ok(!ids.has(s.id), s.id); ids.add(s.id); assert.ok(['real', 'basado', 'inventado'].includes(s.tipo), s.id); assert.ok(s.titulo && s.texto && (s.op?.length >= 2 || s.e), s.id); assert.ok(!/\p{Extended_Pictographic}/u.test(JSON.stringify(s)), s.id); }
  for (const s of TODOS) for (const o of s.op ?? []) { if (o.e?.eco) assert.ok(ids.has(o.e.eco[1]), `${s.id} → ${o.e.eco[1]}`); if (o.e?.obra) assert.ok(EDIFICIOS[o.e.obra[0]], s.id); }
  for (const k of Object.keys(TITULARES)) { const [id, i] = k.split(':'); assert.ok(id === 'golpe' || TODOS.find((s) => s.id === id)?.op[+i], k); }
});
test('Berlín: cada consecuencia usa claves que la partida entiende', () => {
  const ok = new Set(['din', 'mat', 'com', 'ani', 'pat', 'lib', 'miedo', 'conf', 'hilos', 'pob', 'prd', 'deuda', 'mentira', 'costura', 'mando', 'alq', 'ten', 'des', 'ref', 'bal', 'muro', 'bono', 'm', 'eco', 'rep', 'otro', 'obra', 'pufo', 'jefe', 'car', 'emp', 'prom', 'del']); const mira = (e, id) => { for (const k in e ?? {}) { assert.ok(ok.has(k), `${id}: ${k}`); if (k === 'otro') mira(e.otro, id); if (k === 'car') assert.equal(typeof e.car, 'number', id); } };
  for (const s of TODOS) { mira(s.e, s.id); for (const o of s.op ?? []) mira(o.e, s.id); } for (const c of CARTAS) { mira(c.bien, c.id); mira(c.mal, c.id); assert.ok(!c.riesgo || (c.mal && c.sale[1]), c.id); assert.ok(c.lado !== undefined || c.sale[0]); }
});
test('Berlín: construir pide solar, material y tu lado; los inversores solo entran con permiso', () => {
  const P = J.crear(mapa, { lado: 0, semilla: 2 }), l = P.lados[0], S = [...P.red.parcelas.values()], mio = S.find((p) => p.l === 0), ajeno = S.find((p) => p.l === 1), antes = l.mat;
  assert.match(J.construir(P, 'barracon', ajeno.id, l), /otro lado/); assert.match(J.construir(P, 'privada', mio.id, l), /inversor/); assert.match(J.construir(P, 'hospital', mio.id, l), /Todavía/); assert.equal(J.construir(P, 'barracon', mio.id, l), ''); assert.ok(mio.obra); assert.equal(l.mat, antes - 1); assert.match(J.construir(P, 'barracon', mio.id, l), /obra/); l.mat = 0; assert.match(J.construir(P, 'barracon', S.find((p) => p.l === 0 && !p.obra).id, l), /Faltan ladrillos/);
});
test('Berlín: derribar deja escombro que se convierte en ladrillo, y las cuadrillas llenan el barrio señalado', () => {
  const P = J.crear(mapa, { lado: 1, semilla: 4 }), l = P.lados[1], s = [...P.red.parcelas.values()].filter((p) => p.l === 1); l.mat = 40; l.tope = 900; Object.assign(s[0], { k: 'casita', d: 0, a: 1946 }); assert.equal(J.derribar(P, s[0].id, l), ''); assert.ok(s[0].e > 0); l.foco = s[1].b; const corre1 = () => { if (P.decision) J.elegir(P, 0); else J.avanzar(P); }; for (let i = 0; i < 40; i++) corre1(); assert.equal(s[0].e, 0); assert.ok(s.filter((p) => p.k || p.obra).length > 3, 'el barrio se llena solo');
});
test('Berlín: una decisión para el tiempo hasta que se elige y deja huella en el periódico', () => {
  const portada = (i) => { const P = J.crear(mapa, { lado: 0, semilla: 9 }); let n = 0; while (!P.prensa.ed.length && n++ < 60) { if (P.decision) J.elegir(P, i); else J.avanzar(P); } return P.prensa.ed[0].portada.t; }; const P = J.crear(mapa, { lado: 0, semilla: 9 }); while (!P.decision) J.avanzar(P); const m = P.mes; J.avanzar(P); assert.equal(P.mes, m); assert.notEqual(portada(0), portada(2));
});
test('Berlín: el despacho se puede manejar, tiene consecuencias y sus nombres salen en los textos', () => { const P = J.crear(mapa, { lado: 1, semilla: 9 }), l = P.lados[1]; l.hilos = 12; const g = l.gab.obras; assert.ok(maniobra(P, 'obras', 'mirar', l)); assert.equal(g.visto, 1); assert.match(maniobra(P, 'obras', 'cesar', l), /asciende/); assert.notEqual(l.gab.obras.n, g.n); assert.ok(P.ecos.some((e) => e.id === 'vuelve-ex')); l.pufo = 30; assert.ok(inspeccion(P, l)); assert.ok(l.pufo < 15); void formar; });
test('Berlín: retocar la portada la cambia y cuesta credibilidad', () => { const P = corre(J.crear(mapa, { lado: 1, semilla: 9, bots: true }), 40), l = P.lados[1]; l.hilos = 5; P.prensa.ed.at(-1).portada.grave = false; const m = l.mentira; assert.ok(retocar(P)); assert.ok(l.mentira > m); assert.equal(retocar(P), ''); });
test('Berlín: tras la unión se cosen calles y se decide qué hacer con las fábricas', () => { const P = corre(J.crear(mapa, { lado: 0, semilla: 13, bots: true }), J.cuando(1990, 2)), u = P.unida; P.bots = false; u.din = 200; const i = u.cortes.findIndex((c) => !c.ok && !c.q); assert.ok(u.cortes.length > 6); if (i >= 0) assert.equal(coser(P, i), ''); const f = [...P.red.parcelas.values()].find((p) => p.k === 'veb' && !p.obra); assert.equal(fabrica(P, f.id, 'bailar'), ''); assert.equal(f.k, 'club'); });
test('Berlín: ninguna carta ni suceso con víctimas mejora el ánimo de quien reprime', () => { const s = (id) => TODOS.find((q) => q.id === id); assert.ok(s('muro-e').op[0].e.ani < 0); assert.ok(s('junio').op[1].e.ani < 0); assert.ok(s('vecina').op[1].e.ani < 0); assert.ok(s('praga').op[1].e.ani < 0); });

const hastaMes = (lado, semilla, hasta) => corre(J.crear(mapa, { lado, semilla, bots: true }), hasta);
test('Berlín: contar la verdad, mentir o callar acaba en ciudades distintas', () => {
  const R = [0, 1, 2].map((contar) => { const P = J.crear(mapa, { lado: 1, semilla: 11, bots: true }); while (P.mes < 180) { const V = P.lados[1].vec; V.contar = contar; J.avanzar(P); } const V = P.lados[1].vec; return { fe: V.fe, ido: Object.values(V.ido).reduce((a, b) => a + b, 0), pob: Math.round(P.lados[1].pob) }; });
  assert.ok(R[1].fe > R[2].fe + 15, `mentir gasta la confianza: ${JSON.stringify(R)}`); assert.equal(new Set(R.map((r) => Math.round(r.ido / 250))).size, 3, JSON.stringify(R)); assert.ok(R.every((r) => r.ido > 100), JSON.stringify(R));
});
test('Berlín: antes del Muro se cruza y después casi nadie', () => {
  for (const lado of [0, 1]) { const P = J.crear(mapa, { lado, semilla: 3, bots: true }); let antes = 0, luego = 0, n = 0, k = 0; while (P.mes < J.cuando(1975)) { J.avanzar(P); const v = P.lados[1].vec.van / P.lados[1].pob; if (P.muro === 1) { if (P.mes < P.m.muro + 2) continue; luego += v; k++; } else if (P.mes > 100) { antes += v; n++; } } assert.ok(k > 100 && n > 50); assert.ok(luego / k < (antes / n) * 0.01, `lado ${lado}: ${antes / n} al mes antes, ${luego / k} después`); }
});
test('Berlín: las cartas del otro lado llegan bien escritas y se repiten poco', () => {
  for (const lado of [0, 1]) { const S = hastaMes(lado, 5, J.cuando(1975)).lados[lado].vec.sobres; assert.ok(S.length > 25, `${S.length}`); for (const c of S) assert.doesNotMatch(E.limpia(c), /undefined|NaN|[[\]{}]/, c.t); const T = S.map((c) => E.limpia(c)); assert.ok(new Set(T).size > T.length * 0.75, `${new Set(T).size} de ${T.length}`); }
});
