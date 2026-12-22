// Pruebas de lo que llega más tarde: distritos, transporte, orden público, historia hasta 2026 y futuro.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lista, mapa, pasar, pueblo } from './ayuda.js';
import { Partida } from '../src/simulacion/partida.js';
import { CAPITULOS, LOGROS, SOLO } from '../src/simulacion/avance.js';
import * as distritos from '../src/simulacion/distritos.js';
import * as orden from '../src/simulacion/orden.js';
import * as futuro from '../src/simulacion/futuro.js';
import { AZAR_FUTURO, FECHAS_2 } from '../src/simulacion/historia.js';
import { SUELO } from '../src/simulacion/vias.js';

/** Una ciudad pequeña con todo abierto y dinero. */
function mayor(anyos = 0) { const P = Partida.nueva(mapa, 57); pueblo(P); pasar(P, 60); P.suceso = P.novedad = null; P.dinero = 90000; P.puntos = { desarrollo: 240, politica: 240, sociedad: 240 }; P.avance = anyos * 12; P.logros = LOGROS.map((l) => l.id); P.capitulos = CAPITULOS.map((c) => c.id); return P; }
const cruces = (P) => [...P.red.nodos.values()].filter((n) => P.red.esMio(n.x, n.y) && n.tramos.some((t) => P.red.tramos.get(t).tipo)).sort((a, b) => a.x - b.x);

test('un distrito pone sus normas solo donde lo pintas', () => {
  const P = mayor(), D = distritos.nuevoDistrito(P), p = lista(P).find((q) => q.z === 1 && q.n); distritos.pintar(P, D.id, p.x, p.y); D.n.altura = 2; distritos.repartirNormas(P);
  assert.ok(distritos.resumen(P, D.id).pob > 0); assert.ok(p.dn); assert.ok(lista(P).some((q) => !q.dn));
  distritos.borrarDistrito(P, D.id); distritos.repartirNormas(P); assert.equal(P.distritos.length, 0); assert.ok(!lista(P).some((q) => q.dn));
});

test('el tranvía y el metro cobran por kilómetro y llevan gente; el carril bici también', () => {
  const P = mayor(30), n = cruces(P);
  for (const tipo of ['tranvia', 'metro']) { const l = { paradas: [], buses: 3, tipo }, antes = P.dinero; P.lineas.push(l); P.parada(l, n[0]); assert.equal(P.parada(l, n.at(-1)), ''); assert.ok(P.dinero < antes - 100); }
  for (const t of P.red.tramos.values()) if (!P.pegaBici(t)) P.carril(t);
  pasar(P, 8); assert.ok(P.trafico.bus > 0 && P.gastos['Metro y tranvía'] > 0); assert.ok([...P.red.tramos.values()].some((t) => t.bici));
  assert.equal(Partida.cargar(mapa, P.guardar()).guardar(), P.guardar());
});

test('las vías y la pista ocupan suelo y no dejan construir encima', () => {
  const P = mayor(); for (const k of Object.keys(SUELO)) P.terminar(k);
  for (const [l, ancho] of Object.values(SUELO)) { assert.equal(P.red.pisaVia(l, ancho).length, 0); const [a, b] = l; assert.ok([7, 2, 1, 5].includes(P.red.que((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))); }
});

test('más desigualdad da más delincuencia y el plan de barrios la baja', () => {
  const P = mayor(), Q = mayor(); const quiere = (R) => orden.causas(R).reduce((s, [, v]) => s + v, 0);
  P.vida.gini = 0.32; Q.vida.gini = 0.46; assert.ok(quiere(Q) > quiere(P)); const antes = quiere(Q); assert.equal(orden.cambiarOrden(Q, 'barrio', 2), ''); assert.ok(quiere(Q) < antes);
});

test('todos los sucesos de la historia y del futuro se pueden responder con cualquier opción', () => {
  const base = mayor(); let texto;
  for (const s of [...FECHAS_2, ...orden.DISTURBIOS, ...AZAR_FUTURO]) for (let i = 0, n = 1; i < n; i++) {
    const P = Partida.cargar(mapa, (texto ??= base.guardar())); P.avance = Math.max(12, (s.mes ?? 2030 * 12) - 1964 * 12); P.suceso = { id: s.id }; const f = P.fichaSuceso(); n = f.op.length; assert.ok(f.titulo && f.texto, s.id); if (f.op[i].no) continue;
    P.responder(i); assert.ok(!P.suceso, s.id); P.avanzar(); assert.ok(Number.isFinite(P.dinero) && Number.isFinite(P.orden.crimen), `${s.id} ${i}`);
  }
});

test('después de 2026 se puede acabar fuera de España, y pactar sale mejor que irse por las bravas', () => {
  const fin = (camino) => { const P = mayor(64); P.buscarSuceso = () => {}; for (const id of camino) { P.puntos.politica = 240; P.dinero = 90000; P.madrid = 80; P.futuro.soberania = 75; P.exterior.europa = 70; assert.equal(futuro.pegaPaso(P, id), '', id); futuro.darPaso(P, id); for (let i = 0; i < 400 && P.futuro.paso; i++) { P.suceso = P.novedad = null; P.fin = null; P.futuro.soberania = 75; P.madrid = 80; P.avanzar(); } assert.ok(P.futuro.hechos.includes(id), id); } return P; };
  const a = fin(['cuentas', 'consulta', 'acuerdo']), b = fin(['cuentas', 'consulta', 'bravas']); assert.equal(a.futuro.estado, 'pactada'); assert.equal(b.futuro.estado, 'rota'); assert.notEqual(a.futuro.ue, undefined); assert.ok(futuro.independiente(a) && futuro.independiente(b));
});

test('la complejidad empieza en media, se cambia y en sencilla no salen los capítulos de comercio', () => {
  const P = Partida.nueva(mapa, 57); assert.equal(P.complejidad, 1); P.ponComplejidad(0); pueblo(P); P.logros = LOGROS.map((l) => l.id); P.pob = 9000; for (let i = 0; i < 40; i++) { P.novedad = null; P.ultimoCapitulo = -99; P.capitulo(); }
  assert.ok(!P.capitulos.some((c) => SOLO.has(c))); P.ponComplejidad(2); assert.equal(Partida.cargar(mapa, P.guardar()).complejidad, 2);
});

test('una partida guardada antes de esta versión se abre con valores por defecto', () => {
  const P = mayor(), d = JSON.parse(P.guardar()), s = d.s ?? d; for (const k of ['orden', 'futuro', 'complejidad', 'moneda', 'burbuja', 'quemado', 'distritos', 'cuadros']) delete s[k]; delete s.leyes.reparto;
  const Q = Partida.cargar(mapa, JSON.stringify(d)); pasar(Q, 8); assert.equal(Q.complejidad, 1); assert.equal(Q.leyes.reparto, 0); assert.ok(Q.orden.policia >= 0 && Q.futuro.estado === 'zona');
});
