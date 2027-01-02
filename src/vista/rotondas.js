// Dibuja las rotondas: anillo con sus marcas, isletas en cada entrada, señales y lo que va en el centro.
import { TIPOS } from '../simulacion/red.js';
import { centroDe } from '../simulacion/rotondas.js';

const T2 = Math.PI * 2, BORDILLO = '#e3dccb', LADRILLO = '#a8654c', CESPED = '#7fae4c', CESPED2 = '#6b9a3f', PIEDRA = '#d9cdb2', AGUA = '#5fb0c4', ESPUMA = '#e9f6f8';
const pt = (x, y, r, a, h) => [x + r * Math.cos(a), y + r * Math.sin(a), h];

/** Anillo plano, o en cuesta si se dan dos alturas. */
export function corona(s, x, y, r0, r1, h, n = 40, h0 = h, a0 = 0, a1 = T2) {
  const m = Math.hypot(r1 - r0, h0 - h) || 1, k = (h0 - h) / m, z = (r1 - r0) / m;
  for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n, c = (a + b) / 2; s.cuadro(pt(x, y, r0, a, h0), pt(x, y, r1, a, h), pt(x, y, r1, b, h), pt(x, y, r0, b, h0), [Math.cos(c) * k, Math.sin(c) * k, z]); }
}
/** Pared redonda que mira hacia fuera, o un cono si cambian los radios. */
export function tubo(s, x, y, r, h0, h1, n = 24, r1 = r) {
  for (let i = 0; i < n; i++) { const a = (i / n) * T2, b = ((i + 1) / n) * T2, c = (a + b) / 2; s.cuadro(pt(x, y, r, a, h0), pt(x, y, r, b, h0), pt(x, y, r1, b, h1), pt(x, y, r1, a, h1), [Math.cos(c), Math.sin(c), 0]); }
}
export const pila = (s, x, y, r, h0, h1, n = 20) => { tubo(s, x, y, r, h0, h1, n); corona(s, x, y, 0, r, h1, n); };
const caja = (s, x, y, a, b, h0, h1, g = 0) => { const c = Math.cos(g), n = Math.sin(g), p = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + u * c - v * n, y + u * n + v * c]); s.paredes([p], h0, h1); s.tapa([p], h1); };

