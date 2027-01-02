// Piezas sueltas con las que se montan los edificios públicos: cuerpos torneados, puertas, máquinas de azotea, coches, farolas…
// Lo menudo va en la capa «fino», que solo se dibuja con la cámara cerca. Medidas en metros; v negativo es la calle.
import { epocaDe } from '../simulacion/mejoras.js';

export const BLANCO = '#f7f1e3', GRIS = '#8f958f', TEJA = '#c5764e';
export const azar = (n) => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); };

/** Lo que mide el fondo de un modelo dibujado a 36 m en una parcela de 26. */
export const APRIETA = 0.735;
/** Las parcelas aprietan el fondo de los edificios (o.k). Lo que está en (u, v) y es redondo, o se conoce de memoria, no se aplasta: se dibuja entero alrededor de su sitio, a escala e. */
export function suelto(o, u, v, e = o.k) {
  if ((o.k ?? 1) === 1) return o; const [x, y] = o.en(u, v), q = Object.create(o); q.k = 1;
  q.en = (a, b) => { const d = (a - u) * e, f = (b - v) * e; return [x + d * o.c - f * o.s, y + d * o.s + f * o.c]; }; return q;
}

/** Cilindro de n lados. r1 es el radio de arriba. */
export function tubo(o, u, v, r, h0, h1, color, r1 = r, n = 12, tapa = color, capa = 'liso') { o = suelto(o, u, v);
  const s = o.por(capa), q = (k, t, h) => [...o.en(u + k * Math.cos(t), v + k * Math.sin(t)), h];
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((j) => (j / n) * 6.2832), m = (a + b) / 2;
    s.tinte(color).cuadro(q(r, a, h0), q(r, b, h0), q(r1, b, h1), q(r1, a, h1), o.n(Math.cos(m), Math.sin(m)));
    if (tapa && r1 > 0.1) { s.tinte(tapa); for (const p of [q(r1, a, h1), q(r1, b, h1), q(0, 0, h1)]) s.vertice(...p, [0, 0, 1]); }
  }
}

/** Cuerpo torneado con la piel lisa: perfil es una lista de [radio, altura] de abajo arriba. Sirve para torres, cúpulas y depósitos. */
export function torno(o, u, v, perfil, color, n = 24, capa = 'liso', de = 0, a = 6.2832) { o = suelto(o, u, v);
  const s = o.por(capa).tinte(color), N = perfil.map((_, i) => { const p = perfil[Math.max(0, i - 1)], q = perfil[Math.min(perfil.length - 1, i + 1)], dr = q[0] - p[0], dh = q[1] - p[1], l = Math.hypot(dr, dh) || 1; return [dh / l, -dr / l]; });
  for (let i = 0; i < n; i++) for (let j = 0; j + 1 < perfil.length; j++) {
    const t0 = de + ((a - de) * i) / n, t1 = de + ((a - de) * (i + 1)) / n;
    const w = [[t0, j], [t1, j], [t1, j + 1], [t0, j + 1]].map(([t, k]) => { const [x, y] = o.n(Math.cos(t) * N[k][0], Math.sin(t) * N[k][0]); return [[...o.en(u + perfil[k][0] * Math.cos(t), v + perfil[k][0] * Math.sin(t)), perfil[k][1]], [x, y, N[k][1]]]; });
    for (const k of [0, 1, 2, 0, 2, 3]) s.vertice(...w[k][0], w[k][1]);
  }
}
export const cupula = (o, u, v, r, h, alto, color, n = 24) => torno(o, u, v, Array.from({ length: 7 }, (_, i) => [r * Math.cos((i / 6) * 1.5708) + 0.01, h + alto * Math.sin((i / 6) * 1.5708)]), color, n);
export const esfera = (o, u, v, r, h, color, n = 18, capa = 'liso') => torno(o, u, v, Array.from({ length: 11 }, (_, i) => [r * Math.sin((i / 10) * 3.1416) + 0.01, h - r * Math.cos((i / 10) * 3.1416)]), color, n, capa);

/** Caja pequeña de la capa fina, con su tapa. */
export function caj(o, u0, v0, u1, v1, h0, h1, color, techo = color, capa = 'fino') {
  const s = o.por(capa).tinte(color), q = (u, v, h) => [...o.en(u, v), h];
  s.cuadro(q(u0, v0, h0), q(u1, v0, h0), q(u1, v0, h1), q(u0, v0, h1), o.n(0, -1)); s.cuadro(q(u1, v0, h0), q(u1, v1, h0), q(u1, v1, h1), q(u1, v0, h1), o.n(1, 0));
  s.cuadro(q(u1, v1, h0), q(u0, v1, h0), q(u0, v1, h1), q(u1, v1, h1), o.n(0, 1)); s.cuadro(q(u0, v1, h0), q(u0, v0, h0), q(u0, v0, h1), q(u0, v1, h1), o.n(-1, 0));
  if (techo) s.tinte(techo).cuadro(q(u0, v0, h1), q(u1, v0, h1), q(u1, v1, h1), q(u0, v1, h1), [0, 0, 1]);
}
/** Barras seguidas por los puntos [u, v, h]. */
export function lin(o, color, g, ...ps) { const s = o.por('fino').tinte(color); for (let i = 0; i + 1 < ps.length; i++) s.barra([...o.en(ps[i][0], ps[i][1]), ps[i][2]], [...o.en(ps[i + 1][0], ps[i + 1][1]), ps[i + 1][2]], g); }
export function viga(o, color, g, ...ps) { const s = o.por('liso').tinte(color); for (let i = 0; i + 1 < ps.length; i++) s.barra([...o.en(ps[i][0], ps[i][1]), ps[i][2]], [...o.en(ps[i + 1][0], ps[i + 1][1]), ps[i + 1][2]], g); }
const plano = (o, color, capa, ps, n) => o.por(capa).tinte(color).cuadro(...ps.map(([u, v, h]) => [...o.en(u, v), h]), n);

