import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { dejarRecado, mirarRecados, recado, RECADOS } from '../src/simulacion/recados.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const ciudad = () => { const P = Partida.cargar(mapa, readFileSync(new URL('./ciudades/1973.txt', import.meta.url), 'utf8')); P.pob = 4000; P.suceso = null; P.semana += (6 - (P.semana % 4)) % 4; return P; };

test('cada recado está completo y su sitio se puede señalar', () => {
  const P = ciudad(); let hay = 0;
  for (const [k, R] of Object.entries(RECADOS)) {
    for (const c of ['icono', 'quien', 'titulo', 'pide', 'gracias', 'e', 'plazo']) assert.ok(R[c], `${k}: falta ${c}`);
    const q = R.sitio(P); if (!q) continue; hay++; assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), k);
    const a = { id: k, desde: P.luna(), x: q.x, y: q.y, p: q.id, n: q.n, foto: R.foto?.(P) }, [van, piden] = R.va(P, a); assert.ok(Number.isFinite(van) && piden > 0, k); assert.ok(R.texto(P, a).length < 190, `${k}: demasiado largo`);
  }
  assert.ok(hay >= 6, `solo salen ${hay}`);
});

test('viene uno, se puede dejar, y el siguiente no es el mismo', () => {
  const P = ciudad(); mirarRecados(P); const a = P.recados.act; assert.ok(a); const antes = P.grupos.vecinos; dejarRecado(P); assert.equal(P.recados.act, null); assert.equal(P.grupos.vecinos, antes, 'decir que no es gratis');
  P.recados.prox = 0; mirarRecados(P); assert.ok(P.recados.act && P.recados.act.id !== a.id);
});

test('cumplirlo paga una vez y deja algo en la calle; pasarse de plazo cuesta poco', () => {
  const P = ciudad(), casa = [...P.red.parcelas.values()].find((p) => p.z === 1 && p.n);
  P.recados.act = { id: 'primos', desde: P.luna(), x: casa.x, y: casa.y, p: casa.id, foto: P.pob }; const d = P.dinero; mirarRecados(P); assert.ok(P.recados.act, 'todavía no'); P.pob += 90; mirarRecados(P);
  assert.equal(P.recados.act, null); assert.equal(P.recados.hechos, 1); assert.ok(P.dinero > d); assert.equal(P.recados.huellas[casa.id], 'maceta');
  P.recados.act = { id: 'primos', desde: P.luna() - 40, x: 0, y: 0, foto: P.pob }; const v = P.grupos.vecinos; mirarRecados(P); assert.equal(P.recados.act, null); assert.ok(v - P.grupos.vecinos <= 1);
});

test('el recado se guarda con la partida y las viejas no se rompen', () => {
  const P = ciudad(); mirarRecados(P); const Q = Partida.cargar(mapa, P.guardar()); assert.deepEqual(Q.recados, P.recados); assert.ok(recado(Q));
  const d = JSON.parse(P.guardar()); delete d.s.recados; assert.equal(Partida.cargar(mapa, JSON.stringify(d)).recados.act, null);
});
