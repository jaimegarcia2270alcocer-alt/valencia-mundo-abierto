// Ayudas de dibujo que comparten el tren, el puerto y el aeropuerto.
/** Esquinas suavizadas y puntos cada pocos metros, para que el tren no gire de golpe. */
export function curva(pts, r = 90) {
  const l = [pts[0]];
  for (let i = 1; i + 1 < pts.length; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], A = Math.hypot(a[0] - b[0], a[1] - b[1]), C = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, A * 0.45, C * 0.45), p = [b[0] + ((a[0] - b[0]) / A) * k, b[1] + ((a[1] - b[1]) / A) * k], q = [b[0] + ((c[0] - b[0]) / C) * k, b[1] + ((c[1] - b[1]) / C) * k];
    for (let j = 0; j <= 6; j++) { const t = j / 6, u = 1 - t; l.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); }
  }
  l.push(pts.at(-1)); return l;
}
export class Camino {
  constructor(l) { this.l = l; this.s = [0]; for (let i = 1; i < l.length; i++) this.s.push(this.s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); this.largo = this.s.at(-1); }
  /** Punto y dirección a d metros del principio. */
  en(d) { const { l, s } = this; d = Math.max(0, Math.min(this.largo - 0.01, d)); let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (s[m] <= d) a = m; else b = m; } const t = (d - s[a]) / (s[a + 1] - s[a]), g = Math.atan2(l[a + 1][1] - l[a][1], l[a + 1][0] - l[a][0]); return [l[a][0] + (l[a + 1][0] - l[a][0]) * t, l[a][1] + (l[a + 1][1] - l[a][1]) * t, g]; }
}

export const orto = (s, x, y, r) => { const c = Math.cos(r), q = Math.sin(r), en = (u, v) => [x + u * c - v * q, y + u * q + v * c]; return { caja(u0, v0, u1, v1, h0, h1, color, techo) { const p = [en(u0, v0), en(u1, v0), en(u1, v1), en(u0, v1)]; s.tinte(color).paredes([p], h0, h1); s.tinte(techo ?? color).tapa([p], h1); }, en }; };