// ---- suelo y verde ----
export const base = (o, c = '#cfc6b2') => { const f = 13 / (o.k ?? 1); o.suelo(-13, -f, 13, f, 0.14, c); };
export const verde = (sitios, ...l) => { for (const [u, v, k = 'arbol', e = 5.5] of l) sitios.push({ k, u, v, e, naranjas: k === 'naranjo' }); };
export function seto(o, u0, v0, u1, v1, h = 0.8, c = '#5f8038') { caj(o, u0, v0, u1, v1, 0.1, h, c, '#74984a'); }
export function macizo(o, u, v, r = 1.2, s = 1) { o = suelto(o, u, v); tubo(o, u, v, r, 0.1, 0.45, '#d8cfb8', r, 10, '#6f8f3e', 'fino'); for (let i = 0; i < 6; i++) { const a = i * 1.05 + s, k = r * (0.35 + 0.35 * (i % 2)); caj(o, u + Math.cos(a) * k - 0.14, v + Math.sin(a) * k - 0.14, u + Math.cos(a) * k + 0.14, v + Math.sin(a) * k + 0.14, 0.4, 0.75, ['#d9503f', '#f0c04a', '#e58aa0', '#f7f1e3'][(i + s) % 4]); } }
export const camino = (o, u0, v0, u1, v1, c = '#d9cbaa', h = 0.2) => o.suelo(u0, v0, u1, v1, h, c);
/** Cierre de un recinto: muro bajo, postes y malla, con la puerta delante. */
export function valla(o, h = 2, V = 12.6, F = 17.6, puerta = 3) {
  const muro = Math.min(0.7, h * 0.4), c = '#d9d4c4';
  for (const [a, b, x, y] of [[-V, -F, -puerta, -F + 0.2], [puerta, -F, V, -F + 0.2], [-V, F - 0.2, V, F], [-V, -F, -V + 0.2, F], [V - 0.2, -F, V, F]]) o.caja(a, b, x, y, 0, muro, c, 'liso', c);
  const poste = (u, v) => lin(o, '#6f7a80', 0.09, [u, v, muro - 0.1], [u, v, h]);
  for (let u = -V + 0.1; u <= V; u += 2.5) { poste(u, F - 0.1); if (Math.abs(u) > puerta - 0.4) poste(u, -F + 0.1); } for (let v = -F + 0.1; v <= F; v += 2.9) for (const u of [-V + 0.1, V - 0.1]) poste(u, v);
  for (const k of [0.45, 1]) { const z = muro + (h - muro) * k; lin(o, '#8b9499', 0.05, [-puerta, -F + 0.1, z], [-V + 0.1, -F + 0.1, z], [-V + 0.1, F - 0.1, z], [V - 0.1, F - 0.1, z], [V - 0.1, -F + 0.1, z], [puerta, -F + 0.1, z]); }
  for (const u of [-puerta, puerta]) caj(o, u - 0.25, -F - 0.05, u + 0.25, -F + 0.4, 0, h + 0.3, '#cfc6b2'); for (const q of [-1, 1]) { lin(o, '#4a5a62', 0.08, [q * puerta, -F + 0.2, 0.4], [q * (puerta - 0.5), -F + 2.6, 0.4]); lin(o, '#4a5a62', 0.08, [q * puerta, -F + 0.2, h], [q * (puerta - 0.5), -F + 2.6, h]); for (let i = 0; i <= 6; i++) { const k = i / 6; lin(o, '#4a5a62', 0.05, [q * (puerta - 0.5 * k), -F + 0.2 + 2.4 * k, 0.15], [q * (puerta - 0.5 * k), -F + 0.2 + 2.4 * k, h]); } }
}
/** Barandilla por los puntos [u, v] a la altura h. */
export function baranda(o, h, puntos, color = '#6f7a80', alto = 1) { for (let i = 0; i + 1 < puntos.length; i++) { const [a, b] = [puntos[i], puntos[i + 1]], L = Math.hypot(a[0] - b[0], a[1] - b[1]), n = Math.max(1, Math.round(L / 1.6)); for (const k of [0.5, 1]) lin(o, color, 0.06, [...a, h + alto * k], [...b, h + alto * k]); for (let j = 0; j <= n; j++) { const t = j / n, u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t; lin(o, color, 0.06, [u, v, h - 0.05], [u, v, h + alto]); } } }
/** Aros, escalera y barandilla de un depósito redondo. */
export function tanque(o, u, v, r, h, color, { n = 20, techo = 0.12, aros = 3, banda, h0 = 0 } = {}) { o = suelto(o, u, v);
  torno(o, u, v, [[r, h0], [r, h0 + h]], color, n); torno(o, u, v, [[r, h0 + h], [r * 0.5, h0 + h * (1 + techo * 0.7)], [0.02, h0 + h * (1 + techo)]], color, n);
  if (banda) tubo(o, u, v, r + 0.05, h0 + h * 0.68, h0 + h * 0.84, banda, r + 0.05, n, null);
  for (let i = 0; i < aros; i++) tubo(o, u, v, r + 0.08, h0 + (h * (i + 0.5)) / aros, h0 + (h * (i + 0.5)) / aros + 0.14, '#a9b0ae', r + 0.08, n, null, 'fino');
  gato(o, u, v - r - 0.2, h0, h0 + h); const p = []; for (let i = 0; i <= 10; i++) p.push([u + r * 0.94 * Math.cos(i * 0.6283), v + r * 0.94 * Math.sin(i * 0.6283)]); baranda(o, h0 + h, p, '#8b9499', 0.9);
}
/** Escalera de gato con sus aros. */
export function gato(o, u, v, h0, h1, c = '#7a8288') { o = suelto(o, u, v); lin(o, c, 0.07, [u - 0.28, v, h0], [u - 0.28, v, h1 + 0.8]); lin(o, c, 0.07, [u + 0.28, v, h0], [u + 0.28, v, h1 + 0.8]); for (let h = h0 + 0.4; h < h1; h += 0.5) lin(o, c, 0.05, [u - 0.28, v, h], [u + 0.28, v, h]); for (let h = h0 + 2.4; h < h1 + 0.6; h += 1.4) lin(o, c, 0.05, [u - 0.3, v, h], [u - 0.3, v - 0.55, h], [u + 0.3, v - 0.55, h], [u + 0.3, v, h]); }
/** Chimenea grande: franjas, plataforma, escalera y luces rojas. */
export function chimenea(o, u, v, r, h, color = '#d5cdbd', franja = '#c0341d', r1 = r * 0.66) { o = suelto(o, u, v);
  torno(o, u, v, [[r * 1.15, 0], [r * 1.05, 1.2], [r, 1.6], [r1, h]], color, 14); tubo(o, u, v, r1 * 0.78, h - 0.4, h - 0.3, '#2b2624', r1 * 0.78, 14);
  if (franja) for (const [a, b] of [[0.7, 0.78], [0.86, 0.94]]) { const R = (k) => r + (r1 - r) * k; tubo(o, u, v, R(a) + 0.06, h * a, h * b, franja, R(b) + 0.06, 14, null); }
  const k = 0.82, R = r + (r1 - r) * k + 0.7; tubo(o, u, v, R, h * k, h * k + 0.15, '#6f7a80', R, 14, '#6f7a80', 'fino'); const p = []; for (let i = 0; i <= 8; i++) p.push([u + R * Math.cos(i * 0.7854), v + R * Math.sin(i * 0.7854)]); baranda(o, h * k + 0.12, p, '#7a8288', 0.9);
  for (let z = 2; z < h; z += 0.9) { const w = r + (r1 - r) * (z / h) + 0.12; caj(o, u - 0.3, v - w - 0.05, u + 0.3, v - w + 0.2, z, z + 0.08, '#6f7a80'); } for (const q of [-1, 1]) caj(o, u + q * r1 - 0.18, v - 0.18, u + q * r1 + 0.18, v + 0.18, h - 0.1, h + 0.35, '#e0402c');
}
/** Remate de una azotea: peto alrededor y losa. */
export function peto(o, u0, v0, u1, v1, h, color = '#efe9da', alto = 0.9, g = 0.35, vuelo = 0.12) { for (const [a, b, c, d] of [[u0 - vuelo, v0 - vuelo, u1 + vuelo, v0 + g], [u0 - vuelo, v1 - g, u1 + vuelo, v1 + vuelo], [u0 - vuelo, v0 + g, u0 + g, v1 - g], [u1 - g, v0 + g, u1 + vuelo, v1 - g]]) o.caja(a, b, c, d, h - 0.3, h + alto, color, 'liso', color); }
export const cornisa = (o, u0, v0, u1, v1, h, color = '#efe9da', vuelo = 0.4, alto = 0.45) => { for (const [a, b, c, d] of [[u0 - vuelo, v0 - vuelo, u1 + vuelo, v0], [u0 - vuelo, v1, u1 + vuelo, v1 + vuelo], [u0 - vuelo, v0, u0, v1], [u1, v0, u1 + vuelo, v1]]) caj(o, a, b, c, d, h, h + alto, color); };
export const franja = (o, a, b, c, d, h0, h1, color) => { const k = 0.12; for (const [x, y, z, w] of [[a - k, b - k, c + k, b], [a - k, d, c + k, d + k], [a - k, b, a, d], [c, b, c + k, d]]) o.caja(x, y, z, w, h0, h1, color, 'liso', color); };

