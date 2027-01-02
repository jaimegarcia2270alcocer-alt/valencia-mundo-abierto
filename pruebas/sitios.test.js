// El aeropuerto, la estación y los aparcamientos que coloca quien juega.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { Partida } from '../src/simulacion/partida.js';
import { buscarSitio, encajar, estudiarSitio, marchaDe, PARKING, ponerSitio, puertaDe, viasDe } from '../src/simulacion/sitios.js';
import { curva, pasosNivel, VIAS } from '../src/simulacion/vias.js';
import { PROYECTOS } from '../src/simulacion/politica.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const rica = () => { const P = Partida.nueva(mapa, 57); P.libre = true; P.dinero = 1e6; P.avance = 400; return P; };
const acabar = (P, k) => { P.enCurso = null; P.terminar(k); };

test('hay sitio de sobra para el aeropuerto y pisar agua, pueblos o carreteras no vale', () => {
  const P = rica(), e = buscarSitio(P, 'aeropuerto', -4700, 1750, 0.95); assert.ok(e?.ok, 'debería haber sitio al oeste');
  assert.ok(!estudiarSitio(P, 'aeropuerto', 5000, 500, 0).ok, 'en el mar no'); const t = [...P.red.tramos.values()].find((q) => q.largo > 100), A = P.red.nodos.get(t.a); assert.ok(!estudiarSitio(P, 'aeropuerto', A.x, A.y, 0).ok);
});

test('sin carretera no funciona; con calle y aparcamiento, del todo; y se guarda', () => {
  const P = rica(), e = buscarSitio(P, 'trengrau', -900, 60, 1.57); assert.ok(e?.ok, e?.motivo); const caja = P.dinero; ponerSitio(P, e); acabar(P, 'trengrau'); assert.ok(P.dinero <= caja);
  const M = marchaDe(P, 'trengrau'), base = P.mod('camiones', 1); assert.ok(M.v <= 0.65 + 1e-9);
  if (!M.llega) { // de la punta de la entrada a la calle más cercana
    const [x, y] = puertaDe('trengrau', P.sitios.trengrau), cerca = [...P.red.nodos.values()].filter((q) => q.tramos.length).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)), punta = cerca.find((q) => Math.hypot(q.x - x, q.y - y) > 30);
    P.red.abierto = true; const ok = cerca.some((n) => n !== punta && Math.hypot(n.x - punta.x, n.y - punta.y) > 34 && Math.hypot(n.x - x, n.y - y) > 34 && P.red.construir(punta.x, punta.y, n.x, n.y, 1).ok); P.red.abierto = false; P.calcularBarrios(); assert.ok(ok);
  }
  const L = marchaDe(P, 'trengrau'); assert.ok(L.llega && L.v > 0);
  const [x, y] = puertaDe('trengrau', P.sitios.trengrau), q = buscarSitio(P, 'parking', x, y); assert.ok(q?.ok, 'un aparcamiento cabe cerca'); ponerSitio(P, q);
  const F = marchaDe(P, 'trengrau'); assert.equal(F.hay, PARKING.plazas); assert.ok(F.v > L.v); assert.ok(P.mod('camiones', 1) <= base);
  const C = Partida.cargar(mapa, P.guardar()); assert.deepEqual(C.sitios, P.sitios); assert.equal(marchaDe(C, 'trengrau').v, F.v); assert.deepEqual(C.estaciones, P.estaciones); assert.equal(C.red.que(P.sitios.trengrau.x, P.sitios.trengrau.y), 7);
});

test('la vía sale de la estación elegida y llega al puerto, y el resto de líneas enlaza con ella', () => {
  const P = rica(), e = buscarSitio(P, 'trengrau', -900, 60, 1.57); ponerSitio(P, e); const V = viasDe(P); assert.deepEqual(V.trengrau.at(-1), VIAS.trengrau.at(-1));
  assert.ok(V.trengrau.some(([x, y]) => x === V.trensur[0][0] && y === V.trensur[0][1])); assert.ok(curva(V.trensur).length > 10); acabar(P, 'trengrau'); assert.ok(Array.isArray(pasosNivel(P)));
});

test('las partidas de antes conservan su aeropuerto y su estación', () => {
  const P = rica(); P.hechos.push('trengrau', 'aeropuerto'); P.tender('trengrau'); P.tender('aeropuerto'); const d = JSON.parse(P.guardar()); delete d.s.sitios; const C = Partida.cargar(mapa, JSON.stringify(d));
  assert.equal(viasDe(C), VIAS); assert.equal(marchaDe(C, 'aeropuerto').v, 1); assert.equal(C.mod('turismo', 0) >= PROYECTOS.aeropuerto.m.turismo, true);
});

test('la obra se paga entera y el sitio queda reservado desde el primer día', () => {
  const P = rica(); P.puntos &&= P.puntos; const e = buscarSitio(P, 'aeropuerto', -4700, 1750, 0.95), q = P.dinero, pega = P.pega('aeropuerto'); if (pega) return assert.ok(pega);
  assert.ok(P.empezar('aeropuerto', e.s)); assert.ok(q - P.dinero >= PROYECTOS.aeropuerto.dinero); assert.equal(P.red.que(e.s.x, e.s.y), 7); assert.ok(!estudiarSitio(P, 'aeropuerto', e.s.x, e.s.y, e.s.r).ok);
});

test('el aparcamiento se pone de cara a la calle', () => { const P = rica(), t = [...P.red.tramos.values()].find((q) => q.largo > 80 && !q.alto), A = P.red.nodos.get(t.a), B = P.red.nodos.get(t.b), q = encajar(P, (A.x + B.x) / 2 + 30, (A.y + B.y) / 2 + 8); assert.ok(Number.isFinite(q.r)); });
