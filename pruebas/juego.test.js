import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Coche } from '../src/coche.js';
import { Persona } from '../src/persona.js';
import { Mapa, SUELO, puntos } from '../src/mapa.js';
import { SALIDA, ZONAS } from '../src/salida.js';

const zona = JSON.parse(readFileSync(new URL('../public/datos/artes.json', import.meta.url)));
const mapa = new Mapa(zona);
const QUIETO = { gas: 0, freno: 0, giro: 0, mano: false };
const conducir = (coche, segundos, mando, cada = () => {}) => {
  for (let t = 0; t < segundos; t += 1 / 60) { coche.mover(1 / 60, { ...QUIETO, ...mando }); cada(coche); }
};
const dentro = (x, y, anillo) => {
  let si = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [ax, ay] = anillo[i], [bx, by] = anillo[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) si = !si;
  }
  return si;
};

test('se empieza sobre asfalto y a la altura de la calle', () => {
  const coche = new Coche(mapa, SALIDA.x, SALIDA.y, SALIDA.rumbo);
  assert.equal(coche.tipo, SUELO.ASFALTO);
  assert.ok(Math.abs(coche.h) < 0.1);
});

test('acelera, frena y da marcha atrás', () => {
  const coche = new Coche(mapa, SALIDA.x, SALIDA.y, SALIDA.rumbo);
  conducir(coche, 3, { gas: 1 });
  assert.ok(coche.avance > 15 && coche.avance < 45, `avance ${coche.avance}`);
  conducir(coche, 3, { freno: 1 });
  assert.ok(coche.avance < 0, `avance ${coche.avance}`);
});

test('la salida de la UPV está sobre asfalto', () => {
  const upv = JSON.parse(readFileSync(new URL('../public/datos/upv.json', import.meta.url))), s = ZONAS.upv.salida;
  const coche = new Coche(new Mapa(upv), s.x, s.y, s.rumbo);
  assert.equal(coche.tipo, SUELO.ASFALTO);
  conducir(coche, 4, { gas: 1 });
  assert.ok(coche.avance > 20, `avance ${coche.avance}`);
});

test('se pasa por encima y por debajo de un puente', () => {
  const [x, y] = [-76, 346];
  assert.ok(mapa.hayTablero(x, y));
  assert.equal(mapa.pisa(x, y, 0).h > -0.01, true);
  assert.ok(mapa.pisa(x, y, -5).h < -4);
});

test('los edificios frenan un coche lanzado contra él', () => {
  const lista = zona.edificios.filter((e) => !(e.s > 25) && e.h > 20);
  const anillos = zona.edificios.flatMap((e) => e.p.map((p) => puntos(p[0])));
  let atravesados = 0, probados = 0;
  for (let i = 0; i < lista.length; i += 3) {
    const anillo = puntos(lista[i].p[0][0]), base = lista[i].b / 10;
    const [a, b] = anillo, largo = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (largo < 6) continue;
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let n = [-(b[1] - a[1]) / largo, (b[0] - a[0]) / largo];
    if (dentro(m[0] + n[0], m[1] + n[1], anillo)) n = n.map((v) => -v);
    const x = m[0] + n[0] * 6, y = m[1] + n[1] * 6;
    if (anillos.some((r) => dentro(x, y, r)) || Math.abs(x) > 950 || Math.abs(y) > 740) continue;
    const coche = new Coche(mapa, x, y, Math.atan2(-n[1], -n[0]), base);
    if (Math.abs(coche.h - base) > 1) continue;
    coche.vx = -n[0] * 42; coche.vy = -n[1] * 42;
    probados++;
    let entro = false;
    conducir(coche, 1.5, { gas: 1 }, (c) => { entro ||= dentro(c.x, c.y, anillo); });
    if (entro) atravesados++;
  }
  assert.ok(probados > 120, `solo ${probados}`);
  assert.equal(atravesados, 0, `${atravesados} de ${probados}`);
});

test('no se sale de la zona ni se queda en un estado imposible', () => {
  let semilla = 7;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  for (let v = 0; v < 12; v++) {
    const calle = mapa.calleCerca(azar() * 1800 - 900, azar() * 1400 - 700);
    const coche = new Coche(mapa, calle.x, calle.y, calle.rumbo);
    for (let k = 0; k < 20; k++) {
      conducir(coche, 1.5, { gas: azar() < 0.85 ? 1 : 0, freno: azar() < 0.1 ? 1 : 0, giro: azar() * 2 - 1, mano: azar() < 0.15 });
      assert.ok(Number.isFinite(coche.x + coche.y + coche.h + coche.rumbo));
      assert.ok(Math.abs(coche.x) < 995 && Math.abs(coche.y) < 785 && coche.h > -5.5 && coche.h < 3);
    }
  }
});

test('a pie se anda, se salta y no se atraviesan paredes', () => {
  const p = new Persona(mapa, SALIDA.x, SALIDA.y, 0);
  const andar = (seg, m) => { for (let t = 0; t < seg; t += 1 / 60) p.mover(1 / 60, { x: 0, y: 0, correr: false, saltar: false, ...m }); };
  andar(2, { x: 0.1, y: 1 });
  assert.ok(p.y > SALIDA.y + 3 && p.velocidad < 3);
  p.mover(1 / 30, { x: 0, y: 0, correr: false, saltar: true });
  andar(0.2, {});
  assert.ok(p.h > 0.3, `altura ${p.h}`);
  andar(2, {});
  assert.ok(p.enSuelo && Math.abs(p.h) < 0.2);
  const m = zona.monumentos.museu, anillo = puntos(zona.edificios.find((e) => e.m === 'museu').p[0][0]);
  for (let a = 0; a < 6.28; a += 0.3) {
    const x = m[0] + Math.cos(a) * 160, y = m[1] + Math.sin(a) * 160;
    p.colocar(x, y, 0, mapa.relieveEn(x, y));
    andar(30, { x: -Math.cos(a), y: -Math.sin(a), correr: true });
    assert.equal(dentro(p.x, p.y, anillo), false);
  }
});
