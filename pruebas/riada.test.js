import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { caudal, correr, crecida, DURA, recuento, relieve } from '../src/simulacion/agua.js';
import { pasada } from '../src/simulacion/riadas.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const muestra = readFileSync(new URL('../public/datos/escaparate.json', import.meta.url), 'utf8');
const ciudad = () => { const P = Partida.cargar(mapa, muestra); P.hechos = P.hechos.filter((h) => h !== 'plansur'); P.suceso = null; P.cola = []; P.dinero = 90000; P.rio.mes = 1e6; return P; };
const riega = (P, Q) => { const c = crecida(P, Q, {}); while (!correr(c, DURA)); return [recuento(P, c), c]; };

test('cada riada es mayor que la anterior y moja más', () => {
  for (let n = 1; n < 8; n++) assert.ok(caudal(n) > caudal(n - 1));
  const P = ciudad(), [a] = riega(P, 3000), [b] = riega(P, 6000); assert.ok(b.libre < a.libre, `${a.libre} ${b.libre}`); assert.ok(b.casas > 20);
});

test('la misma riada da siempre lo mismo y el agua no sale de la nada', () => {
  const P = ciudad(), [a, c] = riega(P, 4500), [b] = riega(P, 4500); assert.deepEqual(a, b); assert.ok(c.max.every((v) => v >= 0 && v < 14));
});

test('el cauce nuevo se lleva lo que cabe; si viene más, se sale', () => {
  const P = ciudad(); P.hechos.push('plansur'); assert.equal(riega(P, 4100)[0].casas, 0); assert.ok(riega(P, 7000)[0].casas > 0);
});

test('un dique entre el río y la ciudad la protege', () => {
  const P = ciudad(), antes = riega(P, 4150)[0], R = relieve(P), puntos = []; for (let y = -1100; y <= 900; y += 40) puntos.push({ x: -3300, y });
  const l = pasada(P, puntos), e = P.moverTierra(l, 'dique6'); assert.ok(e.ok, e.motivo); assert.ok(e.coste > 0 && l.every((k) => P.tierra[k] === 6 || R.tipo[k] || e.mal.includes(k)));
  const luego = riega(P, 4150)[0]; assert.ok(luego.mojado < antes.mojado * 0.5, `${antes.mojado} → ${luego.mojado}`);
});

test('la tierra que se saca de una balsa abarata el dique, y allanar lo deja como estaba', () => {
  const P = ciudad(), en = (x, y) => pasada(P, [{ x, y }, { x: x + 200, y }]), caro = P.estudiarTierra(en(-3700, -700), 'dique4').coste; assert.ok(P.moverTierra(en(-3700, -500), 'balsa').ok);
  assert.ok(P.estudiarTierra(en(-3700, -700), 'dique4').coste < caro); assert.ok(P.moverTierra(en(-3700, -500), 'allanar').ok); assert.equal(Object.keys(P.tierra).length, 0); assert.ok(!P.red.base.includes(8));
});

test('una zanja en diagonal no deja esquinas cerradas al agua', () => {
  const P = ciudad(), R = relieve(P), l = pasada(P, [{ x: -3900, y: -900 }, { x: -3300, y: -300 }]);
  for (let i = 1; i < l.length; i++) assert.equal(Math.abs((l[i] % R.w) - (l[i - 1] % R.w)) + Math.abs(Math.floor(l[i] / R.w) - Math.floor(l[i - 1] / R.w)), 1);
});

test('la riada llega en su mes, deja daños, se guarda a medias y pone fecha a la siguiente', () => {
  const P = ciudad(); P.buscarSuceso = Partida.prototype.buscarSuceso; P.rio.n = 6; P.rio.mes = P.luna(); for (const f of [...Array(60)]) { if (P.suceso?.id === 'crecida') break; if (P.suceso) P.responder(0); P.cola = []; P.avanzar(); }
  assert.equal(P.suceso?.id, 'crecida'); P.responder(2); assert.ok(P.crecida); const texto = P.guardar(), Q = Partida.cargar(mapa, texto); assert.ok(Q.crecida);
  for (const X of [P, Q]) { X.avanzar(); assert.equal(X.suceso.id, 'riada'); assert.ok(X.fichaSuceso().texto.includes('m³')); assert.ok(X.rio.mes > X.luna() + 60); assert.equal(X.rio.n, 7); }
  assert.ok([...P.red.parcelas.values()].some((p) => p.dano)); assert.equal(P.rio.ultimo.casas, Q.rio.ultimo.casas); const d = P.demanda.taller; P.responder(0); assert.ok(d !== undefined);
});

test('en 2024 no viene ninguna riada inventada', () => {
  const P = ciudad(); P.rio.mes = 0; P.mes = () => 2024 * 12 + 9; P.buscarSuceso(); assert.notEqual(P.suceso?.id, 'crecida');
});

import { CON } from '../src/simulacion/partida.js';
import { tecnicaDe } from '../src/simulacion/ciencia.js';
test('todo servicio cerrado sabe quién lo abre, o viene con un capítulo', async () => {
  const { SERVICIOS } = await import('../src/simulacion/economia.js'), { quienAbre } = await import('../src/simulacion/avance.js'), P = Partida.nueva(mapa, 3);
  for (const k of Object.keys(SERVICIOS)) if (!P.abierto(k)) assert.ok(quienAbre(k) || k in CON || tecnicaDe(k), k);
});
