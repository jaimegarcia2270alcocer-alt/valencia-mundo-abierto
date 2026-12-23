// Ayudas de dibujo que comparten el tren, el puerto y el aeropuerto.
export { curva } from '../simulacion/vias.js';
export class Camino {
  constructor(l) { this.l = l; this.s = [0]; for (let i = 1; i < l.length; i++) this.s.push(this.s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); this.largo = this.s.at(-1); }
  /** Punto y dirección a d metros del principio. */
  en(d) { const { l, s } = this; d = Math.max(0, Math.min(this.largo - 0.01, d)); let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (s[m] <= d) a = m; else b = m; } const t = (d - s[a]) / (s[a + 1] - s[a]), g = Math.atan2(l[a + 1][1] - l[a][1], l[a + 1][0] - l[a][0]); return [l[a][0] + (l[a + 1][0] - l[a][0]) * t, l[a][1] + (l[a + 1][1] - l[a][1]) * t, g]; }
}

export const orto = (s, x, y, r) => { const c = Math.cos(r), q = Math.sin(r), en = (u, v) => [x + u * c - v * q, y + u * q + v * c]; return { caja(u0, v0, u1, v1, h0, h1, color, techo) { const p = [en(u0, v0), en(u1, v0), en(u1, v1), en(u0, v1)]; s.tinte(color).paredes([p], h0, h1); s.tinte(techo ?? color).tapa([p], h1); }, en }; };
