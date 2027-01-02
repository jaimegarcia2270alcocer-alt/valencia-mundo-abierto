// El guardado: ¿se puede perder una partida? Aquí, con los tres sitios de mentira. En el navegador de verdad: npm run guardado.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CADA, CADA_CUENTA, frase, Guardado, hace, incluye, RATO } from '../src/guardado/guardado.js';
import { abrirCuenta, aprieta, Cajon, suelta } from '../src/guardado/sitios.js';

const pausa = (ms = 0) => new Promise((s) => setTimeout(s, ms));
/** Espera de verdad a que pase algo: con el ordenador cargado, unos milisegundos fijos no bastan. */
const hasta = async (f) => { for (let i = 0; i < 400 && !f(); i++) await pausa(5); };
/** Base de datos de mentira. `cae` hace que falle, como cuando el navegador no deja. */
class BaseFalsa {
  constructor() { this.F = new Map(); this.T = new Map(); this.cae = false; }
  async hay() { if (this.cae) throw new Error('sin base'); }
  async fichas(c) { await this.hay(); return structuredClone([...this.F.values()].filter((f) => f.ciudad === c)); }
  async ficha(k) { await this.hay(); return structuredClone(this.F.get(k)); } async texto(k) { await this.hay(); return this.T.get(k); }
  async pon(l) { await this.hay(); for (const [f, t] of l) { this.F.set(f.k, structuredClone(f)); if (t !== undefined) this.T.set(f.k, t); } }
  async borra(ks) { await this.hay(); for (const k of ks) { this.F.delete(k); this.T.delete(k); } }
}
const cajonFalso = () => { const m = new Map(), d = { cae: false, getItem: (k) => { if (d.cae) throw new Error('no'); return m.get(k) ?? null; }, setItem: (k, v) => { if (d.cae) throw new Error('lleno'); m.set(k, String(v)); }, m }; return d; };
/** La cuenta de Claude de mentira, con las reglas de la de verdad: rutas, tamaño de cada documento y aviso a quien escucha. */
function claudeFalso({ yo = 'u-1', deja = true } = {}) {
  const D = new Map(), oyen = new Set(), E = (code) => Object.assign(new Error(code), { code }); let n = 0;
  const foto = (r) => ({ id: r.split('/').at(-1), exists: D.has(r), data: () => (D.has(r) ? Object.freeze(structuredClone(D.get(r))) : undefined), metadata: { fromCache: false } }), avisa = () => { for (const f of oyen) f(); };
  const doc = (r) => { assert.equal(r.split('/').length % 2, 0, `no es un documento: ${r}`); assert.match(r, /^[\w\-.~:@+/]+$/); return { id: r.split('/').at(-1), path: r,
    async get() { await pausa(); return foto(r); }, async set(v) { await pausa(); if (!deja || !r.startsWith(`data/users/${yo}/`)) throw E('invalid_argument'); if (S.cae) throw E('unavailable'); const t = JSON.stringify(v); if (t.length > 262144 || Array.isArray(v)) throw E('invalid_argument'); D.set(r, JSON.parse(t)); n++; avisa(); }, async delete() { await pausa(); D.delete(r); avisa(); }, collection: (c) => col(`${r}/${c}`) }; };
  const col = (r, filtro = () => true) => { assert.equal(r.split('/').length % 2, 1, `no es una lista: ${r}`); return { doc: (i) => doc(`${r}/${i}`), where: (k, op, v) => { assert.equal(op, '=='); return col(r, (d) => d[k] === v); },
    onSnapshot(f) { const da = () => f({ docs: [...D.keys()].filter((k) => k.startsWith(`${r}/`) && k.split('/').length === r.split('/').length + 1 && filtro(D.get(k))).map(foto), metadata: { fromCache: false } }); f({ docs: [], metadata: { fromCache: true } }); setTimeout(da, 1); oyen.add(da); return () => oyen.delete(da); } }; };
  const S = { D, cae: false, get escritos() { return n; }, use: async (q) => (q === 'db' ? { doc, collection: (r) => col(r) } : q === 'user' ? { id: async () => yo } : null) }; return S;
}
/** Un aparato: su disco, su reloj y una ciudad que solo tiene semanas y vecinos. */
function aparato({ claude = null, reloj = { t: 1e12 }, disco = { base: new BaseFalsa(), cajon: cajonFalso() } } = {}) {
  const juego = { P: null, pasa: [], disco, reloj }, abre = (t) => { const P = JSON.parse(t); if (!P.s && P.s !== 0) return false; juego.P = P; return true; }; juego.abre = abre;
  juego.pagina = async (entregada) => { // abrir la página: todo lo de la memoria se ha perdido
    juego.P = null; const G = juego.G = new Guardado({ ciudad: 'valencia', clave: 'k', cajon: new Cajon('k', () => disco.cajon), base: disco.base, ahora: () => reloj.t, cuenta: () => abrirCuenta('valencia', claude), saca: () => (juego.P ? { texto: JSON.stringify(juego.P), r: { s: juego.P.s, pob: juego.P.pob } } : null), resume: (t) => { const P = JSON.parse(t); return { s: P.s, pob: P.pob }; }, al: (q, d) => juego.pasa.push([q, d]) });
    await G.abre(entregada); await G.primera(abre); return G; };
  juego.juega = (n) => { juego.P.s += n; juego.P.pob += n * 10; juego.G.toca(); }; juego.nueva = () => juego.G.nueva(() => { juego.P = { s: 0, pob: 0, casa: 'x'.repeat(50) }; });
  juego.seguir = () => juego.G.continua(abre); juego.espera = async (ms) => { for (let i = 0; i < ms; i += 2500) { reloj.t += 2500; juego.G.pulso(); await pausa(); } await pausa(3); await hasta(() => !juego.G.subiendo); }; return juego;
}

