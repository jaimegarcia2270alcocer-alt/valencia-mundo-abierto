// Las herramientas del carpintero: cajas, tubos, cabos, velas y el casco, que sale de su plano de formas.
// En un barco, u es el ancho (estribor en +), v el largo (la proa en +) y h la altura sobre la línea de carga.
import * as THREE from 'three';
import { Piezas } from '../../../vista/geometria.js';
import { CAPAS, METROS } from './material.js';

const PI2 = Math.PI * 2, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mez = (a, b, k) => a + (b - a) * k;
export const azar = (n) => { const s = Math.sin(n * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); };
const V = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export class Modelo {
  /** fino: 2 de cerca, 1 a media distancia, 0 de lejos. */
  constructor(fino = 2) { this.c = {}; this.fino = fino; this.luces = []; this.humos = []; }
  de(capa, color) { return (this.c[capa] ??= new Piezas()).tinte(color); }
  /** Cuadrilátero o triángulo cualquiera, con la lámina a escala. */
  plano(capa, color, ...P) {
    const n = uni(cruz(V(P[1], P[0]), V(P[2], P[0]))), a = uni(V(P[1], P[0])), b = cruz(n, a), [ex, ey] = METROS[capa], uv = P.map((p) => { const d = V(p, P[0]); return [(d[0] * a[0] + d[1] * a[1] + d[2] * a[2]) / ex, (d[0] * b[0] + d[1] * b[1] + d[2] * b[2]) / ey]; }), s = this.de(capa, color);
    if (P.length === 3) P.forEach((p, i) => s.vertice(...p, n, ...uv[i])); else s.cuadro(...P, n, uv); return this;
  }
  /** Como plano, pero con la lámina entera estirada: ventanas, puertas, banderas. */
  cromo(capa, color, a, b, c, d) { if (capa === 'portillo') return this.redondo(capa, color, a, b, c, d); this.de(capa, color).cuadro(a, b, c, d, uni(cruz(V(b, a), V(c, a)))); return this; }
  redondo(capa, color, a, b, c, d) { const n = uni(cruz(V(b, a), V(c, a))), s = this.de(capa, color), k = this.fino > 1 ? 10 : 6, P = (i) => { const w = (i / k) * PI2, x = .5 + Math.cos(w) * .44, y = .5 + Math.sin(w) * .44; return [[0, 1, 2].map((q) => mez(mez(a[q], b[q], x), mez(d[q], c[q], x), y)), x, y]; }; for (let i = 1; i + 1 < k; i++) for (const j of [0, i, i + 1]) { const [p, x, y] = P(j); s.vertice(...p, n, x, y); } return this; }
  caja(u0, v0, u1, v1, h0, h1, capa, color, { techo = capa, cTecho = color, base = false } = {}) {
    const e = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; if (capa) for (let i = 0; i < 4; i++) { const a = e[i], b = e[(i + 1) % 4]; this.plano(capa, color, [...a, h0], [...b, h0], [...b, h1], [...a, h1]); }
    if (techo) this.plano(techo, cTecho, [u0, v0, h1], [u1, v0, h1], [u1, v1, h1], [u0, v1, h1]); if (base) this.plano(capa, color, [u0, v1, h0], [u1, v1, h0], [u1, v0, h0], [u0, v0, h0]); return this;
  }
  barra(color, a, b, g, alto = g, capa = 'liso') { this.de(capa, color).barra(a, b, g, alto); return this; }
  /** Cabo o cable: dos láminas cruzadas, que a cualquier distancia parecen redondas y cuestan poco. */
  cabo(color, a, b, g = .05) { const d = uni(V(b, a)), x = uni(Math.abs(d[2]) > .9 ? [1, 0, 0] : cruz(d, [0, 0, 1])), y = cruz(d, x), s = this.de('liso', color); for (const [q, n] of this.fino ? [[x, y], [y, x]] : [[x, y]]) { const p = (o, k) => [o[0] + q[0] * k * g / 2, o[1] + q[1] * k * g / 2, o[2] + q[2] * k * g / 2]; s.cuadro(p(a, -1), p(b, -1), p(b, 1), p(a, 1), n); } return this; }
  /** Tubo de a hasta b, liso al tacto. */
  tubo(color, a, b, r0, r1 = r0, n = 8, capa = 'liso', tapa = true) {
    if (!this.fino) n = Math.min(n, 6); const d = uni(V(b, a)), x = uni(Math.abs(d[2]) > .9 ? [1, 0, 0] : cruz([0, 0, 1], d)), y = cruz(d, x), s = this.de(capa, color), L = Math.hypot(...V(b, a)), [ex, ey] = METROS[capa], N = (w) => [x[0] * Math.cos(w) + y[0] * Math.sin(w), x[1] * Math.cos(w) + y[1] * Math.sin(w), x[2] * Math.cos(w) + y[2] * Math.sin(w)], p = (o, m, r) => [o[0] + m[0] * r, o[1] + m[1] * r, o[2] + m[2] * r];
    for (let i = 0; i < n; i++) { const w = (i / n) * PI2, z = ((i + 1) / n) * PI2, A = N(w), B = N(z), U = (w * r0) / ex, W = (z * r0) / ex, q = [[a, A, r0, U, 0], [a, B, r0, W, 0], [b, B, r1, W, L / ey], [b, A, r1, U, L / ey]]; for (const j of [0, 1, 2, 0, 2, 3]) { const [o, m, r, h, k] = q[j]; s.vertice(...p(o, m, r), m, h, k); }
      if (tapa) for (const [o, r, e] of [[b, r1, 1], [a, r0, -1]]) if (r > .04) { const M = e > 0 ? [A, B] : [B, A], nn = [d[0] * e, d[1] * e, d[2] * e]; s.vertice(...o, nn); s.vertice(...p(o, M[0], r), nn); s.vertice(...p(o, M[1], r), nn); } } return this;
  }
  /** Pieza de torno de pie: perfil [radio, altura]. */
  torno(color, u, v, perfil, n = 10, capa = 'liso', ov = 1) { if (!this.fino) n = Math.min(6, n); const s = this.de(capa, color), [ex, ey] = METROS[capa]; for (let j = 0; j + 1 < perfil.length; j++) { const [r0, h0] = perfil[j], [r1, h1] = perfil[j + 1], l = Math.hypot(r1 - r0, h1 - h0) || 1, k = (h1 - h0) / l, z = (r0 - r1) / l; for (let i = 0; i < n; i++) { const q = [[i, r0, h0], [i + 1, r0, h0], [i + 1, r1, h1], [i, r1, h1]].map(([a, r, h]) => { const w = (a / n) * PI2; return [[u + Math.cos(w) * r, v + Math.sin(w) * r * ov, h], [Math.cos(w) * k, Math.sin(w) * k, z], (w * Math.max(r0, r1)) / ex, h / ey]; }); for (const m of [0, 1, 2, 0, 2, 3]) s.vertice(...q[m][0], q[m][1], q[m][2], q[m][3]); } } return this; }
  /** Rueda o anillo en el plano que mira a «eje». */
  rueda(color, c, r, g, eje = 'u', n = 14) { if (this.fino < 1) return this; for (let i = 0; i < n; i++) { const p = (w) => { const a = (w / n) * PI2, x = Math.cos(a) * r, y = Math.sin(a) * r; return eje === 'u' ? [c[0], c[1] + x, c[2] + y] : eje === 'v' ? [c[0] + x, c[1], c[2] + y] : [c[0] + x, c[1] + y, c[2]]; }; this.barra(color, p(i), p(i + 1), g); } return this; }
  /** Vela o lona tensa entre cuatro puntas, con panza. */
  vela(a, b, c, d, panza = .8, color = '#e4d9bf', capa = 'lona', n = 6) {
    if (this.fino < 2) n = this.fino ? 4 : 2; const N = uni(cruz(V(b, a), V(d, a))), [ex, ey] = METROS[capa], s = this.de(capa, color), P = (i, j) => { const x = i / n, y = j / n, o = Math.sin(Math.PI * lim(x * .92 + .04)) * Math.sin(Math.PI * lim(.1 + y * .85)) * panza; return [0, 1, 2].map((k) => mez(mez(a[k], b[k], x), mez(d[k], c[k], x), y) + N[k] * o); }, w = Math.hypot(...V(b, a)), l = Math.hypot(...V(d, a)), nor = (i, j) => uni(cruz(V(P(i + .3, j), P(i - .3, j)), V(P(i, j + .3), P(i, j - .3)))).map((q, k) => q || N[k]);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [x, y] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) s.vertice(...P(x, y), nor(x, y), ((x / n) * w) / ex, ((y / n) * l) / ey); return this;
  }
  /** Un marinero o un obrero. mira: hacia dónde; pose: 0 de pie, 1 trabajando agachado, 2 brazo en alto, 3 sentado y remando. */
  hombre(u, v, h, { ropa = '#33404e', bajo = '#3a352e', gorro = '#26282c', mira = 0, pose = 0 } = {}) {
    if (this.fino < 2) return this; const c = Math.cos(mira), s = Math.sin(mira), baja = pose === 3 ? .42 : 0, p = (a, b, z) => [u + a * c - b * s, v + a * s + b * c, h + z - baja], b = pose === 1 ? .34 : pose === 3 ? -.12 : 0, t = (col, A, B, r0, r1, n = 5) => this.tubo(col, p(...A), p(...B), r0, r1, n, 'liso', false);
    for (const l of [-.1, .1]) if (baja) { t(bajo, [l, 0, .84], [l, .4, .86], .1, .08); t(bajo, [l, .4, .86], [l, .5, baja], .075, .07); } else t(bajo, [l, 0, 0], [l, 0, .82], .075, .1); t(ropa, [0, 0, .78], [0, b, 1.38], .16, .2, 6); t(ropa, [0, b, 1.38], [0, b, 1.46], .2, .07, 6); const H = [[-.23, b, 1.36], [.23, b, 1.36]]; t(ropa, H[0], [-.27, b + (baja ? .5 : .22), pose === 1 ? .72 : baja ? 1.12 : .95], .06, .045, 4); t(ropa, H[1], pose === 2 ? [.4, b + .1, 1.95] : [.27, b + (baja ? .5 : .22), pose === 1 ? .72 : baja ? 1.12 : .95], .06, .045, 4); t('#c39a75', [0, b + .02, 1.45], [0, b + .03, 1.68], .085, .1, 6); this.tubo(gorro, p(0, b + .02, 1.64), p(0, b, 1.76), .13, .07, 6); return this;
  }
  /** Bandera que ondea. franjas: [color, parte de la altura], de abajo arriba, o una función propia. */
  bandera(p, largo, alto, franjas) { if (franjas.de === 'pie') { const n = franjas.length; franjas.forEach(([c], i) => { const s = this.de('tela', c), a = i / n, b = (i + 1) / n; for (let j = 0; j < 2; j++) { const x = a + (b - a) * j / 2, y = a + (b - a) * (j + 1) / 2; s.cuadro([p[0], p[1] - x * largo, p[2]], [p[0], p[1] - y * largo, p[2]], [p[0], p[1] - y * largo, p[2] + alto], [p[0], p[1] - x * largo, p[2] + alto], [-1, 0, 0], [[x, 0], [y, 0], [y, 1], [x, 1]]); } }); return this; } let h = p[2]; const t = franjas.reduce((s, f) => s + f[1], 0); for (const [c, k] of franjas) { const z = h + (alto * k) / t; const s = this.de('tela', c), n = this.fino ? 5 : 1; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; s.cuadro([p[0], p[1] - a * largo, h], [p[0], p[1] - b * largo, h], [p[0], p[1] - b * largo, z], [p[0], p[1] - a * largo, z], [-1, 0, 0], [[a, 0], [b, 0], [b, 1], [a, 1]]); } h = z; } return this; }
  luz(u, v, h, c = 0) { this.luces.push([u, v, h, c]); return this; }

  geometria() {
    let n = 0, i = 0; const L = Object.entries(this.c).filter(([, s]) => s.pos.length); for (const [, s] of L) n += s.pos.length / 3; const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4), g = new THREE.BufferGeometry();
    for (const [k, s] of L) { pos.set(s.pos, i * 3); uv.set(s.uv, i * 2); const N = s.pos.length / 3; for (let j = 0; j < N; j++, i++) { for (let q = 0; q < 3; q++) { nor[i * 4 + q] = Math.round(lim(s.nor[j * 3 + q], -1, 1) * 127); col[i * 4 + q] = Math.round(Math.sqrt(Math.min(1, s.col[j * 3 + q])) * 255); } col[i * 4 + 3] = CAPAS[k]; } }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.luces = this.luces; g.userData.humos = this.humos; return g;
  }
}

