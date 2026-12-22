// Lo que comparten las pruebas: el mapa, pasar semanas y levantar un pueblo.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';

export const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
export const pasar = (P, semanas) => { for (let i = 0; i < semanas && !P.fin; i++) { if (P.suceso) P.responder(0); P.avanzar(); } return P; };

export const lista = (P) => [...P.red.parcelas.values()], tipo = (P, p) => P.red.tramos.get(p.t).tipo;

/** Unas calles, luz y suelo para casas, como haría quien empieza. */
export function calles(P) {
  P.dinero = 9000;
  let a = P.red.ajustar(-2035, -420);
  for (const [x, y] of [[-2095, -240], [-2280, -200], [-2310, -40], [-2130, 0]]) { const f = P.red.guiar(a, x, y), r = P.calle(a.x, a.y, f.x, f.y, 1); assert.ok(r.ok, r.motivo); a = P.red.ajustar(r.b.x, r.b.y, 5); }
}
export function pueblo(P, d = 1, e = 1) {
  calles(P);
  for (const k of ['caseta', 'caseta', 'pozo']) assert.ok(P.servicio(lista(P).filter((p) => !P.pegaServicio(p, k)).at(-1), k));
  const l = lista(P).filter((p) => !p.z && !p.f && tipo(P, p));
  l.forEach((p, i) => P.zonificar(p, 1, typeof d === 'function' ? d(i) : d, e));
  return l;
}
