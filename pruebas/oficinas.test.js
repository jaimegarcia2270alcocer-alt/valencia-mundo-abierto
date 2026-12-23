import test from 'node:test';
import assert from 'node:assert/strict';
import { Partida } from '../src/simulacion/partida.js';
import { abrirRuta, cerrarVuelos, huecos, pegaRuta } from '../src/simulacion/aerolineas.js';
import { cerrarExpats, metaExpats, tratoExpats } from '../src/simulacion/expats.js';
import { quierenDespacho } from '../src/simulacion/economia.js';
import { lista, mapa, pasar, pueblo } from './ayuda.js';

const ciudad = () => { const P = Partida.nueva(mapa, 5); pueblo(P); return pasar(P, 60); };

const enAnyo = (P, a) => { P.anyo = () => a; return P; };
test('las oficinas dan empleo, pagan impuestos y con el teletrabajo hacen falta menos', () => {
  const P = ciudad(); P.libre = true; const l = lista(P).filter((p) => p.z === 1).slice(0, 4); for (const p of l) Object.assign(p, { z: 0, n: 0, o: 0, obra: 0 });
  P.dinero = 9000; for (const p of l) { assert.ok(P.zonificar(p, 6, 2)); Object.assign(p, { n: 2, o: 60 }); }
  pasar(P, 5);
  assert.ok(P.cuenta.oficina >= l.length * 70); enAnyo(P, 2015); P.enCasa = 0; const antes = quierenDespacho(P); P.enCasa = 0.3; assert.ok(quierenDespacho(P) < antes * 0.8);
});
test('las rutas piden aeropuerto, puertas libres y política, y traen gente', () => {
  const P = enAnyo(ciudad(), 1975); P.libre = true; P.pob = 12000; P.influencia = 100; assert.match(pegaRuta(P, 'madrid', 'levante'), /ampliar|aeropuerto/);
  P.hechos.push('aeropuerto'); assert.equal(huecos(P), 2); assert.equal(abrirRuta(P, 'madrid', 'levante'), ''); assert.ok(P.vuelos.gente > 10); assert.equal(P.influencia, 95);
  assert.equal(abrirRuta(P, 'palma', 'sol'), ''); assert.match(pegaRuta(P, 'paris', 'sol'), /ampliar/); assert.match(pegaRuta(P, 'madrid', 'barata'), /no existe/);
  const t = P.mod('turismo', 0); P.vuelos.rutas = {}; cerrarVuelos(P); assert.ok(P.mod('turismo', 0) < t);
});
test('antes de 1998 no hay vecinos con sueldo de fuera; después vienen si se vive bien', () => {
  const P = ciudad(); P.pob = 20000; P.cuenta.gente = [8000, 7000, 5000]; P.calidad = 65; P.orden.crimen = 5; P.hechos.push('aeropuerto', 'internacional', 'terminal');
  enAnyo(P, 1985); assert.equal(metaExpats(P), 0); enAnyo(P, 2016); const n = metaExpats(P); assert.ok(n > 300, n); P.influencia = 50; tratoExpats(P, 2); assert.ok(metaExpats(P) < n); for (let i = 0; i < 24; i++) cerrarExpats(P); assert.ok(P.expats.n > 100 && P.expats.alquiler > 0);
});
