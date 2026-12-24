// Bilbao: concejo, normas por barrio, sociedades obreras, correo con promesas y fotos de archivo. node --test pruebas/bilbao-gobierno.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { jugar } from './bilbao-robot.mjs';
import * as J from '../src/bilbao/simulacion/partida.js';
import { efecto } from '../src/bilbao/simulacion/economia.js';
import * as C from '../src/bilbao/simulacion/concejo.js';
import * as N from '../src/bilbao/simulacion/ordenanzas.js';
import * as T from '../src/bilbao/simulacion/trabajo.js';
import * as K from '../src/bilbao/simulacion/correo.js';
import { pieza } from '../src/bilbao/simulacion/catalogo.js';
import { PROYECTOS, recorteDeObra } from '../src/bilbao/simulacion/recortes.js';
const R = jugar(31, 'listo', J.cuando(1905)), copia = () => J.cargar(J.guardar(R.P), R.P.L), limpio = (t) => !/undefined|NaN|=>|\[object/.test(t);
test('Bilbao: el concejo se nombra, cobra, ayuda y se cesa', () => {
  const P = copia(); P.concejo = {}; P.fuera = []; if (!C.abiertoC(P)) { const v = Object.entries(P.casas).find(([, c]) => c.k === 'casa' && !(c.q > 0)); assert.ok(C.nombrar(P, 'hacienda:1:0'), 'sin casas consistoriales no hay concejo'); v[1].k = 'ayuntamiento'; v[1].m = 1; } const c = C.cargos(P)[0], id = C.opciones(P, c)[0], g = C.gente(P, id); assert.ok(limpio(JSON.stringify(g)) && g.nombre); const antes = efecto(P, C.CARGOS[c].k); assert.equal(C.nombrar(P, id), ''); assert.ok(C.nominas(P) > 0); assert.ok(Math.abs(efecto(P, C.CARGOS[c].k) - antes) > 0);
  assert.ok(C.nombrar(P, id), 'dos veces el mismo'); let n = 1; for (const k of C.cargos(P).slice(1)) if (!C.nombrar(P, C.opciones(P, k)[0])) n++; assert.ok(n <= C.topeC(P)); C.cesar(P, c); assert.ok(!P.concejo[c] && !C.opciones(P, c).includes(id), 'el cesado vuelve por la ventana');
  assert.deepEqual(C.gente(P, id), g, 'el mismo candidato cambia de cara');
});
test('Bilbao: dos normas por barrio, con efecto pequeño, coste y marcha atrás', () => {
  const P = copia(); P.normas = {}; const b = P.barrios.find((q) => N.cuantos(P, q).n > 0), l = N.posibles(P, b); assert.ok(l.length > 3); assert.equal(N.norma(P, b, l[0]), ''); assert.equal(N.norma(P, b, l[1]), ''); assert.ok(N.norma(P, b, l[2]), 'caben tres');
  for (const k of Object.keys(N.NORMAS)) { P.normas[b] = [k]; for (const q of Object.keys(N.NORMAS[k].ef)) assert.ok(Math.abs(N.bonoNormas(P, q)) < 12, `${k} pesa demasiado`); assert.ok(N.costeNormas(P) >= 0); } P.normas[b] = []; assert.equal(N.costeNormas(P), 0); assert.ok(N.norma(P, 'marte', l[0]));
});
test('Bilbao: las sociedades se enfadan con jornal bajo, y pactar sirve', () => {
  assert.ok(T.vivas(R.P).length > 1); const corre = (j) => { const P = copia(); P.decision = null; P.tasas.jornal = j; for (let i = 0; i < 10; i++) { T.mesTrabajo(P); P.decision = null; } return T.vivas(P).reduce((t, k) => t + P.soc[k].humor, 0); }; assert.ok(corre(6) > corre(1.25) + 10);
  const P = copia(), k = T.vivas(P)[0]; P.din = 1e6; P.soc[k].pacto = 0; P.soc[k].humor = 50; const d = P.din; assert.equal(T.tratar(P, k, 'pacto'), ''); assert.ok(P.din < d && P.soc[k].pacto > P.dia); assert.ok(T.tratar(P, k, 'pacto'));
  for (const q of T.vivas(P)) { P.decision = { id: 'paro', k: q }; const s = J.suceso(P); assert.ok(limpio(s.titulo + s.texto + s.porque + s.de) && s.op.some((o) => !o.no && !o.cuesta), 'paro sin salida gratis'); }
  const v = T.cesta(P).reduce((t, [, x]) => t + x, 0); assert.ok(v > 0 && Number.isFinite(T.nivelVida(P)));
});
test('Bilbao: el correo se contesta, y las promesas se cumplen o pasan factura', () => {
  const ids = K.CARTAS.map((c) => c.id); assert.equal(new Set(ids).size, ids.length); for (const c of K.CARTAS) { assert.ok(c.x.length < 230, c.id); for (const q of [c.si, c.no]) { assert.ok(q[0] && q[2], c.id); if (q[1].pro) assert.ok(q[1].pro[2] >= 6); } }
  const pon = () => { const P = copia(); P.decision = null; P.promesas = [{ k: 'fuente', n: 1, ini: Object.values(P.casas).filter((c) => c.k === 'fuente' && !(c.q > 0)).length, hasta: P.dia + 300, dia: P.dia }]; return P; }, P = pon(); assert.equal(K.promesas(P)[0].va, 0); const a = P.m.rotas ?? 0; P.dia += 330; const an = P.animo; K.mesCorreo(P); assert.equal(P.m.rotas, a + 1); assert.ok(P.animo < an);
  const Q = pon(), c = Q.m.cumplidas ?? 0; Q.promesas[0].ini -= 1; K.mesCorreo(Q); assert.equal(Q.m.cumplidas, c + 1); assert.equal(K.promesas(Q).length, 0);
});
test('Bilbao: una partida de antes del concejo se abre y sigue dos años', () => {
  const q = JSON.parse(J.guardar(R.P)); for (const k of ['concejo', 'fuera', 'normas', 'soc', 'correo', 'promesas', 'vistasK']) delete q[k]; const P = J.cargar(JSON.stringify(q), R.P.L); for (let i = 0; i < 720; i++) { J.pasarDia(P); if (P.decision) { const s = J.suceso(P); J.elegir(P, s.op.findIndex((o) => !o.no)); } } for (const k of ['din', 'animo', 'salud', 'tension']) assert.ok(Number.isFinite(P[k]), k);
});
test('Bilbao: cada obra grande tiene su recorte y cada foto, su pie, su autor y su apunte en docs', () => {
  for (const k of Object.keys(PROYECTOS)) { const r = recorteDeObra(R.P, k); assert.ok(limpio(JSON.stringify(r)) && r.t && r.c && r.v, k); assert.doesNotThrow(() => pieza(k)); }
  const A = new URL('../src/bilbao/interfaz/', import.meta.url), t = readFileSync(new URL('archivo.js', A), 'utf8'), doc = readFileSync(new URL('../docs/BILBAO.md', import.meta.url), 'utf8'); for (const f of [...readdirSync(new URL('fotos/archivo/', A)), ...readdirSync(new URL('fotos/', A)).filter((x) => x.endsWith('.webp'))]) { const k = f.slice(0, -5); assert.ok(t.includes(` ${k}: `), `${k} sin pie`); assert.ok(doc.includes(`\`${k}\``), `${k} sin apuntar en docs`); } assert.ok(existsSync(A));
});
test('cada personaje inventado tiene su propia foto de época, apuntada en docs, y ninguna cara se repite', async () => {
  const { EMPRESARIOS } = await import('../src/bilbao/simulacion/empresarios.js'), { SOCIEDADES } = await import('../src/bilbao/simulacion/trabajo.js'), { gente, CARGOS } = await import('../src/bilbao/simulacion/concejo.js'), { createHash } = await import('node:crypto');
  const A = new URL('../src/bilbao/interfaz/fotos/gente/', import.meta.url), doc = readFileSync(new URL('../docs/BILBAO.md', import.meta.url), 'utf8'), F = readdirSync(A).map((f) => f.slice(0, -5)), usa = new Set(['alcalde', 'martinn', 'martin', 'nieton', 'nieto', 'archivero']), de = {};
  const pon = (k, n) => { usa.add(k); assert.ok(!de[k] || de[k] === n, `${k}: ${de[k]} y ${n}`); de[k] = n; }; for (const e of Object.values(EMPRESARIOS)) for (const [, n, , k] of e.gente) pon(k, n); for (const s of Object.values(SOCIEDADES)) pon(s.busto, s.quien);
  for (let semilla = 1; semilla < 60; semilla++) for (const c of Object.keys(CARGOS)) for (let t = 0; t < 13; t++) for (const n of [0, 1, 2]) { const g = gente({ semilla }, `${c}:${t}:${n}`); pon(g.busto, g.nombre); }
  for (const k of usa) { assert.ok(F.includes(k), `${k} sin foto`); assert.match(doc, new RegExp(`\\| \`${k}\` \\| [^|]+ \\| \\[[^\\]]+\\]\\(https://commons`), `${k} sin apuntar`); } assert.equal(F.length, usa.size); assert.equal(new Set(F.map((k) => createHash('md5').update(readFileSync(new URL(`${k}.webp`, A))).digest('hex'))).size, F.length);
});
test('la cara, la edad y el oficio de cada concejal cuadran, y cada cual va en su género', async () => {
  const { gente, CARGOS, OFICIOS, RASGOS } = await import('../src/bilbao/simulacion/concejo.js'), cap = OFICIOS[2];
  for (let semilla = 1; semilla < 200; semilla++) for (const c of Object.keys(CARGOS)) for (let t = 0; t < 13; t++) for (const n of [0, 1, 2]) { const g = gente({ semilla }, `${c}:${t}:${n}`), o = OFICIOS.find((q) => q[g.ella ? 1 : 0] === g.quien); assert.ok(o, `${g.nombre}: ${g.quien}`); assert.ok(g.edad >= o[2], `${g.nombre}, ${g.quien}, ${g.edad} años`); if (g.quien === cap[0]) assert.ok(g.edad >= 50 && !g.ella); const r = RASGOS[g.rasgo]; assert.equal(g.mania, g.ella && r.na ? r.na : r.n); }
});
