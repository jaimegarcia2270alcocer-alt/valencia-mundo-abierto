// Lo que comparten las pruebas: el mapa, pasar semanas y levantar un pueblo.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAPITULOS, LOGROS, SOLO } from '../src/simulacion/avance.js';
import { Partida } from '../src/simulacion/partida.js';

export const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
export const pasar = (P, semanas) => { for (let i = 0; i < semanas; i++) { if (P.suceso) P.responder(0); P.avanzar(); } return P; };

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

/** Una ciudad pequeña con todo abierto y dinero. */
export function mayor(anyos = 0) { const P = Partida.nueva(mapa, 57); pueblo(P); pasar(P, 60); P.suceso = P.novedad = null; P.dinero = 90000; P.puntos = { desarrollo: 240, politica: 240, sociedad: 240 }; P.avance = anyos * 12; P.logros = LOGROS.map((l) => l.id); P.capitulos = CAPITULOS.map((c) => c.id); return P; }
