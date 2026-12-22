// Pruebas de la simulación. Se lanzan con «npm test».
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { caben } from '../src/simulacion/economia.js';
import { FIESTAS, LEYES, MINISTERIOS, PROYECTOS, repartirEscanos, ESCANOS } from '../src/simulacion/politica.js';
import { LOGROS } from '../src/simulacion/avance.js';
import { AZAR, FECHAS } from '../src/simulacion/sucesos.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const pasar = (P, semanas) => { for (let i = 0; i < semanas && !P.fin; i++) { if (P.suceso) P.responder(0); P.avanzar(); } return P; };

const lista = (P) => [...P.red.parcelas.values()], tipo = (P, p) => P.red.tramos.get(p.t).tipo;

/** Unas calles, luz y suelo para casas, como haría quien empieza. */
function calles(P) {
  P.dinero = 9000;
  let a = P.red.ajustar(-2035, -420);
  for (const [x, y] of [[-2095, -240], [-2280, -200], [-2310, -40], [-2130, 0]]) { const f = P.red.guiar(a, x, y), r = P.calle(a.x, a.y, f.x, f.y, 1); assert.ok(r.ok, r.motivo); a = P.red.ajustar(r.b.x, r.b.y, 5); }
}
function pueblo(P, d = 1, e = 1) {
  calles(P);
  for (const k of ['caseta', 'caseta', 'pozo']) assert.ok(P.servicio(lista(P).filter((p) => !P.pegaServicio(p, k)).at(-1), k));
  const l = lista(P).filter((p) => !p.z && !p.f && tipo(P, p));
  l.forEach((p, i) => P.zonificar(p, 1, typeof d === 'function' ? d(i) : d, e));
  return l;
}

test('se empieza en 1964 sin una sola casa', () => {
  const P = Partida.nueva(mapa, 57);
  assert.equal(P.fecha(), '1964'); assert.equal(P.regimen(), 'tecnocracia'); assert.equal(P.pob, 0);
  assert.equal(lista(P).filter((p) => p.z && p.z !== 4).length, 1); // solo el pozo
  assert.ok(P.suministro.agua.da > 0 && !P.suministro.luz.da);
});

test('trazar una calle cuesta dinero y da parcelas', () => {
  const P = Partida.nueva(mapa, 57), n = P.red.parcelas.size;
  calles(P);
  assert.ok(P.dinero < 9000 && P.red.parcelas.size > n + 10);
});

test('sin luz no se construye y con luz sí', () => {
  const con = (luz) => { const P = Partida.nueva(mapa, 57); if (luz) pueblo(P); else { calles(P); for (const p of lista(P)) if (!p.z && !p.f && tipo(P, p)) P.zonificar(p, 1, 1, 1); } pasar(P, 40); return lista(P).filter((p) => p.z === 1 && p.n).length; };
  assert.equal(con(false), 0); assert.ok(con(true) > 5);
});

test('las calles curvas se construyen enteras y las rotondas y semáforos piden un cruce', () => {
  const P = Partida.nueva(mapa, 57); P.dinero = 9000;
  const antes = P.red.tramos.size, a = P.red.ajustar(-2035, -420), r = P.calles(P.red.arco(a, -2200, -240).puntos, 1);
  assert.ok(r.ok, r.motivo); assert.ok(P.red.tramos.size >= antes + 4);
  const n = P.red.nodos.get(a.nodo); assert.equal(P.cruce(n, 1), ''); assert.equal(P.cruce(n, 2), '');
  assert.ok(P.cruce([...P.red.nodos.values()].find((m) => m.tramos.length === 1), 2));
  assert.equal(Partida.cargar(mapa, P.guardar()).red.nodos.get(n.id).c, 2);
});

test('el juego endereza las calles, las curvas salen suaves y las manzanas cierran', () => {
  const P = Partida.nueva(mapa, 57), R = P.red, a = R.ajustar(-2035, -420), g = Math.PI / 180, difer = (p, q) => Math.abs(Math.atan2(Math.sin(p - q), Math.cos(p - q))); P.dinero = 9000;
  for (let k = 0; k < 40; k++) { // apunte donde apunte, el ángulo es limpio
    const h = k * 9.3 * g, q = R.guiar(a, a.x + Math.cos(h) * 150, a.y + Math.sin(h) * 150);
    if (!q.nodo && !q.tramo) assert.ok(R.rumbos(a).some((b) => { const d = (difer(Math.atan2(q.y - a.y, q.x - a.x), b) / g) % 15; return Math.min(d, 15 - d) < 0.01; }));
    const { puntos } = R.arco(a, a.x + Math.cos(h) * 200, a.y + Math.sin(h) * 200), rumbo = puntos.slice(1).map((p, i) => Math.atan2(p.y - puntos[i].y, p.x - puntos[i].x));
    assert.ok(puntos.every((p) => Number.isFinite(p.x + p.y)));
    for (let i = 2; i < rumbo.length; i++) assert.ok(Math.abs(difer(rumbo[i], rumbo[i - 1]) - difer(rumbo[1], rumbo[0])) < 0.02); // dobla siempre igual
  }
  const o = R.ajustar(-2100, -430), antes = R.nodos.size, m = R.manzanas(o, -2140, -180), r = P.malla(m.pares, 1);
  assert.ok(r.ok, r.motivo); assert.ok(R.nodos.size > antes); assert.equal(R.manzanas(R.ajustar(-2100, -430), -2140, -180).pares.length, 0); // ya está todo hecho
});