// ---- fachada ----
/** Los huecos de una pared con ventanas dibujadas: devuelve el centro de cada una para colgarle cosas. */
export function vanos(a, b, h0, h1) { const L = Math.abs(b - a), n = Math.max(1, Math.round(L / 3.6)), m = Math.max(1, Math.round((h1 - h0) / 3.3)), l = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) l.push({ x: a + ((b - a) * (i + 0.5)) / n, h: h0 + ((h1 - h0) * j) / m, w: L / n, alto: (h1 - h0) / m, i, j }); return l; }
/** Una caja pegada a la fachada d (delante), f (fondo), i u r, de ancho w, que sale «sale» metros. */
function cuelga(o, c, lado, x, w, sale, h0, h1, color, techo) { const [u0, v0, u1, v1] = c; if (lado === 'd') caj(o, x - w / 2, v0 - sale, x + w / 2, v0, h0, h1, color, techo); else if (lado === 'f') caj(o, x - w / 2, v1, x + w / 2, v1 + sale, h0, h1, color, techo); else if (lado === 'i') caj(o, u0 - sale, x - w / 2, u0, x + w / 2, h0, h1, color, techo); else caj(o, u1, x - w / 2, u1 + sale, x + w / 2, h0, h1, color, techo); }
/** Alféizares, aparatos de aire, lamas o toldos en todas las ventanas de un volumen. c = [u0, v0, u1, v1]. */
export function fachada(o, c, h0, h1, { lados = 'dfir', alfeizar = '#e6dfce', aire = 0, lamas, balda, toldo, s = 1 } = {}) {
  for (const l of lados) { const [a, b] = l === 'd' || l === 'f' ? [c[0], c[2]] : [c[1], c[3]], V = vanos(a, b, h0, h1);
    for (const w of V) {
      if (alfeizar) cuelga(o, c, l, w.x, w.w * 0.62, 0.16, w.h + w.alto * 0.24, w.h + w.alto * 0.24 + 0.1, alfeizar);
      if (aire && azar(s * 3 + w.i * 7 + w.j * 13 + l.charCodeAt(0)) < aire) { cuelga(o, c, l, w.x + w.w * 0.26, 0.85, 0.42, w.h + 0.15, w.h + 0.78, '#e6e6e0'); }
      if (toldo && azar(s + w.i * 5 + w.j * 11) < 0.4) cuelga(o, c, l, w.x, w.w * 0.62, 0.6, w.h + w.alto * 0.78, w.h + w.alto * 0.84, toldo);
    }
    if (balda) for (const w of V.filter((q) => !q.i)) cuelga(o, c, l, (a + b) / 2, Math.abs(b - a) + 0.2, 0.45, w.h + w.alto - 0.22, w.h + w.alto, balda);
    if (lamas) { const n = Math.round(Math.abs(b - a) / 1.2); for (let i = 0; i <= n; i++) cuelga(o, c, l, a + ((b - a) * i) / n, 0.12, 0.5, h0 + 0.2, h1 - 0.2, lamas); }
  }
}
/** Entrada principal: escalones, puerta de cristal con marco y marquesina. */
export function entrada(o, u, v, w = 4, h = 3, { marco = '#33424a', marquesina = '#e9e4d6', escalones = 2, vidrio = '#7fa9b8', sale = 2 } = {}) {
  for (let i = 0; i < escalones; i++) o.caja(u - w / 2 - 0.9 + i * 0.35, v - 1.5 + i * 0.5, u + w / 2 + 0.9 - i * 0.35, v, 0.1, 0.24 + i * 0.16, '#d8cfb8', 'liso', '#e3dbc6');
  const b = 0.1 + escalones * 0.16; o.caja(u - w / 2, v - 0.18, u + w / 2, v + 0.05, b, b + h, vidrio, 'liso', marco);
  for (let i = 0; i <= 4; i++) { const x = u - w / 2 + (w * i) / 4; caj(o, x - 0.07, v - 0.27, x + 0.07, v - 0.16, b, b + h, marco); } for (const z of [b + h * 0.72, b + h - 0.1]) caj(o, u - w / 2, v - 0.26, u + w / 2, v - 0.16, z, z + 0.12, marco); for (const x of [-0.2, 0.2]) caj(o, u + x - 0.04, v - 0.34, u + x + 0.04, v - 0.26, b + 0.8, b + 1.5, '#e0c060');
  if (marquesina) { o.caja(u - w / 2 - 0.7, v - sale, u + w / 2 + 0.7, v, b + h + 0.15, b + h + 0.5, marquesina, 'liso', marquesina); for (const q of [-1, 1]) lin(o, marco, 0.12, [u + q * (w / 2 + 0.4), v - sale + 0.3, 0.1], [u + q * (w / 2 + 0.4), v - sale + 0.3, b + h + 0.2]); }
}
/** Portón de nave con sus nervios. */
export function porton(o, u, v, w, h, color = '#5f7480', fondo = '#4a4f52') { o.caja(u - w / 2, v - 0.12, u + w / 2, v + 0.02, 0, h, fondo, 'liso', fondo); for (let z = 0.3; z < h - 0.1; z += 0.5) caj(o, u - w / 2 + 0.12, v - 0.2, u + w / 2 - 0.12, v - 0.1, z, z + 0.36, color); for (const x of [-w / 2 - 0.12, w / 2 - 0.05]) caj(o, u + x, v - 0.26, u + x + 0.17, v, 0, h + 0.2, '#e0b02c'); caj(o, u - w / 2 - 0.12, v - 0.3, u + w / 2 + 0.12, v, h, h + 0.28, '#d9d4c4'); }
export const cruz = (o, u, v, h, c = '#c8342b', e = 1) => { o.caja(u - 2.2 * e, v - 0.4, u + 2.2 * e, v, h + 1.5 * e, h + 2.9 * e, c); o.caja(u - 0.7 * e, v - 0.45, u + 0.7 * e, v, h, h + 4.4 * e, c); };
export const bandera = (o, u, v, h, h0 = 0) => { const s = o.por('liso'); s.tinte('#e6e3da').barra([...o.en(u, v), h0], [...o.en(u, v), h], 0.2); for (const [a, b, c] of [[1.5, 1.13, '#d8342b'], [1.13, 0.57, '#ffc42e'], [0.57, 0.2, '#d8342b']]) caj(o, u, v - 0.05, u + 2.3, v + 0.05, h - a, h - b, c); caj(o, u - 0.4, v - 0.4, u + 0.4, v + 0.4, h0, h0 + 0.35, '#cfc6b2'); };