test('se guarda sola cada pocos segundos, también en pausa, y al volver está todo', async () => {
  const A = aparato(); await A.pagina(); assert.equal(A.G.puesta, null); A.nueva(); A.juega(5); await A.espera(CADA + 2500); // sin cerrar ni nada: le matan la aplicación aquí
  await A.pagina(); assert.equal(A.P.s, 5); await A.seguir(); A.P.casa = 'construido en pausa'; A.G.toca(); await A.espera(CADA + 2500); await A.pagina(); assert.equal(A.P.casa, 'construido en pausa');
  await A.seguir(); A.juega(1); A.G.guarda('salir'); await A.pagina(); assert.equal(A.P.s, 6, 'al cerrar se guarda lo de los últimos segundos');
});
test('si no cambia nada no se escribe nada', async () => { const A = aparato(); await A.pagina(); A.nueva(); A.juega(2); await A.espera(15000); const F = A.disco.base.pon; let n = 0; A.disco.base.pon = function (l) { n++; return F.call(this, l); }; A.G.toca(); await A.espera(30000); assert.equal(n, 0); });
test('la partida de antes de este cambio, que no llevaba ficha, sigue ahí y no se repite', async () => {
  const A = aparato(); A.disco.cajon.m.set('k', JSON.stringify({ s: 480, pob: 9000 })); await A.pagina(); assert.equal(A.P.s, 480); await A.pagina(); await A.pagina(); assert.equal(A.G.todas().length, 1); assert.equal(A.G.todas()[0].r.pob, 9000);
  const B = aparato(); B.disco.cajon.m.set('k', JSON.stringify({ s: 480, pob: 1 })); await B.pagina(JSON.stringify({ s: 481, pob: 1 })); assert.equal(B.P.s, 481); assert.equal(B.G.todas().length, 1, 'la que entrega la página y la del cajón son la misma');
});
test('empezar otra ciudad no borra la que había', async () => {
  const A = aparato(); await A.pagina(); A.nueva(); A.juega(300); await A.espera(12500); A.nueva(); A.juega(1); await A.espera(12500); await A.pagina(); assert.equal(A.P.s, 1); assert.deepEqual(A.G.todas().map((f) => f.r.s), [1, 300]);
  await A.seguir(); assert.ok(await A.G.cambia(A.G.todas()[1], A.abre)); assert.equal(A.P.s, 300); A.juega(1); await A.espera(12500); await A.pagina(); assert.equal(A.P.s, 301); assert.deepEqual(A.G.todas().map((f) => f.r.s), [301, 1]);
});
test('si la última copia está rota se abre la anterior, y la rota no se borra', async () => {
  const A = aparato(); await A.pagina(); A.nueva(); A.juega(7); await A.espera(12500); A.nueva(); A.juega(50); A.G.guarda('mano'); await pausa(); A.juega(9); await A.espera(12500); const k = A.G.yo.k;
  A.disco.cajon.m.clear(); A.disco.base.T.set(k, '{"mal'); await A.pagina(); assert.equal(A.P.s, 50, 'la de «Guardar ahora»'); assert.equal(A.G.rotas, 1); assert.equal(A.disco.base.T.get(k), '{"mal');
  await A.seguir(); A.juega(1); await A.espera(12500); assert.equal(A.disco.base.T.get(`${k}~antes`), '{"mal', 'aparte, por si se puede arreglar'); await A.pagina(); assert.equal(A.P.s, 51);
});
test('un texto que ya no se entiende se aparta y se avisa una vez', async () => {
  const A = aparato(); A.disco.cajon.m.set('k', 'esto no es nada'); await A.pagina(); assert.equal(A.P, null); assert.equal(A.G.viejas, 1); assert.equal(A.G.todas().length, 0); await A.pagina(); assert.equal(A.G.viejas, undefined); assert.ok([...A.disco.base.T.values()].includes('esto no es nada')); A.nueva(); A.juega(1); await A.espera(12500); await A.pagina(); assert.equal(A.P.s, 1); assert.ok([...A.disco.base.T.values()].includes('esto no es nada'));
});
test('se puede volver a lo de hace un rato y a lo guardado a mano, y lo de ahora no se pierde', async () => {
  const A = aparato(); await A.pagina(); A.nueva(); A.juega(10); A.G.guarda('mano'); await pausa(); for (let i = 0; i < 26; i++) { A.juega(1); await A.espera(60000); } const id = A.G.yo.id, c = A.G.copias(id); assert.deepEqual(c.map((f) => f.tipo), ['rato', 'mano']);
  const atras = A.reloj.t - c[0].t; assert.ok(atras >= RATO - 60000 && atras <= 2 * RATO + 60000, `${atras / 60000} min`); await A.G.cambia(c[1], A.abre); assert.equal(A.P.s, 10); A.juega(1); await A.espera(12500);
  const antes = A.G.copias(id).find((f) => f.tipo === 'antes'); assert.equal(antes.r.s, 36); await A.pagina(); assert.equal(A.P.s, 11); await A.seguir(); await A.G.cambia(A.G.copias(id).find((f) => f.tipo === 'antes'), A.abre); assert.equal(A.P.s, 36); await A.espera(12500); await A.pagina(); assert.equal(A.P.s, 36); assert.equal(A.G.todas().length, 1);
});
test('dos ventanas: la olvidada detrás no pisa a la buena, y puede recuperar el turno', async () => {
  const A = aparato(); await A.pagina(); A.nueva(); A.juega(20); await A.espera(12500); const B = aparato({ reloj: A.reloj, disco: A.disco }); await B.pagina(); await B.seguir(); B.juega(30); await B.espera(12500); assert.equal(B.P.s, 50);
  A.juega(1); await A.espera(12500); A.G.guarda('salir'); assert.ok(A.G.otra); assert.deepEqual(A.pasa.filter(([q]) => q === 'otra').length, 1); const C = aparato({ reloj: A.reloj, disco: A.disco }); await C.pagina(); assert.equal(C.P.s, 50);
  await A.G.recupera(A.abre); assert.equal(A.P.s, 50, 'sigue con lo de la otra ventana'); A.juega(1); await A.espera(12500); assert.ok(!A.G.otra); B.juega(1); await B.espera(12500); assert.ok(B.G.otra); await C.pagina(); assert.equal(C.P.s, 51);
});
test('en la portada de una ventana vieja, «Continuar» abre lo último que se jugó en la otra', async () => { const A = aparato(); await A.pagina(); A.nueva(); A.juega(5); await A.G.deja(); const B = aparato({ reloj: A.reloj, disco: A.disco }); A.reloj.t += 1000; await B.pagina(); await B.seguir(); B.juega(5); await B.espera(12500); await B.G.deja(); await A.seguir(); assert.equal(A.P.s, 10); });
test('sin base de datos se usa el cajón; sin nada, se avisa y se sigue intentando', async () => {
  const A = aparato(); A.disco.base.cae = true; await A.pagina(); A.nueva(); A.juega(4); await A.espera(12500); assert.ok(A.G.hecho.aparato); await A.pagina(); assert.equal(A.P.s, 4); await A.seguir();
  A.disco.cajon.cae = true; A.juega(1); await A.espera(12500); assert.ok(A.G.mal); assert.match(frase(A.G), /no se está guardando/); assert.equal(A.pasa.filter(([q]) => q === 'mal').length, 1); A.disco.cajon.cae = false; A.disco.base.cae = false; await A.espera(12500); assert.ok(!A.G.mal); await A.pagina(); assert.equal(A.P.s, 5);
});
test('con muchas ciudades guardadas se va la menos jugada, nunca la grande ni la de ahora', async () => { const A = aparato(); await A.pagina(); A.nueva(); A.juega(5000); await A.espera(12500); for (let i = 0; i < 14; i++) { A.nueva(); A.juega(1 + i); await A.espera(12500); } await A.pagina(); const l = A.G.todas(); assert.ok(l.length <= 11, l.length); assert.ok(l.some((f) => f.r.s === 5000)); assert.equal(A.P.s, 14); });

