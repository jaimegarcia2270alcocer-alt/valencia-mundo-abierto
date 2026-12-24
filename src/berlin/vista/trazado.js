// El plano entero de Berlín visto desde el dibujo: por dónde irán las calles y los patios aunque todavía no existan.
// Sirve para que un árbol o un patio no ocupen el sitio de una calle que se abrirá después.
import { TIPOS } from '../../simulacion/red.js';
import { plano } from '../simulacion/ciudad.js';

const HECHO = new WeakMap();
/** El plano con su índice por cuadros, que se calcula la primera vez que hace falta. */
export function trazado(mapa) { const Z = plano(mapa); if (!HECHO.has(Z)) { Z.indexar(); HECHO.set(Z, 1); } return Z; }
/** Metros desde el borde de la calle del plano más cercana (negativo si está encima). Lejos de todas, 40. */
export function alBorde(Z, x, y) { let m = 40; for (const t of Z.porTramo.get(Z.lugar(x, y)) ?? []) m = Math.min(m, Z.proyectar(t, x, y).d - TIPOS[t.tipo].medio); return m; }

/** Los huecos del interior de las manzanas. Cada uno sigue la suerte del solar que tiene delante. Mapa: número de solar → sus patios. */
export function patios(mapa, vedado) {
  const Z = trazado(mapa), [x0, y0, x1, y1] = mapa.limite, G = 60, C = new Map(), U = new Map(), R = new Map(), k = (x, y) => `${Math.floor(x / G)},${Math.floor(y / G)}`, pon = (M, q) => (M.get(k(q.x, q.y)) ?? M.set(k(q.x, q.y), []).get(k(q.x, q.y))).push(q); let id = 0;
  const cerca = (M, x, y) => { let d = 1e9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of M.get(k(x + i * G, y + j * G)) ?? []) d = Math.min(d, Math.hypot(p.x - x, p.y - y)); return d; };
  for (const p of Z.parcelas.values()) pon(C, p);
  for (const p of Z.parcelas.values()) for (const [u, v] of [[0, 25], [0, 46], [-13, 36]]) {
    const c = Math.cos(p.r), s = Math.sin(p.r), x = p.x + u * c - v * s, y = p.y + u * s + v * c; if (x < x0 || x > x1 || y < y0 || y > y1 || cerca(C, x, y) < 23.5 || cerca(U, x, y) < 20.5 || alBorde(Z, x, y) < 10 || vedado(Z, x, y)) continue;
    const q = { x, y, r: p.r, id: ++id, s: p.s, de: p.id, lejos: v > 30 }; pon(U, q); (R.get(p.id) ?? R.set(p.id, []).get(p.id)).push(q);
  }
  return R;
}
