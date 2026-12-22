// Calles a distinta altura: puentes, pasos elevados y túneles.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { pasar } from './ayuda.js';
import { calcularTrafico, flujo } from '../src/simulacion/trafico.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
/** Campo abierto al sur, sin nada: una avenida cortada por otra. */
function cruce(tipo = 2) {
  const P = Partida.nueva(mapa, 57); P.libre = true; P.dinero = 1e6; P.red.abierto = true;
  const x = -4600, y = -2600, ok = (r) => assert.ok(r.ok, r.motivo);
  ok(P.calle(x - 300, y, x + 300, y, tipo)); ok(P.calle(x, y - 300, x, y + 300, 1));
  return { P, x, y, n: P.red.nodos.get(P.red.ajustar(x, y).nodo) };
}
const altos = (P) => [...P.red.tramos.values()].filter((t) => t.alto);

test('Un puente pasa por encima sin crear cruce, y una calle normal sí lo crea', () => {
  const { P, x, y } = cruce(), nodos = P.red.nodos.size;
  const r = P.calles([{ x: x - 250, y: y - 150 }, { x: x - 250, y: y + 150 }], 1, 1); assert.ok(r.ok, r.motivo);
  assert.equal(P.red.nodos.size, nodos + 2); assert.equal(altos(P).length, 1);
  const s = P.calle(x + 200, y - 150, x + 200, y + 150, 1); assert.ok(s.ok, s.motivo); assert.equal(P.red.nodos.size, nodos + 5);
});

test('El túnel no quita sitio más que en las bocas, y el puente sí', () => {
  const { P, x, y } = cruce(), en = () => [...P.red.parcelas.values()].filter((p) => Math.abs(p.x - x) < 330 && Math.abs(p.y - y) < 330).length, antes = en();
  const t = P.calles([{ x: x - 150, y: y - 170 }, { x: x - 150, y: y + 170 }], 1, -1); assert.ok(t.ok, t.motivo); const conTunel = en();
  assert.ok(altos(P)[0].huella.length === 2); assert.ok(conTunel <= antes);
  P.demolerCalle(altos(P)[0]); const p = P.calles([{ x: x - 150, y: y - 170 }, { x: x - 150, y: y + 170 }], 1, 1); assert.ok(p.ok, p.motivo); assert.ok(en() < conTunel);
});

test('Las rampas que no caben o chocan se rechazan con un motivo', () => {
  const { P, x, y } = cruce();
  assert.match(P.estudiarCalle([{ x: x + 120, y: y + 60 }, { x: x + 120, y: y + 100 }], 1, 1).motivo, /hacen falta/);
  assert.match(P.estudiarCalle([{ x: x + 120, y: y - 30 }, { x: x + 120, y: y + 200 }], 1, 1).motivo, /rampa/);
  assert.match(P.estudiarCalle([{ x: x + 120, y: y - 100 }, { x: x + 120, y: y + 100 }], 0, 1).motivo, /camino/i);
  P.libre = false; P.logros = []; assert.match(P.estudiarCalle([{ x: x + 120, y: y - 100 }, { x: x + 120, y: y + 100 }], 1, 1).motivo, /Todavía/);
});

test('Paso elevado y subterráneo en un cruce: descargan el cruce y se guardan bien', () => {
  for (const nivel of [1, -1]) for (const tipo of [2, 3]) {
    const { P, n } = cruce(tipo), parcelas = P.red.parcelas.size; assert.equal(P.paso(n, nivel), ''); assert.equal(altos(P).length, 1); assert.ok(P.red.parcelas.size > parcelas - 8);
    const Q = Partida.cargar(mapa, P.guardar()); assert.equal(altos(Q).length, 1); assert.deepEqual(altos(Q)[0].perfil, altos(P)[0].perfil); assert.equal(Q.red.parcelas.size, P.red.parcelas.size);
    assert.notEqual(P.paso(n, nivel), '');
  }
  const { P, n } = cruce(1); assert.match(P.paso(n, 1), /avenida/);
});

test('Los coches eligen el paso cuando el cruce se llena', () => {
  const { P, x, y, n } = cruce(2); assert.equal(P.paso(n, -1), '');
  const de = P.red.ajustar(x - 300, y).nodo, a = P.red.ajustar(x + 300, y).nodo, abajo = altos(P)[0], r = P.red.rutas(de, (t) => t.largo / 10 + (t.cruce ?? 1) * 5);
  calcularTrafico(P); const s = P.red.rutas(de, (t) => t.largo / 10 + t.cruce * 5); const vias = []; for (let k = a; k !== de;) { const t = s.desde.get(k); vias.push(t.id); k = t.a === k ? t.b : t.a; }
  assert.ok(r.dist.get(a) && vias.includes(abajo.id)); assert.ok(flujo(abajo) >= 0);
});

test('Un segundo nivel pasa por encima del primero, y del puente se puede bajar', () => {
  const { P, x, y } = cruce(1);
  const r = P.calles([{ x: x + 150, y: y - 280 }, { x: x + 150, y: y + 280 }], 1, 1); assert.ok(r.ok, r.motivo);
  const s = P.calles([{ x: x + 20, y: y + 120 }, { x: x + 330, y: y + 120 }], 1, 2); assert.ok(s.ok, s.motivo); assert.equal(altos(P).length, 2);
  const b = P.calle(x + 150, y - 60, x + 290, y - 60, 1); assert.ok(b.ok, b.motivo); assert.equal([...P.red.nodos.values()].filter((q) => q.nivel === 1).length, 1);
  assert.equal(altos(P).length, 4); P.red.abierto = false; pasar(P, 8);
});

test('Una curva elevada va toda por arriba y solo baja en las puntas', () => {
  const { P, x, y } = cruce(1), a = P.red.ajustar(x - 300, y), arco = P.red.arco(a, x - 60, y + 240, 1), r = P.calles(arco.puntos, 1, 1); assert.ok(r.ok, r.motivo);
  const l = altos(P); assert.ok(l.length >= 2); const N = l.flatMap((t) => [t.a, t.b]).map((i) => P.red.nodos.get(i).nivel ?? 0); assert.equal(N.filter((v) => !v).length, 2);
});