// ---- la cuenta ----
test('la cuenta: comprime, parte en trozos y vuelve igual', async () => { const t = JSON.stringify(Array.from({ length: 60000 }, (_, i) => [i, Math.sin(i), 'ñandú €'])); assert.ok(t.length > 1e6); assert.equal(await suelta(await aprieta(t)), t); const c = claudeFalso(), C = await abrirCuenta('valencia', c), h = await C.sube({ id: 'a', ciudad: 'valencia', t: 1, v: { x: 1 }, ap: 'x', largo: t.length }, t); assert.ok(h.partes > 1); assert.equal((await C.baja(h)).texto, t); });
test('del móvil al portátil y vuelta, sin perder nada', async () => {
  const c = claudeFalso(), reloj = { t: 1e12 }, M = aparato({ claude: c, reloj }), O = aparato({ claude: c, reloj }); await M.pagina(); await M.G.conecta(); await pausa(5); M.nueva(); M.juega(40); await M.espera(15000); assert.ok(M.G.hecho.cuenta);
  await O.pagina(); assert.equal(O.P, null); await O.G.conecta(); await pausa(5); const m = O.pasa.find(([q]) => q === 'mejor')[1]; assert.equal(m.r.s, 40); await O.G.muestra(m, O.abre); assert.equal(O.P.s, 40); await O.seguir(); O.juega(2); await O.espera(70000); await O.G.deja(); assert.deepEqual(O.G.copias(O.G.puesta.ficha.id), []);
  await M.pagina(); assert.equal(M.P.s, 40); await M.G.conecta(); await pausa(5); const m2 = M.pasa.findLast(([q]) => q === 'mejor')[1]; await M.G.muestra(m2, M.abre); await M.seguir(); assert.equal(M.P.s, 42); M.juega(1); await M.espera(70000); assert.equal((await O.G.cuenta.baja(O.G.nube[0])).texto, JSON.stringify(M.P)); assert.equal(M.G.todas().length, 1);
});
test('el móvil se quedó abierto y en el portátil se siguió: pregunta, y elija lo que elija no se pierde nada', async () => {
  for (const abre of [true, false]) {
    const c = claudeFalso(), reloj = { t: 1e12 }, M = aparato({ claude: c, reloj }), O = aparato({ claude: c, reloj }); await M.pagina(); await M.G.conecta(); await pausa(5); M.nueva(); M.juega(40); await M.espera(15000); await O.pagina(); await O.G.conecta(); await pausa(5); await O.G.muestra(O.G.todas()[0], O.abre); await O.seguir(); O.juega(10); await O.espera(70000);
    const [, h] = M.pasa.find(([q]) => q === 'choque'); assert.equal(h.r.s, 50); M.juega(3); await M.espera(60000); assert.equal((await M.G.cuenta.baja(M.G.nube[0])).ficha.r.s, 50, 'mientras no se decide, la de la cuenta no se toca');
    if (abre) { await M.G.cambia({ ...h, sitio: 'cuenta' }, M.abre); assert.equal(M.P.s, 50); assert.equal(M.G.copias(M.G.yo.id).find((f) => f.tipo === 'antes').r.s, 43); } else { await M.G.meQuedo(); await pausa(5); assert.equal(M.P.s, 43); assert.equal(M.G.copias(M.G.yo.id).find((f) => f.tipo === 'antes').r.s, 50); }
    M.juega(1); await M.espera(70000); assert.equal(M.G.nube[0].r.s, M.P.s); assert.ok(incluye(M.G.yo, h)); assert.equal(M.G.choque, null);
  }
});
test('el móvil jugó sin cobertura: al volver gana lo más nuevo y lo otro queda de copia', async () => {
  const c = claudeFalso(), reloj = { t: 1e12 }, M = aparato({ claude: c, reloj }), O = aparato({ claude: c, reloj }); await M.pagina(); await M.G.conecta(); await pausa(5); M.nueva(); M.juega(40); await M.espera(15000); await M.G.deja(); await O.pagina(); await O.G.conecta(); await pausa(5); await O.G.muestra(O.G.todas()[0], O.abre); await O.seguir(); O.juega(5); await O.espera(70000); await O.G.deja(); await O.espera(50000);
  await M.pagina(); await M.seguir(); M.juega(100); await M.espera(20000); await M.G.deja(); await M.pagina(); assert.equal(M.P.s, 140); M.pasa.length = 0; await M.G.conecta(); await pausa(5); assert.ok(!M.pasa.some(([q]) => q === 'mejor')); await M.seguir(); M.juega(1); await M.espera(70000); assert.ok(!M.pasa.some(([q]) => q === 'choque'), 'no molesta'); assert.equal(M.G.nube[0].r.s, 141); assert.equal(M.G.copias(M.G.yo.id).find((f) => f.tipo === 'antes').r.s, 45);
});
test('si la subida se corta a la mitad, la copia anterior de la cuenta sigue valiendo', async () => { const c = claudeFalso(), A = aparato({ claude: c }); await A.pagina(); await A.G.conecta(); await pausa(5); A.nueva(); A.juega(10); await A.espera(15000); await hasta(() => A.G.nube[0]); A.juega(5); c.cae = true; await A.espera(CADA_CUENTA + 15000); assert.ok(A.G.cuenta); const C = await abrirCuenta('valencia', c); assert.equal(JSON.parse((await C.baja(A.G.nube[0])).texto).s, 10); c.cae = false; await A.espera(60000); assert.equal(JSON.parse((await C.baja(A.G.nube[0])).texto).s, 15); });
test('quien no puede escribir en la cuenta juega igual, y se le dice la verdad', async () => { for (const claude of [claudeFalso({ deja: false }), { use: async () => null }, null]) { const A = aparato({ claude }); await A.pagina(); await A.G.conecta(); await pausa(5); A.nueva(); A.juega(3); await A.espera(20000); assert.equal(A.G.cuenta, null); assert.match(frase(A.G), /en este navegador/); assert.doesNotMatch(frase(A.G), /tu cuenta/); await A.pagina(); assert.equal(A.P.s, 3); } });
test('la cuenta no se llena: se escribe solo si hay algo nuevo, cada un rato y con pocas ciudades', async () => {
  const c = claudeFalso(), A = aparato({ claude: c }); await A.pagina(); await A.G.conecta(); await pausa(5); A.nueva(); A.juega(500); await A.espera(15000); await hasta(() => A.G.nube[0]); const n = c.escritos; await A.espera(300000); assert.equal(c.escritos, n); for (let i = 0; i < 10; i++) { A.juega(1); await A.espera(30000); } assert.ok(c.escritos - n <= 2 * 7, c.escritos - n); for (let i = 0; i < 8; i++) { A.nueva(); A.juega(1 + i); await A.espera(60000); } const C = [...c.D.keys()]; assert.ok(C.filter((k) => k.split('/').length === 4).length <= 4); assert.ok(C.some((k) => c.D.get(k).r?.s === 510)); assert.ok(C.length <= 4 * 3, C.length);
});
test('los tiempos se dicen en cristiano', () => { assert.equal(hace(2000), 'ahora mismo'); assert.equal(hace(20000), 'hace 20 segundos'); assert.equal(hace(61000), 'hace 1 minuto'); assert.equal(hace(3 * 3600e3), 'hace 3 horas'); assert.equal(hace(2 * 86400e3), 'hace 2 días'); });