test('fuera de tu terreno no se construye hasta que lo compras', () => {
  const P = Partida.nueva(mapa, 57); P.dinero = 9000; P.puntos.desarrollo = 50;
  const k = [...P.red.enVenta()][0]; assert.equal(P.calle(-2035, 100, -2035, 200, 1).ok, false);
  assert.ok(P.comprar(k)); assert.ok(P.red.terrenos.has(k)); assert.ok(P.gastado.desarrollo > 0);
});

test('expropiar barato enfada más que a precio justo', () => {
  const con = (justo) => { const P = Partida.nueva(mapa, 57); P.justo = justo; const p = lista(P).find((q) => q.z === 4 && P.red.esMio(q.x, q.y)); P.red.tramos.get(p.t).tipo = 1; const d = P.dinero; assert.ok(P.zonificar(p, 1)); return [d - P.dinero, P.grupos.huerta]; };
  const [caro, bien] = con(true), [barato, mal] = con(false);
  assert.ok(caro > barato && bien > mal);
});

test('el año avanza al gastar puntos, y si no haces nada Madrid te echa', () => {
  const A = pueblo2(true), B = pueblo2(false);
  assert.ok(A.anyo() > 1964); assert.equal(B.anyo(), 1964);
  assert.ok(pasar(B, 800).fin);
  function pueblo2(gasta) { const P = Partida.nueva(mapa, 57); pueblo(P); if (gasta) for (const k in P.puntos) { P.puntos[k] = 60; P.gastar(k, 50); } return pasar(P, 120); }
});

test('en la vivienda barata viven más jornaleros y en la cara más titulados', () => {
  const con = (e) => { const P = Partida.nueva(mapa, 57); pueblo(P, 1, e); pasar(P, 100); const g = P.cuenta.gente.map((v, l) => v - (P.chabolas[l] ?? 0)), t = g[0] + g[1] + g[2]; return g.map((v) => v / t); };
  const barata = con(0), cara = con(2);
  assert.ok(barata[0] > cara[0] && cara[2] > barata[2]);
});

test('si hay trabajo y ninguna casa, aparecen chabolas', () => { const P = pasar(Partida.nueva(mapa, 57), 80); assert.ok(P.chabolas[0] + P.chabolas[1] > 20); });

test('guardar y cargar no cambia nada, tampoco lo que ha construido el jugador', () => {
  for (const semilla of [57, 9]) {
    const P = Partida.nueva(mapa, semilla);
    pueblo(P, 2, 0); P.nombrar('hacienda', 'primo'); pasar(P, 60);
    const a = P.guardar(), Q = Partida.cargar(mapa, a);
    assert.deepEqual(JSON.parse(Q.guardar()), JSON.parse(a));
    pasar(P, 20); pasar(Q, 20);
    assert.ok(Math.abs(Q.pob - P.pob) <= Math.max(5, P.pob * 0.03)); // al guardar se redondea: siguen casi iguales
    assert.ok(Math.abs(Q.dinero - P.dinero) <= 100);
  }
});

test('la vivienda barata mete a más gente y la cara a menos', () => {
  assert.ok(caben({ n: 2, e: 0 }) > caben({ n: 2, e: 1 }));
  assert.ok(caben({ n: 2, e: 1 }) > caben({ n: 2, e: 2 }));
});

test('la densidad pone el tope de altura', () => {
  const P = Partida.nueva(mapa, 57), l = pueblo(P, (i) => (i % 3) + 1, 0);
  pasar(P, 120);
  const hechas = l.filter((p) => p.n);
  assert.ok(hechas.length > 5);
  for (const p of hechas) assert.ok(p.n <= p.d, `altura ${p.n} con densidad ${p.d}`);
  assert.ok(hechas.some((p) => p.n > 1));
});

test('no se cambia el tipo de vivienda sin derribar', () => {
  const P = Partida.nueva(mapa, 57), p = pueblo(P)[0]; Object.assign(p, { n: 1, obra: 0 });
  assert.equal(P.zonificar(p, 1, 1, 0), false); assert.equal(P.zonificar(p, 1, 3, 1), true);
});