/** Lo que va en el centro. k es la escala según el jardín que hay; z, la altura del césped. */
const CENTRO = {
  jardin(s, x, y, R, z, k, A) { for (let i = 0; i < 3; i++) A(i * 2.094, R > 5 ? 2 : 0.9, R > 5 ? 7.5 - i * 0.8 : 3.6, R > 5 ? 'palmera' : 'naranjo'); },
  naranjos(s, x, y, R, z, k, A) { const n = R > 8 ? 9 : R > 5 ? 6 : 4; for (let i = 0; i < n; i++) A((i / n) * T2, R * 0.62, 3.6, 'naranjo'); if (R > 5) A(0, 0, 4.2, 'naranjo'); },
  palmeras(s, x, y, R, z, k, A) { const n = R > 8 ? 7 : R > 5 ? 5 : 3; for (let i = 0; i < n; i++) A((i / n) * T2 + 0.3, R * 0.55, 7 + (i % 3) * 1.1, 'palmera'); if (R > 5) A(0, 0, 9.5, 'palmera'); },
  azulejo(s, x, y, R, z, k) {
    s.tinte(PIEDRA); pila(s, x, y, 2.4 * k, z - 0.3, z + 0.3, 6); const e = 1.25 * k, H = 3.6 * k;
    for (let i = 0; i < 3; i++) { const a = i * 2.094, q = (u, h, f = e * 0.6) => [x + Math.cos(a) * f - Math.sin(a) * u, y + Math.sin(a) * f + Math.cos(a) * u, z + 0.3 + h], N = [Math.cos(a), Math.sin(a), 0], p = (u0, u1, h0, h1, f) => s.cuadro(q(u0, h0, f), q(u1, h0, f), q(u1, h1, f), q(u0, h1, f), N);
      s.tinte('#c98f5f'); p(-e, e, 0, H, e * 0.6); s.tinte('#f4f0e4'); p(-e * 0.88, e * 0.88, H * 0.12, H * 0.94, e * 0.6 + 0.03);
      s.tinte('#1f4f9a'); for (const [u0, u1, h0, h1] of [[-0.88, 0.88, 0.12, 0.17], [-0.88, 0.88, 0.89, 0.94], [-0.88, -0.8, 0.17, 0.89], [0.8, 0.88, 0.17, 0.89]]) p(u0 * e, u1 * e, h0 * H, h1 * H, e * 0.6 + 0.05);
      for (let j = 0; j < 4; j++) for (let m = 0; m < 3; m++) { s.tinte(['#1f4f9a', '#e0a92e', '#3f8f5a', '#c8502f'][(j + m * 2 + i) % 4]); const u = (m - 1) * e * 0.5, h = H * (0.27 + j * 0.17), w = e * 0.15; s.cuadro(q(u - w, h, e * 0.6 + 0.05), q(u, h - w, e * 0.6 + 0.05), q(u + w, h, e * 0.6 + 0.05), q(u, h + w, e * 0.6 + 0.05), N); } }
    s.tinte('#a5533a'); tubo(s, x, y, e * 1.5, z + 0.3 + H, z + 0.5 + H * 1.16, 3, 0.05);
  },
  fuente(s, x, y, R, z, k) {
    const r = Math.min(R * 0.66, 5.5); s.tinte(PIEDRA); tubo(s, x, y, r, z - 0.4, z + 0.55, 28); corona(s, x, y, r - 0.45, r, z + 0.55, 28); s.tinte('#3f7f93'); corona(s, x, y, 0, r - 0.45, z + 0.3, 28); s.tinte(AGUA); corona(s, x, y, r * 0.45, r * 0.72, z + 0.32, 28);
    s.tinte(PIEDRA); pila(s, x, y, 0.5 * k, z, z + 1.7 * k, 10); tubo(s, x, y, 0.5 * k, z + 1.5 * k, z + 1.95 * k, 16, 1.7 * k); corona(s, x, y, 1.45 * k, 1.7 * k, z + 1.95 * k, 16); s.tinte(AGUA); corona(s, x, y, 0, 1.45 * k, z + 1.9 * k, 16);
    s.tinte(ESPUMA); tubo(s, x, y, 0.2 * k, z + 1.9 * k, z + 4.6 * k, 6, 0.06); tubo(s, x, y, 0.42 * k, z + 1.9 * k, z + 2.7 * k, 6, 0.1);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * T2, r0 = r * 0.86, r1 = r * 0.5, w = 0.05, H = 1.5 * k; for (let j = 0; j < 5; j++) { const t = j / 5, v = (j + 1) / 5, h = (q) => z + 0.4 + 4 * H * q * (1 - q); s.barra(pt(x, y, r0 + (r1 - r0) * t, a, h(t)), pt(x, y, r0 + (r1 - r0) * v, a, h(v)), w * 2, w * 2); } }
  },
  noria(s, x, y, R, z, k) {
    const C = 2.5 * k, c = z + C + 0.5, n = 12, q = (r, a, w) => [x + Math.cos(a) * r, y + w, c + Math.sin(a) * r]; s.tinte(PIEDRA); pila(s, x, y, Math.min(R * 0.7, 3.4 * k), z - 0.4, z + 0.5, 20); s.tinte(AGUA); corona(s, x, y, 0, Math.min(R * 0.55, 2.8 * k), z + 0.53, 20);
    s.tinte('#7a5738'); for (const w of [-0.45 * k, 0.45 * k]) for (let i = 0; i < n; i++) { const a = (i / n) * T2, b = ((i + 1) / n) * T2; s.barra(q(C, a, w), q(C, b, w), 0.2 * k); if (i % 2 === 0) s.barra(q(0.1, a, w), q(C, a, w), 0.13 * k); }
    s.tinte('#a06a42'); for (let i = 0; i < n; i++) { const a = (i / n) * T2; s.barra(q(C * 1.04, a, -0.6 * k), q(C * 1.04, a, 0.6 * k), 0.34 * k); }
    s.tinte('#6a4a30'); for (const w of [-0.95 * k, 0.95 * k]) { s.barra([x - 1.5 * k, y + w, z + 0.4], [x, y + w, c], 0.22 * k); s.barra([x + 1.5 * k, y + w, z + 0.4], [x, y + w, c], 0.22 * k); } s.barra([x, y - 1.1 * k, c], [x, y + 1.1 * k, c], 0.26 * k);
  },
  barca(s, x, y, R, z, k) {
    const L = 3.1 * k, g = 0.6, c = Math.cos(g), n = Math.sin(g), q = (u, v, h) => [x + u * c - v * n, y + u * n + v * c, z + h], W = (u) => 1.05 * k * Math.sqrt(Math.max(0, 1 - Math.abs(u / L) ** 2.4)), H = (u) => (1.05 + 0.55 * (u / L) ** 2) * k, N = 10; s.tinte('#e2cf9c'); corona(s, x, y, 0, Math.min(R * 0.8, L * 1.15), z + 0.04, 24);
    for (let i = 0; i < N; i++) { const a = -L + (2 * L * i) / N, b = -L + (2 * L * (i + 1)) / N; for (const l of [-1, 1]) { const no = [-n * l, c * l, 0.2], f = (h0, h1, k0, k1, co) => { s.tinte(co); const p = [q(a, l * W(a) * k0, h0(a)), q(b, l * W(b) * k0, h0(b)), q(b, l * W(b) * k1, h1(b)), q(a, l * W(a) * k1, h1(a))]; s.cuadro(...(l < 0 ? p : [p[1], p[0], p[3], p[2]]), no); }; f(() => 0.1, (u) => H(u) * 0.62, 0.35, 0.85, '#f3efe2'); f((u) => H(u) * 0.62, (u) => H(u) * 0.84, 0.85, 0.96, '#2c6ea6'); f((u) => H(u) * 0.84, H, 0.96, 1, '#d9a83a'); }
      s.tinte('#9a744c').cuadro(q(a, -W(a) * 0.9, H(a) * 0.8), q(b, -W(b) * 0.9, H(b) * 0.8), q(b, W(b) * 0.9, H(b) * 0.8), q(a, W(a) * 0.9, H(a) * 0.8), [0, 0, 1]); }
    s.tinte('#7a5738').barra(q(0.4 * k, 0, 0.8 * k), q(0.4 * k, 0, 5.2 * k), 0.16 * k); s.barra(q(-2.3 * k, 0, 1.7 * k), q(2.4 * k, 0, 5.6 * k), 0.12 * k); const v = [q(-2.2 * k, 0.06, 1.8 * k), q(2.3 * k, 0.06, 5.5 * k), q(2.1 * k, 0.5 * k, 2 * k)]; s.tinte('#f1ead6').cuadro(v[0], v[2], v[1], v[1], [n, -c, 0]);
  },
  escultura(s, x, y, R, z, k) {
    s.tinte('#8f9498'); pila(s, x, y, 2.2 * k, z - 0.3, z + 0.25, 24); s.tinte('#b0472e'); // una cinta de acero que se retuerce y vuelve sobre sí misma
    const N = 26, P = (i) => { const t = i / N, a = t * T2 * 1.15, r = (1.5 - 1.1 * Math.sin(t * Math.PI)) * k; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z + 0.3 + 6.4 * k * Math.sin(t * Math.PI * 0.94)]; };
    for (let i = 0; i < N; i++) { const w = (0.75 - 0.4 * Math.sin((i / N) * Math.PI)) * k; s.barra(P(i), P(i + 1.04), w, w * 0.45); }
  },
};