// letras de 3×5 puntos: bastan para leer un rótulo
const TIPO = { A: '757' + '55', B: '65656', C: '74447', D: '65556', E: '74647', F: '74644', G: '74557', H: '55755', I: '72227', J: '11157', K: '55655', L: '44447', M: '57755', N: '57775', O: '75557', P: '75744', Q: '75571', R: '75655', S: '74717', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247', '1': '26227', '2': '71747', ' ': '00000', '·': '00200', '-': '00700', '%': '51245', '+': '02720' };
/** Rótulo en la fachada de delante, con letras de verdad. */
export function rotulo(o, texto, u, v, h, tam = 1, color = '#ffffff', fondo) {
  const l = [...texto.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')], a = tam / 5, w = l.length * 4 * a - a;
  if (fondo) o.caja(u - w / 2 - a * 2, v - 0.16, u + w / 2 + a * 2, v, h - a * 1.6, h + tam + a * 1.6, fondo, 'liso', fondo);
  const s = o.por('fino').tinte(color), y = v - 0.2; l.forEach((c, i) => { const f = TIPO[c] ?? '00000'; for (let r = 0; r < 5; r++) { let x0 = -1; for (let b = 0; b < 4; b++) { const on = b < 3 && +f[r] & (4 >> b); if (on && x0 < 0) x0 = b; if (!on && x0 >= 0) { const x = u - w / 2 + (i * 4 + x0) * a, X = u - w / 2 + (i * 4 + b) * a, z = h + tam - (r + 1) * a; s.cuadro([...o.en(x, y), z], [...o.en(X, y), z], [...o.en(X, y), z + a], [...o.en(x, y), z + a], o.n(0, -1)); x0 = -1; } } } });
}

// ---- azotea ----
/** Máquinas de aire con sus ventiladores, conductos y claraboyas. */
export function clima(o, u0, v0, u1, v1, h, n = 3, s = 1) { for (let i = 0; i < n; i++) { const u = u0 + ((u1 - u0) * (i + 0.5)) / n, v = v0 + (v1 - v0) * (0.35 + 0.3 * azar(s + i)), w = Math.min(1.3, (u1 - u0) / n * 0.38); caj(o, u - w, v - 0.9, u + w, v + 0.9, h, h + 1.5, '#cdd2cf', '#b4bab7'); tubo(o, u, v, w * 0.62, h + 1.45, h + 1.62, '#4a5154', w * 0.62, 10, '#2f3538', 'fino'); caj(o, u - w - 0.02, v - 0.92, u + w + 0.02, v - 0.9, h + 0.3, h + 1.1, '#8b9499'); if (i) caj(o, u - (u1 - u0) / n, v - 0.2, u - w, v + 0.2, h + 0.4, h + 0.8, '#b9bfbc'); } }
export function claraboyas(o, u0, v0, u1, v1, h, n = 3) { for (let i = 0; i < n; i++) { const u = u0 + ((u1 - u0) * (i + 0.5)) / n, w = ((u1 - u0) / n) * 0.36, m = (v0 + v1) / 2; caj(o, u - w, v0, u + w, v1, h, h + 0.35, '#d9d4c4'); plano(o, '#8fc0d2', 'fino', [[u - w, v0, h + 0.35], [u + w, v0, h + 0.35], [u + w, m, h + 1], [u - w, m, h + 1]], [...o.n(0, -0.4).slice(0, 2), 0.9]); plano(o, '#7fb0c4', 'fino', [[u - w, m, h + 1], [u + w, m, h + 1], [u + w, v1, h + 0.35], [u - w, v1, h + 0.35]], [...o.n(0, 0.4).slice(0, 2), 0.9]); } }
/** Placas solares en filas sobre un tejado plano. */
export function placas(o, u0, v0, u1, v1, h, capa = 'liso') { const n = Math.max(1, Math.floor((v1 - v0) / 2.4)); for (let i = 0; i < n; i++) { const v = v0 + 0.3 + i * 2.4; plano(o, '#1d3f73', capa, [[u0, v, h + 0.25], [u1, v, h + 0.25], [u1, v + 1.6, h + 1.1], [u0, v + 1.6, h + 1.1]], [...o.n(0, -0.45).slice(0, 2), 0.89]); for (let u = u0; u <= u1 + 0.01; u += Math.max(1.4, (u1 - u0) / 7)) lin(o, '#c9d6e2', 0.06, [u, v, h + 0.28], [u, v + 1.6, h + 1.13]); for (const u of [u0 + 0.2, u1 - 0.2]) lin(o, '#7a8288', 0.08, [u, v + 1.5, h - 0.05], [u, v + 1.5, h + 1.05]); lin(o, '#7a8288', 0.08, [u0, v + 0.1, h + 0.1], [u1, v + 0.1, h + 0.1]); } }
export function antena(o, u, v, h, alto = 5) { o = suelto(o, u, v, 1); lin(o, '#7a8288', 0.12, [u, v, h], [u, v, h + alto]); for (const [k, w] of [[0.6, 0.9], [0.8, 0.7], [0.95, 0.5]]) lin(o, '#7a8288', 0.06, [u - w, v, h + alto * k], [u + w, v, h + alto * k]); caj(o, u - 0.1, v - 0.1, u + 0.1, v + 0.1, h + alto, h + alto + 0.2, '#e0402c'); }
export function aljibe(o, u, v, h) { o = suelto(o, u, v); caj(o, u - 0.9, v - 0.9, u + 0.9, v + 0.9, h, h + 0.4, '#a79c8d'); tubo(o, u, v, 0.8, h + 0.35, h + 1.9, '#b9b7ae', 0.8, 10, '#a6a49b', 'fino'); }
/** Techo verde con hierba y matas. */
export function techoVerde(o, u0, v0, u1, v1, h, s = 1) { o.suelo(u0, v0, u1, v1, h + 0.06, '#7f9f4c'); for (let i = 0; i < 12; i++) { const u = u0 + 0.5 + azar(s + i) * (u1 - u0 - 1), v = v0 + 0.5 + azar(s + i * 3.7) * (v1 - v0 - 1); tubo(o, u, v, 0.45, h, h + 0.7, '#5f8a3a', 0.1, 5, null, 'fino'); } }

// ---- épocas ----
export const epoca = (p) => epocaDe(p.an || 1964);
/** Color y ventanas de una pared según la época en que se puso al día. */
export function piel(p, color, capa) { const e = epoca(p); return e === 0 ? [color, capa] : e === 1 ? [mezcla(color, '#e9e2d0', 0.45), capa === 'ladrillo' ? 'ladrillo' : 'moderna'] : e === 2 ? [mezcla(color, '#eef1f0', 0.78), 'moderna'] : [mezcla(color, '#f4f5f0', 0.85), 'oficina']; }
const HEX = new Map();
export function mezcla(a, b, k) { const c = a + b + k; let r = HEX.get(c); if (!r) { const f = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), [p, q] = [f(a), f(b)]; HEX.set(c, r = `#${p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('')}`); } return r; }
/** Lo que hay en una azotea según la época: depósitos y antenas, máquinas de aire, claraboyas y placas o hierba. */
export function alDia(o, p, u0, v0, u1, v1, h, s = 1) {
  const e = epoca(p), m = v0 + (v1 - v0) * 0.5, a = u1 - u0;
  if (e === 0) { antena(o, u0 + a * 0.2, v0 + 1.2, h, 3.4); aljibe(o, u1 - 1.6, v1 - 1.6, h); if (a > 9) aljibe(o, u1 - 4, v1 - 1.6, h); }
  else if (e === 1) { clima(o, u0 + 0.6, v0 + 0.8, u1 - 0.6, m, h, Math.max(1, Math.round(a / 4.5)), s); antena(o, u0 + 1, v1 - 1, h, 4); }
  else if (e === 2) { clima(o, u0 + 0.6, v0 + 0.6, u0 + a * 0.45, m, h, Math.max(1, Math.round(a / 8)), s); if (v1 - m > 3) placas(o, u0 + 0.8, m, u1 - 0.8, v1 - 0.6, h); }
  else { techoVerde(o, u0 + 0.5, v0 + 0.5, u1 - 0.5, m, h, s); if (v1 - m > 3) placas(o, u0 + 0.8, m + 0.2, u1 - 0.8, v1 - 0.6, h); }
}

// ---- calle: coches, farolas, gente ----
const PINTURA = ['#c8342b', '#f1efe8', '#2d6f8c', '#e0a72c', '#5e6b70', '#2f5d46', '#d9d4c8'];
/** Coche aparcado. giro: 0 a lo largo de v, 1 a lo largo de u. */
export function coche(o, u, v, giro = 0, color = 0, tipo = '') { o = suelto(o, u, v, 1);
  const c = typeof color === 'string' ? color : PINTURA[color % 7], q = (a, b, x, y, h0, h1, k, t) => (giro ? caj(o, u + b, v + a, u + y, v + x, h0, h1, k, t) : caj(o, u + a, v + b, u + x, v + y, h0, h1, k, t));
  const L = tipo === 'furgo' || tipo === 'ambulancia' ? 2.5 : 2; q(-0.85, -L, 0.85, L, 0.45, 1.05, c); if (L > 2) { q(-0.85, -L + 0.8, 0.85, L, 1.05, 2.2, c); q(-0.75, -L + 0.72, 0.75, -L + 0.82, 1.15, 1.9, '#2f3e46'); } else { q(-0.74, -0.9, 0.74, 1.4, 1.05, 1.5, '#2f3e46', c); }
  if (tipo === 'ambulancia') { q(-0.87, -0.6, 0.87, 2, 1.35, 1.55, '#e07a2c'); q(-0.4, -1.3, 0.4, -1, 2.2, 2.45, '#2d6fd0'); }
  for (const a of [-0.88, 0.6]) for (const b of [-L + 0.45, L - 1.05]) q(a, b, a + 0.28, b + 0.6, 0.12, 0.7, '#23282a');
}
export function camion(o, u, v, giro = 0, color = '#d9a53a', caja = '#e6e6e0', larga = 5.5) { o = suelto(o, u, v, 1); const q = (a, b, x, y, h0, h1, k, t) => (giro ? caj(o, u + b, v + a, u + y, v + x, h0, h1, k, t) : caj(o, u + a, v + b, u + x, v + y, h0, h1, k, t)); q(-1.1, -larga / 2 - 1.9, 1.1, -larga / 2 - 0.1, 0.6, 2.6, color); q(-1, -larga / 2 - 1.98, 1, -larga / 2 - 1.88, 1.6, 2.4, '#2f3e46'); q(-1.15, -larga / 2, 1.15, larga / 2, 0.95, 3.1, caja); q(-0.9, -larga / 2 - 1.5, 0.9, larga / 2 - 0.2, 0.6, 1, '#3a3f41'); for (const a of [-1.15, 0.8]) for (const b of [-larga / 2 - 1.5, larga / 2 - 2.1, larga / 2 - 1]) q(a, b, a + 0.35, b + 0.85, 0.12, 0.98, '#23282a'); }
/** Plazas pintadas en el suelo, con algunos coches. */
export function aparca(o, u0, v0, n, { w = 2.4, d = 4.6, lleno = 0.6, s = 1 } = {}) { for (let i = 0; i <= n; i++) caj(o, u0 + i * w - 0.05, v0, u0 + i * w + 0.05, v0 + d, 0.1, 0.24, '#f1efe8'); for (let i = 0; i < n; i++) if (azar(s + i * 2.3) < lleno) coche(o, u0 + (i + 0.5) * w, v0 + d / 2, 0, Math.floor(azar(s + i) * 7)); }
export function farola(o, u, v, h = 5) { o = suelto(o, u, v, 1); lin(o, '#4a5a62', 0.13, [u, v, 0], [u, v, h]); lin(o, '#4a5a62', 0.08, [u - 0.6, v, h], [u + 0.6, v, h]); for (const q of [-0.6, 0.6]) caj(o, u + q - 0.2, v - 0.14, u + q + 0.2, v + 0.14, h - 0.12, h + 0.06, '#fff3c8', '#4a5a62'); }
export function banco(o, u, v, giro = 0) { o = suelto(o, u, v, 1); const q = (a, b, x, y, h0, h1, k) => (giro ? caj(o, u + b, v + a, u + y, v + x, h0, h1, k) : caj(o, u + a, v + b, u + x, v + y, h0, h1, k)); q(-0.9, -0.25, 0.9, 0.25, 0.42, 0.52, '#8a5a33'); q(-0.9, 0.2, 0.9, 0.28, 0.52, 0.95, '#8a5a33'); for (const a of [-0.75, 0.6]) q(a, -0.2, a + 0.15, 0.25, 0.1, 0.45, '#4a5a62'); }
export function persona(o, u, v, i = 0) { o = suelto(o, u, v, 1); caj(o, u - 0.17, v - 0.12, u + 0.17, v + 0.12, 0.1, 0.85, ['#33424a', '#6b5236', '#2f4a6b'][i % 3]); caj(o, u - 0.22, v - 0.14, u + 0.22, v + 0.14, 0.85, 1.45, ['#d9503f', '#f1efe8', '#5f8f8a', '#e0a72c', '#7d5a8c'][i % 5]); caj(o, u - 0.12, v - 0.12, u + 0.12, v + 0.12, 1.45, 1.75, '#d9a582', ['#3a2a20', '#7a5a3a', '#c9b48f'][i % 3]); }
export const gente = (o, s, ...l) => l.forEach(([u, v], i) => persona(o, u, v, i + s));

// ---- electricidad ----
export function torreta(o, u, v, h) { o = suelto(o, u, v); // torre de alta tensión con celosía y aisladores
  const s = o.por('liso').tinte('#8b9499'), E = [[-1, -1], [1, -1], [1, 1], [-1, 1]], R = (k) => 1.8 - 1.5 * k;
  for (const [a, b] of E) s.barra([...o.en(u + a * 1.8, v + b * 1.8), 0], [...o.en(u + a * 0.3, v + b * 0.3), h], 0.26);
  for (const k of [0.72, 0.86, 0.98]) { s.barra([...o.en(u - 4 * k, v), h * k], [...o.en(u + 4 * k, v), h * k], 0.26); for (const q of [-4, 4]) { lin(o, '#8b9499', 0.09, [u + q * k, v, h * k], [u + Math.sign(q) * 0.4, v, h * Math.min(1, k + 0.09)]); lin(o, '#7c4a38', 0.2, [u + q * k, v, h * k], [u + q * k, v, h * k - 0.9]); } }
  for (let i = 0; i < 6; i++) { const [k, m] = [i / 7, (i + 1) / 7]; for (let j = 0; j < 4; j++) { const [a, b] = E[j], [c, d] = E[(j + 1) % 4]; lin(o, '#8b9499', 0.08, [u + a * R(k), v + b * R(k), h * k], [u + c * R(m), v + d * R(m), h * m]); lin(o, '#8b9499', 0.08, [u + a * R(m), v + b * R(m), h * m], [u + c * R(m), v + d * R(m), h * m]); } }
}
export function poste(o, u, v, h) { o = suelto(o, u, v, 1); const s = o.por('liso').tinte('#6b5236'); s.barra([...o.en(u, v), 0], [...o.en(u, v), h], 0.36); s.barra([...o.en(u - 1.6, v), h - 0.8], [...o.en(u + 1.6, v), h - 0.8], 0.22); s.tinte('#e9f0f0'); for (const d of [-1.4, 0, 1.4]) s.barra([...o.en(u + d, v), h - 0.7], [...o.en(u + d, v), h - 0.1], 0.26); }
/** Transformador con radiadores y aisladores sobre su bancada. */
export function trafo(o, u, v, e = 1, color = '#6f8f8a') { o = suelto(o, u, v); const k = (x) => x * e; o.caja(u - k(2.2), v - k(2.9), u + k(2.2), v + k(2.9), 0, 0.4, '#cfc9bb', 'liso', '#bdb7aa'); o.caja(u - k(1.4), v - k(2), u + k(1.4), v + k(2), 0.4, k(3), color, 'liso', mezcla(color, '#2f3e3c', 0.2)); for (const q of [-1, 1]) for (let i = 0; i < 6; i++) caj(o, u + (q > 0 ? k(1.4) : -k(1.95)), v - k(1.8) + k(i * 0.62), u + (q > 0 ? k(1.95) : -k(1.4)), v - k(1.55) + k(i * 0.62), 0.6, k(2.7), mezcla(color, '#ffffff', 0.15)); tubo(o, u, v + k(1), k(0.5), k(3.4), k(4.2), '#c9cfcc', k(0.5), 10, '#a9b0ae', 'fino'); lin(o, '#7a8288', 0.12, [u, v + k(1), k(2.9)], [u, v + k(1), k(3.6)]); for (const d of [-0.9, 0, 0.9]) { for (let i = 0; i < 4; i++) tubo(o, u + k(d), v - k(0.8), k(0.24 - i * 0.03), k(3) + i * 0.32, k(3) + i * 0.32 + 0.3, i % 2 ? '#a8643c' : '#8a4f2e', k(0.18 - i * 0.03), 7, '#8a4f2e'); } }
/** Pórtico de una subestación: dos postes, viga y tres cables que bajan a los aparatos. */
export function portico(o, u0, u1, v, h, baja = 4.4) { viga(o, '#8b9499', 0.24, [u0, v, 0], [u0, v, h]); viga(o, '#8b9499', 0.24, [u1, v, 0], [u1, v, h]); viga(o, '#8b9499', 0.24, [u0, v, h], [u1, v, h]); for (let i = 1; i < 4; i++) { const u = u0 + ((u1 - u0) * i) / 4; lin(o, '#7c4a38', 0.2, [u, v, h], [u, v, h - 1]); lin(o, '#2b2f31', 0.05, [u, v, h - 0.9], [u, v, baja]); tubo(o, u, v, 0.22, 0, baja - 1.2, '#a9b0ae', 0.16, 6, null); tubo(o, u, v, 0.26, baja - 1.3, baja + 0.1, '#a8643c', 0.18, 7, '#8a4f2e'); } }
export const tuberia = (o, color, g, ...ps) => { viga(o, color, g, ...ps); for (let i = 0; i + 1 < ps.length; i++) { const [a, b] = [ps[i], ps[i + 1]], L = Math.hypot(...a.map((x, k) => x - b[k])), n = Math.floor(L / 3); for (let j = 1; j <= n; j++) { const t = j / (n + 1), p = a.map((x, k) => x + (b[k] - x) * t), d = a.map((x, k) => ((b[k] - x) / L) * 0.1); lin(o, mezcla(color, '#22282a', 0.3), g * 1.28, p.map((x, k) => x - d[k]), p.map((x, k) => x + d[k])); } } };
/** Balsa abierta con sus muros, el agua y una pasarela. */
export function balsa(o, u0, v0, u1, v1, h, agua = '#3c8fb5', muro = '#d5d0c2', lineas = 0) { const g = 0.35; for (const [a, b, c, d] of [[u0, v0, u1, v0 + g], [u0, v1 - g, u1, v1], [u0, v0 + g, u0 + g, v1 - g], [u1 - g, v0 + g, u1, v1 - g]]) o.caja(a, b, c, d, 0, h, muro, 'liso', mezcla(muro, '#ffffff', 0.3)); o.suelo(u0 + g, v0 + g, u1 - g, v1 - g, h - 0.35, agua); for (let i = 1; i <= lineas; i++) { const u = u0 + ((u1 - u0) * i) / (lineas + 1); caj(o, u - 0.12, v0 + g, u + 0.12, v1 - g, h - 0.6, h - 0.05, muro); } baranda(o, h, [[u0 + 0.15, v0 + 0.15], [u1 - 0.15, v0 + 0.15], [u1 - 0.15, v1 - 0.15]], '#8b9499', 0.9); }

/** Grúa y andamio mientras dura una mejora. */
export function enReforma(o, p) { const k = 13.6, v = -17.8; viga(o, '#e0a11b', 0.7, [k - 1.6, 16.4, 0], [k - 1.6, 16.4, 34]); viga(o, '#e0a11b', 0.55, [k + 1.6, 16.4, 33], [-9, 16.4, 33]); lin(o, '#33383b', 0.08, [-5, 16.4, 33], [-5, 16.4, 26]); caj(o, -5.9, 15.7, -4.1, 17.1, 24.8, 26.1, '#a9a294'); lin(o, '#e0a11b', 0.18, [k - 1.6, 16.4, 34], [k - 1.6, 16.4, 37]); lin(o, '#33383b', 0.08, [k - 1.6, 16.4, 37], [-6, 16.4, 33.2]); caj(o, k - 2.6, 15.4, k - 0.6, 17.4, 31.2, 33, '#33424a'); for (let u = -12.6; u < 12; u += 2.8) { caj(o, u, v, u + 2.6, v + 0.1, 0.1, 1.7, p.id % 2 ? '#d9503f' : '#e0b02c'); caj(o, u + 0.3, v - 0.05, u + 2.3, v, 0.7, 1.1, '#f7f1e3'); } }