test('subir impuestos da más dinero ahora y menos apoyo después', () => {
  const mirar = (v) => { const P = Partida.nueva(mapa, 57); pueblo(P); pasar(P, 60); for (const k in P.impuestos) P.impuesto(k, v); pasar(P, 4); const entra = P.entradas.Viviendas; pasar(P, 40); return [entra, P.confianza()]; };
  const [poco, bien] = mirar(6), [mucho, mal] = mirar(18);
  assert.ok(mucho > poco); assert.ok(mal < bien);
});

test('las normas de la industria cambian la producción', () => {
  const con = (n) => { const P = Partida.nueva(mapa, 57); P.influencia = 200; P.ley('industria', n); return P.mod('fabrica', 1); };
  assert.ok(con(0) > con(2));
});

test('las elecciones de 1977 se pueden perder', () => {
  const P = Partida.nueva(mapa, 57); pueblo(P); P.avance = 13 * 12 + 5; P.decada = 1; for (const k in P.grupos) P.grupos[k] = 5;
  assert.ok(pasar(P, 12).fin);
});

test('siempre se reparten 99 escaños', () => {
  for (const v of [0, 40, 100]) assert.equal(Object.values(repartirEscanos({ vecinos: v, comercio: v, huerta: v, empresa: v }).escanos).reduce((a, b) => a + b), ESCANOS);
});

test('los textos y enlaces entre proyectos, fiestas, leyes y sucesos existen', () => {
  for (const L of [PROYECTOS, FIESTAS]) for (const p of Object.values(L)) for (const q of [...(p.pide ?? []), ...(p.pideUno ?? []), ...(p.contra ?? [])]) assert.ok(L[q], q);
  const P = Partida.nueva(mapa, 57), ids = new Set();
  for (const s of [...FECHAS, ...AZAR]) {
    assert.ok(!ids.has(s.id), s.id); ids.add(s.id);
    assert.ok(s.de === 'familia' || MINISTERIOS[s.de], s.id);
    const f = s.con ? { ...s, ...s.con(P) } : s;
    assert.ok(f.titulo && f.texto && f.op.length, s.id);
    for (const o of f.op) for (const l of [o.e.ley, o.e.ley2]) if (l) assert.ok(LEYES[l[0]], s.id);
  }
});

test('el primer año es tranquilo y después los sucesos dejan respirar', () => {
  for (const semilla of [57, 9, 3]) {
    const P = Partida.nueva(mapa, semilla), azar = new Set(AZAR.map((s) => s.id)), meses = []; pueblo(P);
    for (let i = 0; i < 480; i++) { if (P.suceso) { meses.push([P.luna(), P.suceso.id]); P.responder(0); } P.avanzar(); }
    assert.ok(meses.filter(([m]) => m < 12).length <= 1);
    for (let i = 1; i < meses.length; i++) if (azar.has(meses[i][1])) assert.ok(meses[i][0] - meses[i - 1][0] >= 5);
  }
});

test('las partes del juego se abren con logros', () => {
  const P = Partida.nueva(mapa, 57);
  for (const k of ['calle', 'zona', 'agua', 'luz', 'economia', 'avance']) assert.ok(P.abierto(k), k);
  assert.ok(!P.abierto('politica') && !P.abierto('zona2'));
  P.pob = 45; P.mirarLogros(); assert.ok(P.abierto('zona2') && !P.abierto('politica'));
  const abren = LOGROS.flatMap((l) => l.abre); assert.equal(new Set(abren).size, abren.length);
});

test('la muralla se atraviesa por las puertas, y se derriba o se rehabilita', () => {
  const P = Partida.nueva(mapa, 57), R = P.red; P.dinero = 60000; P.puntos.desarrollo = 200; P.tutorial = 99;
  const dentro = [...R.parcelas.values()].filter((p) => R.intramuros(p.x, p.y));
  assert.ok(dentro.length > 400); assert.ok(dentro.every((p) => !p.z && !p.n), 'dentro no hay nada construido');
  assert.match(P.muro(5, 'derribar'), /no es tuya/);
  assert.ok(P.comprar('1,0')); assert.ok(P.comprar('1,1')); assert.equal(R.terrenos.size, 6, 'la Ciutat Vella va entera');
  const [a, b] = [[-330, 255], [-440, 330]]; // cruza el lienzo de Colom
  assert.match(R.estudiar(...a, ...b, 1).motivo, /muralla/);
  const caja = P.dinero; assert.equal(P.muro(5, 'derribar'), ''); const barato = caja - P.dinero;
  assert.doesNotMatch(R.estudiar(...a, ...b, 1).motivo, /muralla/);
  const antes = P.dinero; assert.equal(P.muro(0, 'rehabilitar'), ''); assert.ok(antes - P.dinero > barato * 5);
  assert.ok(P.muro(0, 'rehabilitar')); assert.ok(P.muro(5, 'derribar'));
  const texto = P.guardar(); assert.equal(Partida.cargar(mapa, texto).guardar(), texto);
});
