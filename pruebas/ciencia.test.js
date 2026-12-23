import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { SERVICIOS } from '../src/simulacion/economia.js';
import { TEMAS } from '../src/simulacion/catalogo.js';
import { cerrarCiencia, plazas, ponerAlDia, TECNICAS, tecnicaDe } from '../src/simulacion/ciencia.js';
import { enchufadas } from '../src/simulacion/electrica.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const muestra = readFileSync(new URL('../public/datos/escaparate.json', import.meta.url), 'utf8');
const ciudad = () => { const P = Partida.cargar(mapa, muestra); P.suceso = null; P.cola = []; P.dinero = 5e6; P.puntos.desarrollo = 9999; return P; };
const levanta = (P, sv, vale = () => true) => { const p = [...P.red.parcelas.values()].find((q) => (!q.z || q.z !== 5) && !q.f && P.red.tramos.get(q.t).tipo && P.red.esMio(q.x, q.y) && vale(q)); Object.assign(p, { z: 5, sv, n: 1, o: 0, obra: 0, p: 0, g: [0, 0, 0] }); P.calcularBarrios(); return p; };

test('el árbol de técnicas está bien atado', () => {
  const sitio = new Set();
  for (const [id, T] of Object.entries(TECNICAS)) {
    for (const q of T.pide ?? []) { assert.ok(TECNICAS[q], `${id} pide ${q}`); assert.ok(TECNICAS[q].fila < T.fila && TECNICAS[q].desde <= T.desde, `${id} va detrás de ${q}`); }
    for (const k of T.abre ?? []) assert.equal(SERVICIOS[k]?.tecnica, id, `${id} abre ${k}`);
    const s = `${T.col},${T.fila}`; assert.ok(!sitio.has(s), `dos técnicas en ${s}`); sitio.add(s);
    assert.ok(T.abre || T.m || id === 'alta', `${id} no hace nada`); assert.ok(T.real && T.efecto);
  }
  for (const [k, S] of Object.entries(SERVICIOS)) { if (S.tecnica) assert.equal(tecnicaDe(k), S.tecnica); if (S.tema) assert.ok(TEMAS[S.tema], k); }
});

test('sin politécnica no se investiga; con ella y gente preparada, sí', () => {
  const P = ciudad(); P.libre = false; P.ciencia.hechas = []; for (const p of P.red.parcelas.values()) if (p.sv === 'politecnica') p.sv = 'escuela'; P.calcularBarrios();
  assert.match(P.pegaTecnica('goteo'), /Politécnica/); levanta(P, 'politecnica'); assert.equal(plazas(P), 40);
  P.ciencia.gente = 0; assert.equal(P.pegaTecnica('goteo'), P.anyo() < 1975 ? 'Desde 1975' : 'Faltan investigadores');
  P.cuenta.gente[2] = 3000; for (let i = 0; i < 40; i++) cerrarCiencia(P); assert.ok(P.ciencia.gente > 15 && P.ciencia.gente <= 40, `${P.ciencia.gente}`);
  P.libre = true; const d = P.dinero; assert.equal(P.investigar('goteo'), ''); assert.equal(P.dinero, d - TECNICAS.goteo.dinero); const c = P.mod('cosecha', 1);
  for (let i = 0; i < 60 && P.ciencia.curso; i++) cerrarCiencia(P); assert.ok(P.ciencia.hechas.includes('goteo')); assert.ok(P.mod('cosecha', 1) > c);
  const Q = Partida.cargar(mapa, P.guardar()); assert.deepEqual(Q.ciencia, P.ciencia);
});

test('pagar mal vacía los laboratorios', () => {
  const P = ciudad(); levanta(P, 'politecnica'); P.cuenta.gente[2] = 700; const hasta = (s) => { P.ciencia.gente = 0; P.ciencia.hechas = []; P.ciencia.sueldo = s; for (let i = 0; i < 80; i++) cerrarCiencia(P); return P.ciencia.gente; };
  const [a, b, c] = [0, 1, 2].map(hasta); assert.ok(a < b && b < c, `${a} ${b} ${c}`);
});

test('a una partida antigua no se le quita lo que ya podía construir', () => {
  const P = ciudad(); P.ciencia.hechas = []; P.logros = ['p220']; P.anyo = () => 2010; P.sedes = {}; ponerAlDia(P, [['solar', 'p220', 2006], ['molino', 'p220', 1996]]); assert.ok(P.ciencia.hechas.includes('solar') && P.ciencia.hechas.includes('eolica'));
});

test('con la línea nacional se compra lo que falta, se vende lo que sobra y se nota en las cuentas', () => {
  const P = Partida.nueva(mapa, 57); P.libre = true; P.dinero = 1e6; P.puntos.desarrollo = 9999; for (const k of ['-1,0', '-2,0', '-3,0']) assert.ok(P.comprar(k), k);
  const p = [...P.red.parcelas.values()].filter((q) => !q.z && !P.pegaServicio(q, 'enlace')).sort((a, b) => a.x - b.x)[0]; P.servicio(p, 'enlace'); Object.assign(p, { n: 1, obra: 0 }); P.calcularBarrios();
  assert.equal(enchufadas(P).length, 0); const d = P.dinero, e = P.tenderCable(p.x, p.y); assert.ok(e.ok, e.motivo); assert.equal(P.dinero, d - e.coste); assert.equal(enchufadas(P).length, 1);
  const r = P.redes[P.red.tramos.get(p.t).red]; assert.ok(r.luz.da >= r.luz.pide);
  const c = levanta(P, 'gas', (q) => P.red.tramos.get(q.t).red === P.red.tramos.get(p.t).red); assert.ok(P.fuera.vende > 1000, `${P.fuera.vende}`); P.asentar(); assert.ok(P.entradas['Luz vendida'] > 0); c.n = 0; P.calcularBarrios(); assert.equal(Math.round(P.fuera.vende), 0);
  const Q = Partida.cargar(mapa, P.guardar()); assert.ok(Q.enchufada); const [x, y] = Object.values(P.tendido.postes)[2]; assert.ok(P.quitarPoste(x, y)); assert.equal(enchufadas(P).length, 0);
});

test('los postes piden terreno propio y no pisan casas', () => {
  const P = Partida.nueva(mapa, 57); P.libre = true; P.dinero = 1e6; const e = P.estudiarCable(-3000, -500); assert.ok(!e.ok); assert.match(e.motivo, /no es tuyo/);
});

test('la nuclear, lejos de las casas; los molinos de mar, cerca del mar', () => {
  const P = ciudad(); P.libre = true; const casa = [...P.red.parcelas.values()].find((p) => p.z === 1 && p.n), p = [...P.red.parcelas.values()].find((q) => !q.z && Math.hypot(q.x - casa.x, q.y - casa.y) < 900 && P.red.tramos.get(q.t).tipo);
  if (p) { assert.ok(P.pegaServicio(p, 'nuclear')); } assert.ok(P.red.alMar(2700, 400) < P.red.alMar(-3000, 400));
});

test('los edificios nuevos hacen lo que dicen', () => {
  const P = ciudad(); const r = P.mod('recaudacion', 1); levanta(P, 'hacienda'); assert.ok(P.mod('recaudacion', 1) > r); levanta(P, 'hacienda'); const dos = P.mod('recaudacion', 1); levanta(P, 'hacienda'); assert.equal(P.mod('recaudacion', 1), dos);
});
