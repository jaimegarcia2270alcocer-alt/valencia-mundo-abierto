// Herramienta para levantar piezas en coordenadas de un sitio: u a lo largo de la fachada, v hacia dentro (la calle queda en −v) y h desde el piso.
import { Piezas } from '../../vista/geometria.js';
export const azar = (n) => { const s = Math.sin(n * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); };
export const elige = (l, n) => l[Math.floor(azar(n) * l.length) % l.length];

export class Taller {
  constructor(capas, x, y, r, h, m = 1) { Object.assign(this, { c: capas, x, y, h0: h, m, k: Math.cos(r), s: Math.sin(r) }); }
  de(capa, color) { return (this.c[capa] ??= new Piezas()).tinte(color); }
  en(u, v, h) { return [this.x + u * this.k - v * this.s, this.y + u * this.s + v * this.k, this.h0 + h]; }
  no(u, v, h) { return [u * this.k - v * this.s, u * this.s + v * this.k, h]; }
  /** Pared de a hasta b vista desde la derecha del recorrido. piso y bah: metros por ventana. */
  cara(capa, color, a, b, h0, h1, piso = 3.2, bah = 2.8, h2 = h1) {
    const du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv), U = Math.max(1, Math.round(l / bah)) / 4, V = (h) => (h - h0) / (piso * 4), o = Math.floor(azar(this.m + a[0]) * 4) / 4;
    this.de(capa, color).cuadro(this.en(...a, h0), this.en(...b, h0), this.en(...b, h2), this.en(...a, h1), this.no(dv / l, -du / l, 0), [[o, 0], [o + U, 0], [o + U, V(h2)], [o, V(h1)]]);
  }
  /** Bloque. caras: la lámina de cada lado [calle, derecha, fondo, izquierda]; null no se dibuja. */
  caja(u0, v0, u1, v1, h0, h1, caras, color, { piso = 3.2, bah = 2.8, techo = 'liso', cTecho = color } = {}) {
    const e = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; (Array.isArray(caras) ? caras : [caras, caras, caras, caras]).forEach((c, i) => { if (c) { const m = c === 'piedra' || c === 'tablas' || c === 'ladrillo'; this.cara(c, color, e[i], e[(i + 1) % 4], h0, h1, m ? 2.6 : piso, m ? 2.6 : bah); } });
    if (techo) this.tapa(techo, cTecho, u0, v0, u1, v1, h1);
  }
  tapa(capa, color, u0, v0, u1, v1, h, e = .12) { this.de(capa, color).cuadro(this.en(u0, v0, h), this.en(u1, v0, h), this.en(u1, v1, h), this.en(u0, v1, h), [0, 0, 1], [[u0 * e, v0 * e], [u1 * e, v0 * e], [u1 * e, v1 * e], [u0 * e, v1 * e]]); }
  plano(capa, color, ...P) { const q = P.map((p) => this.en(...p)), x = q[1].map((v, i) => v - q[0][i]), y = q.at(-1).map((v, i) => v - q[0][i]); let n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...n) || 1, L = Math.hypot(...x) * .12, H = Math.hypot(...y) * .12, s = this.de(capa, color); n = n.map((v) => v / l); if (q.length === 4) s.cuadro(...q, n, [[0, 0], [L, 0], [L, H], [0, H]]); else q.forEach((p, i) => s.vertice(...p, n, [0, L, L / 2][i], [0, 0, H][i])); }
  /** Tejado de teja: 'dos' aguas con la cumbre a lo largo de la fachada, 'hastial' con la cumbre hacia dentro, 'cuatro' aguas. */
  tejado(u0, v0, u1, v1, h, alto, color = '#a8573c', tipo = 'dos', pared = 'liso', cPared = '#cfc4ae', vuelo = .55, capa = 'teja') {
    const a = u0 - vuelo, b = u1 + vuelo, c = v0 - vuelo, d = v1 + vuelo, m = (v0 + v1) / 2, w = (u0 + u1) / 2, H = h + alto, z = h - .12;
    if (tipo === 'dos') { this.plano(capa, color, [a, c, z], [b, c, z], [b, m, H], [a, m, H]); this.plano(capa, color, [b, d, z], [a, d, z], [a, m, H], [b, m, H]); this.plano(pared, cPared, [u1, v0, h], [u1, v1, h], [u1, m, H - .1]); this.plano(pared, cPared, [u0, v1, h], [u0, v0, h], [u0, m, H - .1]); }
    else if (tipo === 'hastial') { this.plano(capa, color, [a, d, z], [a, c, z], [w, c, H], [w, d, H]); this.plano(capa, color, [b, c, z], [b, d, z], [w, d, H], [w, c, H]); this.plano(pared, cPared, [u0, v0, h], [u1, v0, h], [w, v0, H - .1]); this.plano(pared, cPared, [u1, v1, h], [u0, v1, h], [w, v1, H - .1]); }
    else { const q = Math.min(b - a, d - c) * .5, L = b - a > d - c, p = L ? [a + q, m, H] : [w, c + q, H], r = L ? [b - q, m, H] : [w, d - q, H]; if (L) { this.plano(capa, color, [a, c, z], [b, c, z], r, p); this.plano(capa, color, [b, d, z], [a, d, z], p, r); this.plano(capa, color, [b, c, z], [b, d, z], r); this.plano(capa, color, [a, d, z], [a, c, z], p); } else { this.plano(capa, color, [b, c, z], [b, d, z], r, p); this.plano(capa, color, [a, d, z], [a, c, z], p, r); this.plano(capa, color, [a, c, z], [b, c, z], p); this.plano(capa, color, [b, d, z], [a, d, z], r); } }
  }
  barra(color, a, b, g, alto = g, capa = 'liso') { this.de(capa, color).barra(this.en(...a), this.en(...b), g, alto); }
  /** Tubo o cono de pie. */
  tubo(color, u, v, r0, r1, h0, h1, n = 12, capa = 'liso') { const s = this.de(capa, color), P = (a, r, h) => this.en(u + Math.cos(a) * r, v + Math.sin(a) * r, h), l = n * .0; void l; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, m = (a + b) / 2; s.cuadro(P(a, r0, h0), P(b, r0, h0), P(b, r1, h1), P(a, r1, h1), this.no(Math.cos(m), Math.sin(m), 0), [[i / n * 2, 0], [(i + 1) / n * 2, 0], [(i + 1) / n * 2, (h1 - h0) / 10], [i / n * 2, (h1 - h0) / 10]]); if (r1 > .02) { s.vertice(...P(a, r1, h1), [0, 0, 1]); s.vertice(...P(b, r1, h1), [0, 0, 1]); s.vertice(...this.en(u, v, h1), [0, 0, 1]); } } }
}
