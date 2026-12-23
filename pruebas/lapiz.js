// Un lápiz de verdad que además apunta la caja que ocupa cada pieza. Lo usan las pruebas de modelos de las dos ciudades.
import { Piezas } from '../src/vista/geometria.js';

export function lapiz() {
  const l = []; class Lapiz extends Piezas { vertice(x, y, h, ...m) { super.vertice(x, y, h, ...m); let c = this.c; if (!c) { this.k = (this.k ?? -1) + 1; if (this.k % 3 === 0) l.push(this.t = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); c = this.t; } if (c) { c[0] = Math.min(c[0], x); c[1] = Math.min(c[1], y); c[2] = Math.min(c[2], h); c[3] = Math.max(c[3], x); c[4] = Math.max(c[4], y); c[5] = Math.max(c[5], h); } } }
  for (const k of ['cuadro', 'barra', 'tapa', 'paredes']) { const f = Piezas.prototype[k]; Lapiz.prototype[k] = function (...a) { const mia = !this.c; if (mia) this.c = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; const r = f.apply(this, a); if (mia) { if (this.c[0] < 1e9) l.push(this.c); this.c = null; } return r; }; }
  return { l, Lapiz };
}
/** Grupos de piezas que se tocan entre sí pero no llegan al suelo. */
export function flotando(l, m = 0.3) {
  // une las piezas que se tocan, buscándolas por casillas de 2 m para no comparar todas con todas
  const padre = l.map((_, i) => i), raiz = (i) => { while (padre[i] !== i) i = padre[i] = padre[padre[i]]; return i; }, malla = new Map(), mal = [], grupos = new Map();
  l.forEach((a, i) => { for (let x = Math.floor((a[0] - m) / 2); x <= (a[3] + m) / 2; x++) for (let y = Math.floor((a[1] - m) / 2); y <= (a[4] + m) / 2; y++) { const k = x * 1000 + y, c = malla.get(k) ?? malla.set(k, []).get(k); for (const j of c) { const b = l[j]; if (a[0] < b[3] + m && b[0] < a[3] + m && a[1] < b[4] + m && b[1] < a[4] + m && a[2] < b[5] + m && b[2] < a[5] + m) { const p = raiz(i), q = raiz(j); if (p !== q) padre[p] = q; } } c.push(i); } });
  l.forEach((a, i) => { const r = raiz(i), g = grupos.get(r) ?? grupos.set(r, [0, 1e9, a]).get(r); g[0]++; g[1] = Math.min(g[1], a[2]); });
  for (const [n, bajo, a] of grupos.values()) if (bajo > 0.6) mal.push(`${n} piezas a ${bajo.toFixed(1)} m, en ${a.slice(0, 2).map((x) => x.toFixed(1))}`);
  return mal;
}
