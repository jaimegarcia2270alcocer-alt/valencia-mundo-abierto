// Pruebas de la simulación. Se lanzan con «npm test».
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { APERTURA, Partida } from '../src/simulacion/partida.js';
import { caben } from '../src/simulacion/economia.js';
import { FIESTAS, LEYES, MINISTERIOS, PROYECTOS, repartirEscanos, ESCANOS } from '../src/simulacion/politica.js';
import { AZAR, FECHAS } from '../src/simulacion/sucesos.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const pasar = (P, semanas) => { for (let i = 0; i < semanas && !P.fin; i++) { if (P.suceso) P.responder(0); P.avanzar(); } return P; };

/** Una calle nueva con varias esquinas, trazada en cuadrícula como haría el jugador. */
function calles(P) {
  P.dinero = 9000;
  let a = P.red.ajustar(-2180, 4);
  for (const [x, y] of [[-2330, 60], [-2390, -110], [-2560, -40]]) { const f = P.red.cuadricula(a, x, y), r = P.calle(a.x, a.y, f.x, f.y, 1); assert.ok(r.ok, r.motivo); a = P.red.ajustar(r.b.x, r.b.y, 5); }
}

test('la partida empieza en Patraix, en enero de 1964', () => {
  const P = Partida.nueva(mapa, 57);
  assert.equal(P.fecha(), 'enero de 1964');
  assert.equal(P.regimen(), 'tecnocracia');
  assert.ok(P.pob > 1200 && P.pob < 2600);
});

test('trazar una calle cuesta dinero y da parcelas', () => {
  const P = Partida.nueva(mapa, 57), n = P.red.parcelas.size;
  calles(P);
  assert.ok(P.dinero < 9000);
  assert.ok(P.red.parcelas.size > n + 10);
});

test('guardar y cargar no cambia nada, tampoco lo que ha construido el jugador', () => {
  for (const semilla of [57, 9]) {
    const P = Partida.nueva(mapa, semilla);
    calles(P);
    for (const p of P.red.parcelas.values()) if (!p.z && !p.f) P.zonificar(p, 1, 2, p.id % 3);
    P.nombrar('hacienda', 'primo'); P.fiesta('fallas');
    pasar(P, 40);
    const a = P.guardar(), Q = Partida.cargar(mapa, a);
    assert.deepEqual(JSON.parse(Q.guardar()), JSON.parse(a));
    pasar(P, 20); pasar(Q, 20);
    assert.ok(Math.abs(Q.pob - P.pob) <= P.pob * 0.01); // al guardar se redondea a dos decimales: siguen casi iguales
    assert.ok(Math.abs(Q.dinero - P.dinero) <= 100);
  }
});

test('la vivienda barata mete a más gente y la cara a menos', () => {
  assert.ok(caben({ n: 2, e: 0 }) > caben({ n: 2, e: 1 }));
  assert.ok(caben({ n: 2, e: 1 }) > caben({ n: 2, e: 2 }));
});

test('la densidad pone el tope de altura', () => {
  const P = Partida.nueva(mapa, 57);
  calles(P);
  const l = [...P.red.parcelas.values()].filter((p) => !p.z && !p.f);
  l.forEach((p, i) => P.zonificar(p, 1, (i % 3) + 1, 0));
  pasar(P, 80);
  const hechas = l.filter((p) => p.n);
  assert.ok(hechas.length > 5);
  for (const p of hechas) assert.ok(p.n <= p.d, `altura ${p.n} con densidad ${p.d}`);
  assert.ok(hechas.some((p) => p.n === 3));
});

test('no se cambia el tipo de vivienda sin derribar', () => {
  const P = Partida.nueva(mapa, 57), p = [...P.red.parcelas.values()].find((q) => q.z === 1 && q.n === 1 && q.d === 1);
  assert.equal(P.zonificar(p, 1, 1, 0), false);
  assert.equal(P.zonificar(p, 1, 3, 1), true);
});

test('subir impuestos da más dinero ahora y menos apoyo después', () => {
  const mirar = (v) => { const P = Partida.nueva(mapa, 57); for (const k in P.impuestos) P.impuesto(k, v); pasar(P, 4); const entra = P.entradas.Viviendas; pasar(P, 60); return [entra, P.confianza()]; };
  const [poco, bien] = mirar(6), [mucho, mal] = mirar(18);
  assert.ok(mucho > poco); assert.ok(mal < bien);
});

test('las normas de la industria cambian la producción', () => {
  const con = (n) => { const P = Partida.nueva(mapa, 57); P.influencia = 200; P.ley('industria', n); return P.mod('mueble', 1); };
  assert.ok(con(0) > con(2));
});

test('sin gobernar bien se pierden las elecciones de 1977', () => {
  const P = pasar(Partida.nueva(mapa, 57), 660);
  assert.ok(P.fin); assert.ok(P.mes() <= 1977 * 12 + 5);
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
    const P = Partida.nueva(mapa, semilla), azar = new Set(AZAR.map((s) => s.id)), meses = [];
    for (let i = 0; i < 480; i++) { if (P.suceso) { meses.push([P.mes() - 1964 * 12, P.suceso.id]); P.responder(0); } P.avanzar(); }
    assert.ok(meses.filter(([m]) => m < 12).length <= 1);
    for (let i = 1; i < meses.length; i++) if (azar.has(meses[i][1])) assert.ok(meses[i][0] - meses[i - 1][0] >= 5);
  }
});

test('las partes del juego se abren de una en una', () => {
  const P = Partida.nueva(mapa, 57);
  assert.ok(P.abierto('calle') && P.abierto('zona') && P.abierto('economia'));
  assert.ok(!P.abierto('politica') && !P.abierto('mundo'));
  P.semana = 28; assert.ok(P.abierto('politica') && !P.abierto('proyectos'));
  assert.equal(new Set(Object.values(APERTURA)).size, Object.keys(APERTURA).length);
});