/** El plano de formas. Medidas en metros:
 *  L eslora, B manga, T calado, f francobordo en el centro, sa y sf arrufo a popa y a proa.
 *  proa: { tipo: recta | clipper | lanzada | espolon | bulbo, lanza }. popa: { tipo: boveda | espejo | crucero, vuelo, espejo: parte de la manga }.
 *  le y lr: qué parte de la eslora se afila a proa y a popa. m0, zb: fondo plano y alto del pantoque. */
export class Formas {
  constructor(d) { Object.assign(this, { L: 40, B: 7, T: 3, f: 1.8, sa: .7, sf: 1.4, le: .3, lr: .3, m0: .8, zb: 1.2, afina: .5, pf: 1.7, quilla: .25, cierra: 0, proa: { tipo: 'recta', lanza: 0 }, popa: { tipo: 'boveda', vuelo: 2.5 } }, d); this.b = this.B / 2; }
  /** Altura de la cubierta principal. */
  zd(v) { const k = (2 * v) / this.L; return this.f + (k > 0 ? this.sf * k ** 2.2 : this.sa * (-k) ** 2.2); }
  s(z) { return lim((z + this.T) / (this.f + this.T), 0, 1.6); }
  /** Perfil de la roda y del codaste a cada altura. */
  roda(z) { const { L, T, proa: p } = this, s = this.s(z), r = Math.min(T * .8, 2.6), pie = z < -T + r ? r * (1 - Math.sqrt(Math.max(0, 1 - (1 - (z + T) / r) ** 2))) : 0; let v = L / 2; if (p.tipo === 'clipper') v += p.lanza * (Math.max(0, s) ** 2.2 - 1); else if (p.tipo === 'lanzada' || p.tipo === 'bulbo') v += p.lanza * (Math.min(1.3, s) - 1); else if (p.tipo === 'espolon') v += p.lanza * (Math.exp(-(((z + T * .45) / (T * .5)) ** 2)) - 1) - Math.max(0, z) * .06; if (p.tipo === 'bulbo') v += p.bulbo * Math.exp(-(((z + T * .62) / (T * .34)) ** 2)); return v - pie * .9; }
  codaste(z) { const { L, T, f, popa: p } = this, a = -L / 2; if (p.tipo === 'crucero') { const k = lim((z + T) / (T * 1.05)); return a + p.vuelo * (1 - k) ** 1.6; } if (p.tipo === 'espejo') return a + p.vuelo * lim(1 - (z + T * .3) / (f + T * .3)) ** 1.1; const z0 = -T * .12, k = lim((z - z0) / (f - z0)); return a + p.vuelo * (1 - k) ** 1.9; }
  /** Media manga a una distancia v y altura z. */
  y(v, z) {
    const { L, b, T, popa: p } = this, s = this.s(z), hondo = 1 - Math.min(1, s), A = this.codaste(z), Z = this.roda(z), e = lim((Z - v) / (L * this.le * (1 + this.afina * hondo))), r = lim((v - A) / (L * this.lr * (1 + this.afina * 1.3 * hondo)));
    const fuera = lim((z + T * .15) / (this.f + T * .15)), w = p.tipo === 'espejo' ? p.espejo * fuera ** .5 : 0, q = p.tipo === 'espejo' ? 1 : mez(1, .5, fuera ** .6); // bajo el agua la popa es de cuña; arriba, redonda
    const F = 1 - (1 - e) ** this.pf, R = w + (1 - w) * (1 - (1 - r) ** 2) ** q, k = lim((z + T) / this.zb), m = this.m0 + (1 - this.m0) * Math.sqrt(Math.max(0, 1 - (1 - k) ** 2)); return Math.max(this.quilla * .5, b * m * F * R * (1 - this.cierra * Math.max(0, s - .55) ** 2)) * (e <= 0 ? .2 : 1);
  }
  punto(v0, v1, k, z) { const a = Math.max(v0, this.codaste(z)), b = Math.min(v1, this.roda(z)), v = a + (b - a) * k; return [this.y(v, z), v, z]; }
}
const columnas = (n) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return mez(k, .5 - .5 * Math.cos(Math.PI * k), .72); });
/** Una franja de forro entre dos alturas, a babor y estribor. lo y hi: funciones de v. */
export function franja(m, F, { v0 = -1e3, v1 = 1e3, lo, hi, n = 30, filas = 4, capa = 'chapa', color, dentro = 0, lados = [1, -1], hasta = 1 }) {
  const K = columnas([8, 16, n][m.fino]), M = Math.max(1, m.fino === 2 ? filas : Math.ceil(filas / 2)), s = m.de(capa, color), [ex, ey] = METROS[capa], P = (k, j) => { let v = mez(Math.max(v0, -F.L / 2), Math.min(v1, F.L / 2), k), z = 0; for (let i = 0; i < 3; i++) { z = mez(lo(v), hi(v), j); v = F.punto(v0, v1, k, z)[1]; } return [F.y(v, z) - dentro, v, z]; }, d = 4e-3;
  const G = K.map((k) => Array.from({ length: M + 1 }, (_, j) => { const q = j / M, p = P(k, q), a = V(P(Math.min(1, k + d), q), P(Math.max(0, k - d), q)), b = V(P(k, Math.min(1, q + .02)), P(k, Math.max(0, q - .02))); let N = uni(cruz(a, b)); if (!Number.isFinite(N[0]) || Math.hypot(...N) < .5) N = [1, 0, 0]; return { p, n: N }; }));
  for (let i = 0; i + 1 < K.length; i++) { if (K[i] >= hasta) break; for (let j = 0; j < M; j++) { const q = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], g = dentro > 0 ? -1 : 1; for (const l of lados) for (const w of l * g > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const { p, n: N } = q[w]; s.vertice(p[0] * l, p[1], p[2], [N[0] * l * g, N[1] * g, N[2] * g], p[1] / ex, p[2] / ey); } } }
  return P;
}
/** Cubierta entre dos puntos, con su brusca (algo más alta en el centro). alza: cuánto sube sobre la principal. */
export function cubierta(m, F, { v0 = -1e3, v1 = 1e3, alza = 0, color = '#a98a5e', capa = 'cubierta', n = 22, entra = .05, brusca = .02 }) {
  const K = columnas([5, 10, n][m.fino]), s = m.de(capa, color), [ex, ey] = METROS[capa], L = K.map((k) => { let v = mez(Math.max(v0, -F.L / 2), Math.min(v1, F.L / 2), k), z = 0; for (let i = 0; i < 3; i++) { z = F.zd(v) + alza; v = F.punto(v0, v1, k, z)[1]; } return [Math.max(0, F.y(v, z) - entra), v, z]; }), up = [0, 0, 1];
  for (let i = 0; i + 1 < L.length; i++) { const [a, va, za] = L[i], [b, vb, zb] = L[i + 1], ca = za + a * 2 * brusca, cb = zb + b * 2 * brusca; for (const l of [-1, 1]) { const q = l > 0 ? [[0, va, ca], [a, va, za], [b, vb, zb], [0, vb, cb]] : [[-a, va, za], [0, va, ca], [0, vb, cb], [-b, vb, zb]]; s.cuadro(...q, up, q.map((p) => [p[0] / ex, p[1] / ey])); } }
}
/** Mamparo de lado a lado que cierra un castillo o una toldilla. mira: 1 a proa, −1 a popa. */
export function mamparo(m, F, v, h0, h1, mira, color, capa = 'panel') { const z0 = F.zd(v) + h0, z1 = F.zd(v) + h1, a = F.y(v, z0) - .03, b = F.y(v, z1) - .03; if (mira > 0) m.plano(capa, color, [a, v, z0], [-a, v, z0], [-b, v, z1], [b, v, z1]); else m.plano(capa, color, [-a, v, z0], [a, v, z0], [b, v, z1], [-b, v, z1]); }
/** Barandilla por el canto de una cubierta. */
export function barandilla(m, F, v0, v1, alza, { color = '#e8e4d8', alto = 1, entra = .12, paso = 1.6, hilos = 3, cierra = 0 } = {}) {
  if (m.fino < 1) return; if (m.fino < 2) { paso *= 2.4; hilos = 1; } const p = (v, l) => { const z = F.zd(v) + alza, w = Math.max(F.codaste(z) + .15, Math.min(F.roda(z) - .15, v)); return [Math.max(.02, F.y(w, z) - entra) * l, w, z]; }, n = Math.max(1, Math.round((v1 - v0) / paso));
  for (const l of [-1, 1]) for (let i = 0; i <= n; i++) { const a = p(mez(v0, v1, i / n), l); m.cabo(color, a, [a[0], a[1], a[2] + alto], .07); if (i < n) { const b = p(mez(v0, v1, (i + 1) / n), l); for (let j = 1; j <= hilos; j++) { const z = (alto * j) / hilos; m.cabo(color, [a[0], a[1], a[2] + z], [b[0], b[1], b[2] + z], j === hilos ? .07 : .035); } } }
  if (cierra) { const v = cierra < 0 ? v0 : v1, a = p(v, -1), b = p(v, 1); for (let j = 1; j <= hilos; j++) m.cabo(color, [a[0], a[1], a[2] + (alto * j) / hilos], [b[0], b[1], b[2] + (alto * j) / hilos], .05); }
}
/** Casco entero de una vez. c: colores { viva, muerta, cinta, regala, dentro, cubierta }. partes: castillos y toldillas [{ v0, v1, alza }]. borda: alto de la amurada donde no hay parte. */
export function casco(m, F, { c, capa = 'chapa', bt = .35, partes = [], borda = .9, suelo = 'cubierta', raya = 0 }) {
  const f0 = () => -F.T, fb = () => bt, zd = (v) => F.zd(v); franja(m, F, { lo: f0, hi: fb, filas: 6, capa, color: c.viva });
  { const s = m.de(capa, c.viva), K = columnas([6, 12, 24][m.fino]), [ex, ey] = METROS[capa]; for (let i = 0; i + 1 < K.length; i++) { const a = F.punto(-1e3, 1e3, K[i], -F.T), b = F.punto(-1e3, 1e3, K[i + 1], -F.T), q = [[-a[0], b[1] - (b[1] - a[1]), a[2]], [-b[0], b[1], b[2]], [b[0], b[1], b[2]], [a[0], a[1], a[2]]]; s.cuadro(...q, [0, 0, -1], q.map((p) => [p[1] / ex, p[0] / ey])); } }
  let lo = fb; if (c.cinta) { franja(m, F, { lo: fb, hi: () => bt + .16, filas: 1, capa: 'liso', color: c.cinta }); lo = () => bt + .16; }
  if (raya) { franja(m, F, { lo, hi: (v) => zd(v) - raya, filas: 4, capa, color: c.muerta }); franja(m, F, { lo: (v) => zd(v) - raya, hi: zd, filas: 1, capa, color: c.raya }); } else franja(m, F, { lo, hi: zd, filas: 5, capa, color: c.muerta });
  if (F.popa.tipo === 'espejo') { const n = 6, s = m.de(capa, c.espejo ?? c.muerta), z0 = -F.T * .15; for (let j = 0; j < n; j++) { const p = (k) => { const z = mez(z0, zd(-F.L / 2) + (partes.find((q) => q.v0 < -F.L / 3)?.alza ?? borda), k), v = F.codaste(z) + .02; return [F.y(v, z), v, z]; }, a = p(j / n), b = p((j + 1) / n), q = [[-a[0], a[1], a[2]], a, b, [-b[0], b[1], b[2]]]; s.cuadro(...q, [0, -.96, -.28], q.map((w) => [w[0] / 4, w[2] / 4])); } }
  const orden = [...partes].sort((a, b) => a.v0 - b.v0), huecos = []; let v = -1e3; for (const p of orden) { if (p.v0 > v + .1) huecos.push([v, p.v0]); v = p.v1; } if (v < 1e3) huecos.push([v, 1e3]);
  const largo = (a, b) => Math.max(4, Math.round((24 * (Math.min(b, F.L / 2) - Math.max(a, -F.L / 2))) / F.L));
  for (const [a, b] of huecos) { cubierta(m, F, { v0: a, v1: b, color: c.cubierta, capa: suelo, n: largo(a, b) }); if (borda) { franja(m, F, { v0: a, v1: b, lo: zd, hi: (q) => zd(q) + borda, filas: 1, capa, color: c.borda ?? c.muerta, n: largo(a, b) }); if (m.fino > 1) franja(m, F, { v0: a, v1: b, lo: zd, hi: (q) => zd(q) + borda, filas: 1, capa: 'panel', color: c.dentro ?? '#d8cfb8', n: largo(a, b), dentro: .09 }); if (m.fino) regala(m, F, a, b, borda, c.regala ?? '#6b4a30', largo(a, b)); } }
  for (const p of orden) { franja(m, F, { v0: p.v0, v1: p.v1, lo: zd, hi: (q) => zd(q) + p.alza, filas: 2, capa, color: p.color ?? c.alta ?? c.muerta, n: largo(p.v0, p.v1) }); cubierta(m, F, { v0: p.v0, v1: p.v1, alza: p.alza, color: c.cubierta, capa: suelo, n: largo(p.v0, p.v1) }); if (p.v0 > -F.L / 2) mamparo(m, F, p.v0, 0, p.alza, -1, p.frente ?? '#e6dfcc'); if (p.v1 < F.L / 2) mamparo(m, F, p.v1, 0, p.alza, 1, p.frente ?? '#e6dfcc'); if (m.fino) regala(m, F, p.v0, p.v1, p.alza, c.regala ?? '#6b4a30', largo(p.v0, p.v1)); if (p.tapa) franja(m, F, { v0: p.v0, v1: p.v1, lo: (q) => zd(q) + p.alza, hi: (q) => zd(q) + p.alza + p.tapa, filas: 1, capa, color: p.color ?? c.muerta, n: largo(p.v0, p.v1) }); }
}
/** Tapa de regala: el listón que remata la borda. */
export function regala(m, F, v0, v1, alza, color, n) { const K = columnas(m.fino > 1 ? n : Math.ceil(n / 2)), s = m.de('liso', color), P = K.map((k) => { let v = mez(Math.max(v0, -F.L / 2), Math.min(v1, F.L / 2), k), z = 0; for (let i = 0; i < 3; i++) { z = F.zd(v) + alza; v = F.punto(v0, v1, k, z)[1]; } return [F.y(v, z), v, z]; }); for (let i = 0; i + 1 < P.length; i++) for (const l of [-1, 1]) { const [a, b] = [P[i], P[i + 1]], q = [[Math.max(0, a[0] - .16), a], [a[0] + .06, a], [b[0] + .06, b], [Math.max(0, b[0] - .16), b]].map(([x, p]) => [x * l, p[1], p[2] + .06]); if (l < 0) q.reverse(); s.cuadro(...q, [0, 0, 1]); } }
/** Ojos de buey a los dos costados. */
export function portillos(m, F, lista, z, r = .19) { if (m.fino < 1) return; for (const v of lista) for (const l of [-1, 1]) { const h = F.zd(v) + z, y = F.y(v, h) + .035, y2 = F.y(v + r, h) + .035, y0 = F.y(v - r, h) + .035, a = [y0 * l, v - r, h - r], b = [y2 * l, v + r, h - r], c = [y2 * l, v + r, h + r], d = [y0 * l, v - r, h + r]; if (l > 0) m.cromo('portillo', '#ffffff', a, b, c, d); else m.cromo('portillo', '#ffffff', b, a, d, c); } }