/**
 * Una rotonda entera. s: suelo; f: lo fino, que solo se ve de cerca; c: lo que da sombra.
 * arbol(x, y, h, tamaño, clase) planta; farol([x, y, h]) enciende de noche.
 */
export function rotonda(red, o, s, f, c, arbol, farol, railes = false) {
  const { x, y } = o, r = red.radioRotonda(o), R = red.isla(o), dos = (o.e ?? 9) > 9, k = Math.max(0.62, Math.min(1.7, R / 5.5)), BLANCO = '#efeadb';
  // anillo: línea de borde, y la de en medio si hay dos carriles
  s.tinte(BLANCO); corona(s, x, y, R + 0.55, R + 0.75, 0.37, 48); if (dos) { const m = (R + r) / 2 + 0.3, n = Math.round((m * T2) / 6); for (let i = 0; i < n; i++) corona(s, x, y, m - 0.1, m + 0.1, 0.37, 2, 0.37, (i / n) * T2, ((i + 0.45) / n) * T2); }
  // isla: bordillo, corona de adoquín que pisan los camiones y césped abombado con su parterre
  if (railes) { s.tinte(BORDILLO); corona(s, x, y, R, R + 0.3, 0.35, 40); s.tinte(CESPED); corona(s, x, y, 0, R, 0.35, 40); }
  const q = R > 5 ? R - 1.3 : R - 0.35, z = 0.75 + q * 0.045; if (!railes) { s.tinte(BORDILLO); tubo(s, x, y, R + 0.3, 0.33, 0.55, 40); corona(s, x, y, R, R + 0.3, 0.55, 40);
  if (R > 5) { s.tinte(LADRILLO); corona(s, x, y, q + 0.25, R, 0.55, 40, 0.6); } s.tinte(BORDILLO); tubo(s, x, y, q + 0.25, 0.55, 0.78, 40); corona(s, x, y, q, q + 0.25, 0.78, 40);
  s.tinte(CESPED2); corona(s, x, y, q * 0.86, q, 0.76, 40, 0.84); s.tinte(CESPED); corona(s, x, y, 0, q * (q > 3.5 ? 0.7 : 0.86), q > 3.5 ? 0.95 : 0.84, 40, z + 0.2);
  if (q > 3.5) { const n = 24, F = ['#c8402f', '#f0c23a', '#f4efe4', '#c8402f', '#d86f9a', '#f4efe4']; for (let i = 0; i < n; i++) { s.tinte(F[i % 6]); corona(s, x, y, q * 0.7, q * 0.78, 1, 1, 1.02, (i / n) * T2, ((i + 1) / n) * T2); } s.tinte('#4f7f33'); corona(s, x, y, q * 0.78, q * 0.86, 0.84, 40, 1); } else s.tinte(CESPED2);
  CENTRO[centroDe(o)](c, x, y, q, z + 0.15, k, (a, d, e, cl) => arbol(x + Math.cos(a) * d, y + Math.sin(a) * d, z, e, cl)); }
  // cada entrada: isleta partida por el paso de peatones, flechas, panel azul y ceda el paso
  const brazos = [];
  for (const id of o.tramos) {
    const t = red.tramos.get(id), b = red.nodos.get(t.a === o.id ? t.b : t.a), L = t.largo, ux = (b.x - x) / L, uy = (b.y - y) / L, T = TIPOS[t.tipo]; if (t.alto) continue; brazos.push(Math.atan2(uy, ux));
    const P = (d, l, h) => [x + ux * d - uy * l, y + uy * d + ux * l, h]; if (!t.tipo || t.tipo === 4 || t.peatonal) continue;
    const ce = red.cebras(t)[t.a === o.id ? 0 : 1], cz = ce === null ? null : t.a === o.id ? ce : L - ce - 3, w = [0, 0.75, 1.3, 2.2][t.tipo], ini = Math.sqrt(Math.max(1, r * r - w * w)) - 0.7, fin = Math.min(L * 0.44, r + (t.tipo === 1 ? 9 : 13)), an = (d) => w * (1 - 0.72 * Math.max(0, Math.min(1, (d - ini) / (fin - ini))));
    const isleta = (d0, d1) => { if (d1 - d0 < 0.8) return; const p = [P(d0, -an(d0)), P(d1, -an(d1)), P(d1, an(d1)), P(d0, an(d0))].map((e) => e.slice(0, 2)); s.tinte(BORDILLO).paredes([p], 0.24, 0.5); s.tinte('#c9bda2').tapa([p], 0.5); };
    if (!t.tapada) { if (cz !== null && cz < fin) { isleta(ini, cz - 0.35); isleta(cz + 3.35, fin); } else isleta(ini, fin); }
    const a = Math.atan2(uy, ux), pd = R - 0.35, ph = 0.6, lado = (d, l, h) => P(d, l, h); // panel de dirección: lo que ve quien entra
    for (const e of [-0.85, 0.85]) f.tinte('#6d7376').barra(lado(pd, e, ph), lado(pd, e, ph + 0.75), 0.08);
    f.tinte('#1d57a8').cuadro(lado(pd, -1.25, ph + 0.4), lado(pd, 1.25, ph + 0.4), lado(pd, 1.25, ph + 1.15), lado(pd, -1.25, ph + 1.15), [ux, uy, 0]); f.tinte('#56616a').cuadro(lado(pd - 0.04, 1.25, ph + 0.4), lado(pd - 0.04, -1.25, ph + 0.4), lado(pd - 0.04, -1.25, ph + 1.15), lado(pd - 0.04, 1.25, ph + 1.15), [-ux, -uy, 0]);
    f.tinte('#ffffff'); for (let i = -1; i <= 1; i++) { const u = i * 0.75 - 0.14, D = pd + 0.03; for (const v of [-1, 1]) { const m = ph + 0.775, l0 = u, l1 = u + 0.3; f.cuadro(...[lado(D, l0, m + v * 0.3), lado(D, l0 + 0.18, m + v * 0.3), lado(D, l1 + 0.18, m), lado(D, l1, m)][v > 0 ? 'reverse' : 'slice'](), [ux, uy, 0]); } }
    const sd = Math.max(r + 0.8, Math.min((cz ?? r + 3) - 0.8, r + 3)), sl = T.medio + 0.9; if (!red.asfalto(P(sd, sl)[0], P(sd, sl)[1], t)) { // ceda el paso, a la derecha de quien llega
      f.tinte('#6d7376').barra(P(sd, sl, 0.1), P(sd, sl, 2.5), 0.09); for (const [g, D, co] of [[0.5, 0.05, '#c8241c'], [0.3, 0.07, '#f7f4ec']]) { const h = 2.55; f.tinte(co).cuadro(P(sd + D, sl, h - g), P(sd + D, sl + g, h + g * 0.75), P(sd + D, sl - g, h + g * 0.75), P(sd + D, sl - g, h + g * 0.75), [ux, uy, 0]); } }
    if (T.medio > 5) { s.tinte(BLANCO); const fl = dos ? 2 : 1; for (let i = 0; i < fl; i++) { const ra = R + (r - R) * (fl === 1 ? 0.52 : i ? 0.75 : 0.3), an2 = a - 0.5 - 1.2 / ra, h = 0.37, pa = (da, dr) => pt(x, y, ra + dr, an2 + da / ra, h); s.cuadro(pa(-1.1, -0.1), pa(-1.1, 0.1), pa(0.3, 0.1), pa(0.3, -0.1), [0, 0, 1]); s.cuadro(pa(0.3, -0.4), pa(0.3, 0.4), pa(1.2, 0), pa(1.2, 0), [0, 0, 1]); } }
  }
  // farolas altas en los huecos entre calles
  brazos.sort((a, b) => a - b); brazos.forEach((a, i) => { const b = brazos[i + 1] ?? brazos[0] + T2, g = b - a; if (g < 0.9) return; for (let j = 0, n = g > 2.6 ? 2 : 1; j < n; j++) { const m = a + (g * (j + 1)) / (n + 1), e = r + 1; const [X, Y] = pt(x, y, e, m); if (red.asfalto(X, Y)) continue; f.tinte('#3d4a4a').barra(pt(x, y, e, m, 0.1), pt(x, y, e, m, 7.4), 0.22); f.barra(pt(x, y, e, m, 7.4), pt(x, y, e - 2.2, m, 7.7), 0.15); f.tinte('#fff3c4').barra(pt(x, y, e - 2.6, m, 7.55), pt(x, y, e - 1.8, m, 7.55), 0.5, 0.26); farol(pt(x, y, e - 2.2, m, 0.5)); } });
}
