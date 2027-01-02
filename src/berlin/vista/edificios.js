// Los solares de Berlín: el suelo limpio del principio, las casas de alquiler en manzana cerrada y lo que cada lado levanta encima.
// La ciudad se corta en cuadros; cuando cambia un solar solo se rehace su cuadro.
import * as THREE from 'three';
import { conDetalle, noche } from '../../vista/detalle.js';
import { fundirCapas, Piezas } from '../../vista/geometria.js';
import { conNieve, LAMINAS, pila } from './texturas.js';
import { detallar, obraDe } from './detalles.js';
import { ALTO_NUEVO, campamento, NUEVOS, pila as pilaDe, solar } from './nuevos.js';
import { alBorde, patios } from './trazado.js';
import { INICIO } from '../simulacion/partida.js';
import { esfera, tubo } from '../../vista/enseres.js';

/** Hasta dónde se dibuja lo menudo de patios y azoteas: colada, leña, antenas y sillas. */
const MENUDO = 230;
const CUADRO = 260, CAPAS = ['liso', ...Object.keys(LAMINAS)];
const azar = (n) => { const s = Math.sin(n * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); };
const elige = (l, n) => l[Math.floor(azar(n) * l.length) % l.length];
const VIEJO = ['#cbbb9c', '#b3a791', '#c9ad80', '#aba79b', '#d3c3a0', '#b89678', '#9d9a90', '#c09d84', '#a9ad97', '#c7b48c'], PINTADO = [['#ead49c', '#dcae7c', '#c9d6c6', '#e6b89a', '#b8cad6', '#efe4c6', '#cf9f82', '#e4dcca', '#d8c48a', '#a9bca6'], ['#c2b69e', '#b0a48f', '#c4ae86', '#a7a398', '#b9a58a', '#c8b89a', '#ab9c88', '#a3a294', '#b89c80']], NUEVO = ['#e6c98f', '#e2ab86', '#c4d3cf', '#efdcb4', '#d99d88', '#cbd6de', '#e8ddc8', '#c9b7d0'];
const TEJADO = ['#7d5145', '#6e483f', '#875848', '#5a5a60', '#745248', '#65493f', '#505358'], LADRILLO = ['#93655a', '#875a4c', '#9a6a58', '#7f5548'];

/** Casas con medianera de ladrillo; las demás de posguerra la llevan de hormigón. */
const LADRILLERO = new Set(['altbau', 'casita', 'obrador']);
/** Una pieza de obra en coordenadas del solar: u a lo largo de la calle, v hacia dentro (la calle queda en −13). */
const VENTANAS = new Set(['altbau', 'trasera', 'bajos', 'moderna', 'balcon', 'panel']), VIVIENDA = new Set(['altbau', 'casita', 'privada', 'pisos', 'social', 'panel', 'palacio']);
export class Taller {
  constructor(capas, p) { this.c = capas; this.p = p; this.k = Math.cos(p.r); this.s = Math.sin(p.r); this.m = p.s + p.id * 0.37; }
  de(capa, color) { return (this.c[capa] ??= new Piezas()).tinte(color); }
  en(u, v, h) { const { p, k, s } = this; return [p.x + u * k - v * s, p.y + u * s + v * k, h]; }
  no(u, v, h) { return [u * this.k - v * this.s, u * this.s + v * this.k, h]; }
  cara(capa, color, a, b, h0, h1, piso = 3.8, bah = 3.25, v0 = 0, h2 = h1) { if (this.cierre && VENTANAS.has(capa)) capa = this.cierre; if (capa === 'sorda' && this.p.a >= 1946 && this.p.d < 2 && !LADRILLERO.has(this.p.k)) capa = 'hormigon'; // pared de a hasta b vista desde la derecha del recorrido
    const du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv), U = Math.max(1, Math.round(l / bah)) / 4, V = (h) => v0 + (h - h0) / (piso * 4), o = Math.floor(azar(this.m + a[0]) * 4) / 4;
    this.de(capa, color).cuadro(this.en(...a, h0), this.en(...b, h0), this.en(...b, h2), this.en(...a, h1), this.no(dv / l, -du / l, 0), [[o, v0], [o + U, v0], [o + U, V(h2)], [o, V(h1)]]);
  }
  /** Bloque. caras: qué lámina lleva cada lado [calle, derecha, fondo, izquierda]; null no se dibuja. */
  bloque(u0, v0, u1, v1, h0, h1, caras, color, { piso = 3.8, bah = 3.25, techo = 'tela', cTecho = '#6f6e70', cSorda = null } = {}) {
    const e = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; caras = Array.isArray(caras) ? caras : [caras, caras, caras, caras];
    caras.forEach((c, i) => { if (c) this.cara(c, c === 'sorda' && cSorda ? cSorda : color, e[i], e[(i + 1) % 4], h0, h1, c === 'sorda' || c === 'pintada' ? 5.5 : piso, c === 'sorda' || c === 'pintada' ? 5.5 : bah); });
    if (techo) this.tapa(techo, cTecho, u0, v0, u1, v1, h1);
  }
  tapa(capa, color, u0, v0, u1, v1, h, esc = 0.09) { this.de(capa, color).cuadro(this.en(u0, v0, h), this.en(u1, v0, h), this.en(u1, v1, h), this.en(u0, v1, h), [0, 0, 1], [[u0 * esc, v0 * esc], [u1 * esc, v0 * esc], [u1 * esc, v1 * esc], [u0 * esc, v1 * esc]]); }
  agua(capa, color, a, b, c, d) { // faldón inclinado
    const q = [a, b, c, d].map((p) => this.en(...p)), x = q[1].map((v, i) => v - q[0][i]), y = q[3].map((v, i) => v - q[0][i]), n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...n), L = Math.hypot(...x), H = Math.hypot(...y);
    this.de(capa, color).cuadro(...q, n.map((v) => v / l), [[0, 0], [L * 0.09, 0], [L * 0.09, H * 0.09], [0, H * 0.09]]);
  }
  tri(capa, color, a, b, c, n) { const s = this.de(capa, color), N = this.no(...n); [a, b, c].forEach((p, i) => s.vertice(...this.en(...p), N, [0, 1, 0.5][i], i === 2 ? 0.5 : 0)); }
  /** Tejado berlinés: faldón empinado a la calle y cubierta casi plana hacia el patio. */
  tejado(u0, v0, u1, v1, h, color, alto = 3.6) {
    const c = v0 + (v1 - v0) * 0.34, f = h + alto * 0.45; this.agua('teja', color, [u0, v0 - 0.4, h], [u1, v0 - 0.4, h], [u1, c, h + alto], [u0, c, h + alto]); this.agua('tela', '#5d5a5a', [u0, c, h + alto], [u1, c, h + alto], [u1, v1, f], [u0, v1, f]);
    for (const [u, s] of [[u0, -1], [u1, 1]]) { const P = [[u, v0, h], [u, v1, h], [u, v1, f], [u, c, h + alto]]; const q = this.de('sorda', '#c4b69e'), N = this.no(s, 0, 0), o = s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (const i of o) q.vertice(...this.en(...P[i]), N, P[i][1] * 0.045, P[i][2] * 0.045); }
    this.cara('altbau', '#8f8575', [u1, v1], [u0, v1], h, f, 40, 40);
  }
  barra(capa, color, a, b, g, alto) { this.de(capa, color).barra(this.en(...a), this.en(...b), g, alto); }
}

const casaVieja = (t, F, p, fachada, color, pisos, teja, zoc = 'bajos') => {
  const H = 4.6 + pisos * 3.8, n = azar(t.m * 3) < 0.5 ? 1 : -1, piel = fachada;
  t.cara(zoc, color, [-13, -12.4], [13, -12.4], 0.1, 4.6, 4.6, 6.5, Math.floor(azar(t.m) * 4) / 4); t.cara(piel, color, [-13, -12.4], [13, -12.4], 4.6, H); t.cara('trasera', elige(['#cdbfa4', '#c4b59c', '#d3c2a2', '#c0b9a6'], t.m * 6), [13, -0.6], [-13, -0.6], 0.1, H);
  for (const [u, a, b] of [[13, -12.4, -0.6], [-13, -0.6, -12.4]]) t.cara('sorda', elige(['#cfc1a6', '#d6c4a2', '#c6bca8', '#cbb59a'], t.m * 2), [u, a], [u, b], 0.1, H, 5.5, 5.5);
  t.bloque(n > 0 ? 4 : -13, -0.6, n > 0 ? 13 : -4, 12.6, 0.1, H - 3.8, [null, n > 0 ? 'sorda' : 'trasera', 'trasera', n > 0 ? 'trasera' : 'sorda'], elige(['#cbbda2', '#d0bd9c', '#c0b7a4'], t.m * 4), { techo: null, cSorda: '#c9bca4' });
  { const a = n > 0 ? 4 : -13, b = n > 0 ? 13 : -4, h = H - 3.8, alta = n > 0 ? b : a, baja = n > 0 ? a : b, P = (u, v) => [u, v, u === alta ? h + 1.7 : h]; t.agua('tela', '#6d6863', P(a, -0.6), P(b, -0.6), P(b, 12.8), P(a, 12.8)); t.cara('sorda', '#c9bca4', [alta, n > 0 ? -0.6 : 12.6], [alta, n > 0 ? 12.6 : -0.6], h, h + 1.7, 5.5, 5.5); for (const [v, s] of [[12.6, 1]]) t.tri('sorda', '#c9bca4', ...(n > 0 ? [[b, v, h], [a, v, h]] : [[b, v, h], [a, v, h]]), [alta, v, h + 1.7], [0, s, 0]); void baja; if (F) { const c = (a + b) / 2, z = h + 0.9; F.bloque(c - 0.7, 3, c + 0.7, 4.4, z - 0.6, z + 1.9, 'liso', '#8a5543', { techo: 'liso', cTecho: '#2a2220' }); F.bloque(c - 2.6, 7, c - 1.2, 8.8, z - 0.7, z + 0.35, 'liso', '#8d9296', { techo: 'liso', cTecho: '#33444f' }); F.barra('liso', '#6f7478', [n > 0 ? 3.9 : -3.9, 12.5, 0.1], [n > 0 ? 3.9 : -3.9, 12.5, h], 0.14); } }
  t.tejado(-13, -12.4, 13, -0.6, H, teja);
  // cornisa a la calle: se ve de lejos porque parte la luz
  const M = '#efe8d8', est = Math.floor(azar(t.m * 13) * 5); { t.barra('liso', M, [-13, -12.72, H - 0.15], [13, -12.72, H - 0.15], 0.7, 0.55); t.barra('liso', color, [-13, -12.6, H - 0.7], [13, -12.6, H - 0.7], 0.4, 0.5); }
  t.barra('liso', M, [-13, -12.56, 4.62], [13, -12.56, 4.62], 0.34, 0.34);
  if (est === 0) { // hastial en el centro de la fachada
    const a = -4.4, b = 4.4, z = H + 3; t.cara(piel, color, [a, -12.45], [b, -12.45], H, z, 3.8, 4.4); for (const [u, q] of [[a, -1], [b, 1]]) t.tri('liso', color, ...(q > 0 ? [[u, -12.45, H], [u, -8.2, z], [u, -12.45, z]] : [[u, -8.2, z], [u, -12.45, H], [u, -12.45, z]]), [q, 0, 0]);
    t.tri('liso', M, [a, -12.45, z], [b, -12.45, z], [0, -12.45, z + 2.7], [0, -1, 0]); t.agua('teja', teja, [a - 0.3, -12.7, z - 0.1], [0, -12.7, z + 2.8], [0, -3.6, z + 2.8], [a - 0.3, -7.6, z - 0.1]); t.agua('teja', teja, [0, -12.7, z + 2.8], [b + 0.3, -12.7, z - 0.1], [b + 0.3, -7.6, z - 0.1], [0, -3.6, z + 2.8]);
  }
  if (F) { const f = F; for (let i = 0; i < 3; i++) { const u = -9 + i * 8 + azar(t.m + i) * 3; if (!(est === 0 && u > -6 && u < 4.5)) { f.bloque(u, -5, u + 1.5, -3.6, H + 1, H + 5.2, 'liso', '#8a5543', { techo: 'liso', cTecho: '#2a2220' }); f.barra('liso', '#a56a55', [u - 0.15, -4.3, H + 4.9], [u + 1.65, -4.3, H + 4.9], 1.7, 0.3); } }
    if (fachada === 'altbau') {
      if (est > 1) for (const u of [-10.6, -3.4, 3.8, 10.2]) if (azar(t.m + u) < 0.8) { const a = u - 0.9, b = u + 0.9, z = H + 2.5; f.cara('liso', '#e9e2d2', [a, -11.7], [b, -11.7], H + 0.5, z); f.cara('liso', '#3b4a56', [a + 0.3, -11.74], [b - 0.3, -11.74], H + 0.85, z - 0.25); for (const [w, q] of [[a, -1], [b, 1]]) f.tri('liso', '#6d6a68', ...(q > 0 ? [[w, -11.7, H + 0.5], [w, -9.3, z], [w, -11.7, z]] : [[w, -9.3, z], [w, -11.7, H + 0.5], [w, -11.7, z]]), [q, 0, 0]); f.agua('tela', '#66625f', [a - 0.2, -12, z], [b + 0.2, -12, z], [b + 0.2, -8.9, z + 0.35], [a - 0.2, -8.9, z + 0.35]); } // buhardillas
      if (est === 1 || est === 2) for (const u of [-8, 5]) { const a = u, b = u + 3.4, z = 4.6 + 3.8 * 3; f.bloque(a, -13.6, b, -12.4, 5, z, [piel, 'liso', null, 'liso'], color, { techo: 'liso', cTecho: '#7d8f86' }); f.barra('liso', M, [a - 0.15, -13, 4.85], [b + 0.15, -13, 4.85], 1.35, 0.4); f.barra('liso', M, [a - 0.15, -13, z], [b + 0.15, -13, z], 1.4, 0.3); } // miradores
      else if (est === 3) for (let k = 1; k < pisos; k++) for (const u of [-6.5, 6.5]) { const h = 4.7 + k * 3.8, a = u - 1.5, b = u + 1.5; f.barra('liso', M, [a, -13, h], [b, -13, h], 1.2, 0.24); for (const w of [-13.52]) { f.barra('liso', '#2f3336', [a, w, h + 1.05], [b, w, h + 1.05], 0.08); for (let q = a; q <= b + 0.01; q += 0.5) f.barra('liso', '#2f3336', [q, w, h + 0.1], [q, w, h + 1.05], 0.05); } for (const q of [a, b]) f.barra('liso', '#2f3336', [q, -13.52, h + 1.05], [q, -12.4, h + 1.05], 0.08); } // balcones de hierro
      for (let k = 2; k <= pisos; k += 2) if (est === 4) f.barra('liso', M, [-13, -12.52, 4.6 + (k - 1) * 3.8 + 0.02], [13, -12.52, 4.6 + (k - 1) * 3.8 + 0.02], 0.26, 0.26); if (est > 2) for (const u of [-12.6, 12.6]) for (let h = 4.9; h < H - 1.2; h += 0.95) f.barra('liso', M, [u - 0.4, -12.46, h + 0.4], [u + 0.4, -12.46, h + 0.4], 0.16, 0.7); // sillares en las esquinas
    } }
};
/** Un derribo reciente: cascote que baja según lo recogen las cuadrillas. */
const derribo = (t, F, p) => { const q = Math.min(2, p.e); t.tapa('liso', '#83796a', -13, -13, 13, 13, 0.13); if (q > 0.05) monton(t, -11, -10, 11, 9, 0.5 + q * 1.3, t.m); if (F) for (let i = 0; i < 6; i++) { const u = -9 + azar(t.m + i) * 18, v = -8 + azar(t.m * 2 + i) * 14; F.barra('liso', i % 3 ? '#4a382b' : '#6b5a4c', [u, v, 0.5], [u + azar(i) * 4 - 2, v + 2.4, 0.9 + q], 0.2); } };
const monton = (t, u0, v0, u1, v1, h, n) => { const N = 6, M = 5, z = (i, j) => (i === 0 || j === 0 || i === N || j === M ? 0.12 : h * (0.45 + 0.75 * azar(n + i * 3.1 + j * 7.7))), P = (i, j) => [u0 + ((u1 - u0) * i) / N + (azar(n + i + j * 3) - 0.5) * 2, v0 + ((v1 - v0) * j) / M, z(i, j)]; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) t.agua('escombro', '#b3aca2', P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)); };
const letrero = (F, u, v, w, h, h1, color, luces, l = 0.5) => { if (!F) return; F.bloque(u, v - l, u + w, v, h, h1, 'liso', '#2a2c2e', { techo: 'liso', cTecho: '#2a2c2e' }); const a = F.en(u + 0.2, v - l - 0.06, h + 0.2), b = F.en(u + w - 0.2, v - l - 0.06, h + 0.2); luces.push([a, b, h1 - h - 0.4, color, F.no(0, -1, 0)]); };
const NEON = ['#ff5a4a', '#4ac8ff', '#ffd25a', '#7dff9a', '#ff7ad0', '#ffffff'];

const TIPOS = {
  ...NUEVOS,
  altbau: (t, F, p, x) => casaVieja(t, F, p, 'altbau', x.anyo < 1953 ? elige(VIEJO, t.m * 2) : elige(PINTADO[x.este], t.m * 2), 3 + (azar(t.m * 9) < 0.72 ? 1 : 0), elige(TEJADO, t.m)),
  loft: (t, F, p) => { casaVieja(t, F, p, 'altbau', elige(NUEVO, t.m * 2), 4, '#5a4a4a'); if (F) F.bloque(-7, -9.5, 7, -4, 21, 25.6, 'vidrio', '#e8ecee', { cTecho: '#4e5254' }); },
  privada: (t, F, p) => { const c = elige(['#d9cfb8', '#cfd4d2', '#dcc7a6', '#c9cbbd', '#d8c0b0'], t.m), H = 4 + (4 + (p.id % 2)) * 3; t.cara('tienda', '#e8e6e0', [-13, -12.4], [13, -12.4], 0.1, 4, 4, 6.5); t.bloque(-13, -12.4, 13, 0, 4, H, ['moderna', 'sorda', 'balcon', 'sorda'], c, { piso: 3, bah: 4.3, cSorda: '#cbb9a5' }); t.bloque(-13, -11.8, 13, 0, 0.1, 4, [null, 'sorda', 'moderna', 'sorda'], c, { techo: null }); },
  social: (t, F, p) => { const H = 8 * 2.9 + 1; t.tapa('liso', '#77885a', -13, -13, 13, 13, 0.2); t.bloque(-12, -7, 12, 4, 0.1, H, ['balcon', 'sorda', 'moderna', 'sorda'], elige(['#e4dcc8', '#d5dad8', '#e2cfae'], t.m), { piso: 2.9, bah: 4, cSorda: elige(['#d8c7a4', '#b8c8cc', '#dcae90'], t.m) }); F?.bloque(-2, -3, 3, 1, H, H + 3, 'liso', '#c9c4b8'); },
  comercio: (t, F, p, x) => { if (p.a < 1940) { casaVieja(t, F, p, 'altbau', elige(VIEJO, t.m * 2), 3, elige(TEJADO, t.m), 'tienda'); if (x.anyo > 1949 && !p.d) { letrero(F, -9, -12.6, 12, 5, 6.6, elige(NEON, t.m), x.luces); x.cartel = [-3, -13.2, 5.35, 11.4, 0.9]; } return; } const alto = x.anyo > 1955 ? 4 : 2, H = 5 + alto * 3.3; t.cara('tienda', '#f4f0e8', [-13, -12.6], [13, -12.6], 0.1, 5, 5, 6.5); t.bloque(-13, -12.6, 13, 6, 5, H, [x.anyo > 1962 ? 'vidrio' : 'moderna', 'sorda', 'moderna', 'sorda'], elige(['#d8d2c4', '#c8ccc9', '#d6c3a5'], t.m), { piso: 3.3, bah: 4.3 }); t.bloque(-13, -12, 13, 6, 0.1, 5, [null, 'sorda', 'sorda', 'sorda'], '#b9b2a6', { techo: null }); t.barra('liso', '#e8e4da', [-13, -13.6, 4.8], [13, -13.6, 4.8], 2, 0.25); if (x.anyo > 1948) { const w = 11 + azar(t.m) * 6; letrero(F, -9, -12.6, w, H - 2.4, H, elige(NEON, t.m), x.luces); x.cartel = [-9 + w / 2, -13.2, H - 1.9, w - 0.8, 1.4]; } if (x.anyo > 1953 && azar(t.m * 4) < 0.5) letrero(F, 10, -13.8, 1.6, 6, H - 1, elige(NEON, t.m * 8), x.luces, 0.2), [7, H - 2].forEach((h) => F?.barra('liso', '#2a2c2e', [10.8, -12.5, h], [10.8, -13.9, h], 0.2)); },
  tienda: (t, F, p) => { if (p.a < 1940) { casaVieja(t, F, p, 'altbau', elige(VIEJO, t.m * 2), 3, elige(TEJADO, t.m), 'tienda'); return; } t.cara('tienda', '#cfcabd', [-13, -12.6], [13, -12.6], 0.1, 5, 5, 6.5); t.bloque(-13, -12.6, 13, 2, 5, 14.6, ['moderna', 'sorda', 'moderna', 'sorda'], elige(['#b9b3a4', '#adaba0', '#bcae96'], t.m), { piso: 3.2, bah: 4.3 }); t.bloque(-13, -12, 13, 2, 0.1, 5, [null, 'sorda', 'sorda', 'sorda'], '#a39c8f', { techo: null }); F?.bloque(-8, -13, 6, -12.6, 5, 6.4, 'liso', '#7d2f28', { techo: 'liso' }); },
  industria: (t, F, p, x) => nave(t, F, p, x, elige(LADRILLO, t.m), 0), veb: (t, F, p, x) => nave(t, F, p, x, elige(['#8f6350', '#9b8f80', '#86594a'], t.m), 1), vacia: (t, F, p) => { nave(t, F, p, { humos: [] }, '#8a6a5a', 2); },
  club: (t, F, p, x) => { nave(t, F, p, { humos: [] }, '#7c5b4d', 2); t.cara('pintada', '#c9b2a2', [-13, -12.7], [13, -12.7], 0.1, 7, 14, 6.5); letrero(F, -3, -12.8, 7, 6, 8, '#ff4fd0', x.luces); letrero(F, 7, -12.8, 3, 2, 5, '#4affd8', x.luces); },
  oficinas: (t, F, p) => { const H = (9 + (p.id % 7)) * 3.6 + 5; t.bloque(-13, -13, 13, 11, 0.1, 5, 'tienda', '#dfe2e2', { piso: 5, bah: 6.5, cTecho: '#8d9092' }); t.bloque(-9, -8, 9, 6, 5, H, 'vidrio', elige(['#cfd9de', '#bccad2', '#d6d2c6'], t.m), { piso: 3.6, bah: 3 }); F?.bloque(-4, -4, 4, 2, H, H + 3.4, 'liso', '#a4a8aa'); },
  ministerio: (t, F, p) => { t.bloque(-13, -11, 13, 13, 0.1, 21, 'vidrio', '#e8eef0', { piso: 4.2, bah: 3.25 }); for (const u of [-12, -4, 4, 12]) t.barra('liso', '#e9e7e0', [u, -13, 0], [u, -13, 23], 1); t.barra('liso', '#e9e7e0', [-13, -11.8, 23], [13, -11.8, 23], 3.4, 0.8); },
  taller: (t, F, p) => { t.bloque(-13, -12, 13, 12, 0.1, 10, ['vidrio', 'liso', 'liso', 'liso'], '#c3cace', { piso: 5, bah: 4 }); t.bloque(-6, -8, 12, 8, 10, 14, 'vidrio', '#dfe6e8', { piso: 4 }); },
  pisos: (t, F, p) => { const c = elige(['#a3705a', '#8f7566', '#b39479'], t.m), H = 4 * 3.1 + 1; t.bloque(-13, -9, 13, 3, 0.1, H, ['moderna', 'sorda', 'moderna', 'sorda'], c, { piso: 3.1, bah: 3.7, techo: null }); t.tejado(-13, -9, 13, 3, H, elige(TEJADO, t.m), 4); t.tapa('liso', '#6f7a54', -13, -13, 13, -9, 0.16); },
  palacio: (t, F, p) => { const c = elige(['#d9c7a2', '#d3bd98', '#cfc5b0'], t.m), H = 5 + 7 * 3.6; t.cara('tienda', '#d9ceb8', [-13, -12.4], [13, -12.4], 0.1, 5, 5, 6.5); t.bloque(-13, -12.4, 13, 1, 5, H, ['palacio', 'sorda', 'moderna', 'sorda'], c, { piso: 3.6, bah: 3.25, cSorda: c, cTecho: '#a99c86' }); t.bloque(-13, -12, 13, 1, 0.1, 5, [null, 'sorda', 'moderna', 'sorda'], c, { techo: null, cSorda: c }); t.barra('liso', '#efe4c8', [-13, -13, H], [13, -13, H], 1.3, 1.1); t.barra('liso', '#efe4c8', [-13, -12.8, 5.2], [13, -12.8, 5.2], 0.9, 0.7); if (F) { for (let u = -12; u < 13; u += 3) F.barra('liso', '#efe4c8', [u, -12.4, H + 0.5], [u, -12.4, H + 2], 0.7); if (p.id % 3 === 0) F.bloque(-5, -11, 5, -3, H, H + 7, 'palacio', c, { cTecho: '#7f8f86' }); } },
  panel: (t, F, p) => { const H = 11 * 2.8 + 1; t.tapa('liso', '#7b8060', -13, -13, 13, 13, 0.16); t.bloque(-13, -6, 13, 6, 0.1, H, ['panel', 'sorda', 'balcon', 'sorda'], elige(['#c9c4b6', '#bfc0b8', '#cdbfa6'], t.m), { piso: 2.8, bah: 3.7, cSorda: '#c2bcae' }); F?.bloque(-3, -2, 2, 2, H, H + 2.6, 'liso', '#a5a196'); },
  escuela: (t, F, p) => { t.tapa('liso', '#8d8574', -13, 0, 13, 13, 0.16); t.bloque(-12, -11, 12, 0, 0.1, 13, ['fabrica', 'sorda', 'fabrica', 'sorda'], '#a8604a', { piso: 4.3, bah: 4, techo: null }); t.tejado(-12, -11, 12, 0, 13, '#6b4640', 4.4); if (F) { F.bloque(-2, -8, 2, -4, 15, 22, 'liso', '#b7785f', { cTecho: '#4f6a5e' }); F.tapa('liso', '#d8c78f', -8, 4, -1, 10, 0.2); } },
  hospital: (t, F, p) => { const c = '#dcd8cc'; t.tapa('liso', '#76855c', -13, -13, 13, 13, 0.16); t.bloque(-12, -3, 12, 6, 0.1, 18, ['moderna', 'moderna', 'moderna', 'moderna'], c, { piso: 3.5, bah: 3.5 }); for (const u of [-12, 5]) t.bloque(u, -11, u + 7, -3, 0.1, 14.5, ['moderna', 'moderna', null, 'moderna'], c, { piso: 3.5, bah: 3.5 }); F?.bloque(-2.5, -3.6, 2.5, -3, 14, 16.5, 'liso', '#2f6f9c'); },
  parque: (t, F, p, x) => { t.tapa('liso', '#6f8450', -13, -13, 13, 13, 0.14); t.tapa('liso', '#b7a988', -13, -1.4, 13, 1.4, 0.2); t.tapa('liso', '#b7a988', -1.4, -13, 1.4, 13, 0.19); for (const [u, v] of [[-8, -8], [8, -8], [-8, 8], [8, 8], [-8, 0], [8, 0]].slice(0, 4)) x.arboles.push([...t.en(u, v, 0.1), 9 + azar(t.m + u) * 2]); if (F) { F.barra('liso', '#7a7268', [0, 0, 0.2], [0, 0, 1.4], 3); F.barra('liso', '#4e6e5e', [0, 0, 1.4], [0, 0, 3.6], 0.9); for (const [u, v] of [[-4, 3], [4, -3]]) F.barra('liso', '#4c3626', [u - 1.4, v, 0.6], [u + 1.4, v, 0.6], 0.6, 0.14); } },
  huerto: (t, F, p) => { t.tapa('huerto', '#ffffff', -13, -13, 13, 13, 0.2, 0.06); if (F) { F.bloque(6, 6, 10, 10, 0.1, 2.6, 'liso', '#6b5340', { cTecho: '#4c4640' }); for (const v of [-13, 13]) for (let u = -13; u < 13; u += 3.2) F.barra('liso', '#6e5a44', [u, v, 0.1], [u, v, 1.3], 0.18); } },
  cine: (t, F, p, x) => { const c = '#c8b48e'; t.bloque(-12, -12, 12, 11, 0.1, 13, ['liso', 'sorda', 'sorda', 'sorda'], c, {}); t.cara('tienda', '#d9cfb8', [-12, -12.3], [12, -12.3], 0.1, 4.6, 4.6, 6); t.barra('liso', '#7a2a26', [-10, -13.2, 5.2], [10, -13.2, 5.2], 2.6, 0.9); letrero(F, -8, -12.2, 16, 7.4, 10.4, x.anyo > 1948 ? '#ffcf5a' : '#8a7a5a', x.luces); x.cartel = [0, -12.8, 8.1, 15, 1.5, 1]; },
  comedor: (t, F, p, x) => { t.tapa('liso', '#8a7e6a', -13, -13, 13, 13, 0.14); t.bloque(-10, -6, 10, 3, 0.1, 3.6, 'moderna', '#a59a84', { piso: 3.6, techo: null }); t.agua('tela', '#7a7a78', [-10.4, -6.4, 3.5], [10.4, -6.4, 3.5], [10.4, -1.5, 6], [-10.4, -1.5, 6]); t.agua('tela', '#7a7a78', [10.4, 3.4, 3.5], [-10.4, 3.4, 3.5], [-10.4, -1.5, 6], [10.4, -1.5, 6]); x.humos.push(t.en(7, 0, 8)); F?.barra('liso', '#3a3a3a', [7, 0, 4], [7, 0, 8], 0.5); },
  carbonera: (t, F, p) => { t.tapa('liso', '#4a4643', -13, -13, 13, 13, 0.14); t.bloque(-12, 2, 12, 12, 0.1, 8, 'fabrica', '#8a5a48', { piso: 6, bah: 6 }); },
  radio: (t, F, p, x) => { t.bloque(-11, -8, 11, 4, 0.1, 11, 'moderna', '#c2b49a', { piso: 3.6 }); const H = 62; for (const [u, v] of [[-2, 5], [2, 5], [-2, 9], [2, 9]]) for (let k = 0; k < 6; k++) { const a = (h) => 1 - h / (H * 1.15); t.barra('liso', k % 2 ? '#d8d4ca' : '#b03a2e', [u * a(k * H / 6) , 7 + (v - 7) * a(k * H / 6), 0.1 + k * H / 6], [u * a((k + 1) * H / 6), 7 + (v - 7) * a((k + 1) * H / 6), (k + 1) * H / 6], 0.4); } if (F) x.luces.push([F.en(-0.6, 6.9, H), F.en(0.6, 6.9, H), 1.2, '#ff3a2a', F.no(0, -1, 0)]); },
  guarderia: (t, F, p) => { t.tapa('liso', '#7f8a5e', -13, -13, 13, 13, 0.14); t.bloque(-12, -2, 12, 7, 0.1, 7, 'moderna', '#d5c39a', { piso: 3.4, bah: 4 }); if (F) { F.tapa('liso', '#d6c48e', -10, -11, -3, -5, 0.2); F.barra('liso', '#b0463a', [4, -8, 0.1], [4, -8, 2.4], 0.2); F.barra('liso', '#b0463a', [8, -8, 0.1], [8, -8, 2.4], 0.2); F.barra('liso', '#3a6a8a', [4, -8, 2.4], [8, -8, 2.4], 0.2); } },
  cultura: (t, F, p) => { const c = '#cfc0a0'; t.bloque(-12, -7, 12, 10, 0.1, 14, ['palacio', 'sorda', 'sorda', 'sorda'], c, { piso: 6.5, bah: 6, cSorda: c }); for (let u = -11; u <= 11.1; u += 4.4) t.barra('liso', '#e4d9bf', [u, -11, 0.1], [u, -11, 11], 1.2); t.barra('liso', '#e4d9bf', [-12.4, -10, 11.8], [12.4, -10, 11.8], 5, 1.7); for (const v of [-12.5, -7.2]) t.tri('liso', '#d9cdb0', ...(v < -8 ? [[-12.4, v, 12.6], [12.4, v, 12.6]] : [[12.4, v, 12.6], [-12.4, v, 12.6]]), [0, v, 16.6], [0, v < -8 ? -1 : 1, 0]); t.agua('liso', '#e4d9bf', [-12.8, -12.7, 12.55], [0, -12.7, 16.75], [0, -7.1, 16.75], [-12.8, -7.1, 12.55]); t.agua('liso', '#e4d9bf', [0, -12.7, 16.75], [12.8, -12.7, 12.55], [12.8, -7.1, 12.55], [0, -7.1, 16.75]); },
  comisaria: (t, F, p) => { const c = '#8e8d86'; t.bloque(-13, -12, 13, 0, 0.1, 21, ['moderna', 'sorda', 'moderna', 'sorda'], c, { piso: 3.5, bah: 3.25, cSorda: '#8a857c' }); if (F) for (const u of [-6, 0, 5]) F.barra('liso', '#4a4a4a', [u, -6, 21], [u, -6, 27], 0.18); },
};
function nave(t, F, p, x, c, tono) {
  const H = 9, roto = tono === 2 || p.d === 1; t.tapa('liso', '#6f695f', -13, -13, 13, 13, 0.14); t.bloque(-13, -12.6, 13, 7, 0.1, H, 'fabrica', c, { piso: 4.6, bah: 3.25, techo: null }); for (let i = 0; i < 3; i++) { const v = -12.6 + i * 6.53; t.agua('tela', roto ? '#5c5650' : '#74726e', [-13, v + 6.53, H], [-13, v, H + 3.4], [13, v, H + 3.4], [13, v + 6.53, H]); t.cara(roto ? 'liso' : 'vidrio', roto ? '#4e5254' : '#cdd6da', [-13, v], [13, v], H, H + 3.4, 3.4, 3); for (const [u, s] of [[-13, -1], [13, 1]]) t.tri('liso', c, [u, v, H], [u, v + 6.53, H], [u, v, H + 3.4], [s, 0, 0]); }
  t.bloque(-13, 7, 2, 12.6, 0.1, 13.6, 'fabrica', c, { piso: 4.5, bah: 3.7 }); const h = 34 + azar(t.m) * 10; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, b = a + Math.PI / 4, R = 1.7, r = 1.1, C = Math.cos, S = Math.sin; t.agua('sorda', '#8f6455', [7 + R * C(a), 10 + R * S(a), 0.1], [7 + R * C(b), 10 + R * S(b), 0.1], [7 + r * C(b), 10 + r * S(b), h], [7 + r * C(a), 10 + r * S(a), h]); } if (!roto && !p.obra) x.humos.push(t.en(7, 10, h));
}
/** Lo que no llega a hacer manzana: detrás solo hay campo. */
/** Edificios que ya traen su patio puesto: detrás no llevan garajes. */
const SUELTO = new Set(['tejar', 'mercado', 'carbonera', 'comedor', 'escuela', 'guarderia', 'hospital', 'cocheras', 'social', 'panel', 'bomberos', 'guardia']);
const BAJOS = new Set(['barracon', 'bomba', 'huerto', 'parque', 'deposito']);
/** El suelo pisado de un patio, girado al azar para que no se repita. */
function terrazo(t, r, h) { const g = Math.floor(azar(t.m * 9.7) * 4), U = [[0, 0], [1, 0], [1, 1], [0, 1]], uv = U.map((_, i) => U[(i + g) % 4]); t.de('patio', '#ffffff').cuadro(t.en(-r, -r, h), t.en(r, -r, h), t.en(r, r, h), t.en(-r, r, h), [0, 0, 1], uv); }
/** La tapia que separa un patio del siguiente: de ladrillo con su albardilla, o valla de tablas cuando no había otra cosa. */
function tapia(t, F, q, n, x) {
  if (azar(t.m * 5.3) > 0.62) return; const s = azar(t.m * 2.1) < 0.5 ? -1 : 1, u = s * 11.6, a = -10.5, b = 9 + n * 2;
  if (n > 0.4 || x.anyo > 1950) { t.bloque(u - 0.16, a, u + 0.16, b, 0, 2.1, 'liso', elige(LADRILLO, t.m * 3), { techo: 'liso', cTecho: '#b5ab99' }); if (F) for (let v = a; v < b; v += 4) F.bloque(u - 0.28, v, u + 0.28, v + 0.5, 0, 2.3, 'liso', '#8a6152', { techo: 'liso', cTecho: '#b5ab99' }); }
  else if (F) for (let v = a, i = 0; v < b; v += 0.62, i++) F.bloque(u - 0.05, v, u + 0.05, v + 0.52, 0, 1.6 + azar(t.m + i) * 0.35, 'liso', elige(['#7a6248', '#8a7258', '#6b5642', '#94805f'], t.m + i), { techo: null });
}
/** Lo que se queda en un patio: la colada, la leña, el barreño y una bicicleta que alguien va a arreglar. */
function trastos(t, F, x) {
  const s = t.m, d = azar(s * 4.9);
  if (d < 0.62) { const v = 3 + azar(s) * 3, a = -7, b = 3; for (const u of [a, b]) { F.barra('liso', '#6d6a62', [u, v, 0], [u, v, 2.3], 0.1); F.barra('liso', '#6d6a62', [u, v - 0.7, 2.25], [u, v + 0.7, 2.25], 0.08); } const C = ['#f4f1e6', '#e9e4d4', '#8fa9bd', '#b86a58', '#f4f1e6', '#cbb06a', '#8c9a7c']; for (const w of [-0.6, 0.6]) for (let u = a + 0.5, i = 0; u < b - 0.9; i++) { const l = 0.6 + azar(s * 3 + i + w) * 0.9, c = C[Math.floor(azar(s + i * 1.7 + w) * 7)], h = 2.2 - 0.8 - azar(i + s) * 0.6; const k = 0.12 * Math.sin(i * 2.1 + s); F.agua('liso', c, [u, v + w + k, h], [u + l, v + w - k, h + 0.04], [u + l, v + w, 2.2], [u, v + w, 2.2]); F.agua('liso', c, [u + l, v + w - k - 0.02, h + 0.04], [u, v + w + k - 0.02, h], [u, v + w - 0.02, 2.2], [u + l, v + w - 0.02, 2.2]); u += l + 0.12 + azar(i * 3 + s) * 0.5; } }
  if (d > 0.35) { for (let i = 0; i < 9; i++) F.barra('liso', elige(['#8a6a48', '#a07c54', '#6f5338'], s + i), [-9, -8.6 + (i % 5) * 0.42, 0.3 + Math.floor(i / 5) * 0.4], [-6.4, -8.6 + (i % 5) * 0.42, 0.3 + Math.floor(i / 5) * 0.4], 0.36); }
  if (d > 0.5) { const u = 3 + d * 2, v = -8.8; for (const w of [0, 1.05]) for (let i = 0; i < 10; i++) { const a = i * 0.628, b = a + 0.628; F.barra('liso', '#26282a', [u + w + Math.cos(a) * 0.34, v, 0.45 + Math.sin(a) * 0.34], [u + w + Math.cos(b) * 0.34, v, 0.45 + Math.sin(b) * 0.34], 0.05); } const c = elige(['#2f4a5c', '#6a2f28', '#33433a'], s); for (const [a, b] of [[[0, 0.45], [0.35, 0.95]], [[0.35, 0.95], [0.9, 1]], [[0.35, 0.95], [0.45, 0.45]], [[0.45, 0.45], [0.9, 1]], [[1.05, 0.45], [0.88, 1.12]], [[0, 0.45], [0.45, 0.45]]]) F.barra('liso', c, [u + a[0], v, a[1]], [u + b[0], v, b[1]], 0.06); }
  if (x.anyo < 1953 && d > 0.2 && d < 0.7) { F.bloque(-2, -7, 1.4, -5.2, 0.1, 0.4, 'liso', '#5f4a36', { techo: 'huerto', cTecho: '#ffffff' }); }
}
/** Lo que hay detrás de las casas: cobertizos, casas traseras, huertos y árboles. Con el solar vacío no hay patio. */
function patio(t, F, q, x) {
  const n = azar(t.m * 3.7), v = q.de; if (v.obra || v.d > 1 || !v.k || BAJOS.has(v.k)) return;
  if (n < 0.55 && !q.lejos && !SUELTO.has(v.k)) terrazo(t, 12.4, 0.12); tapia(t, F, q, n, x);
  if (n < 0.34 && !q.lejos && (v.k === 'altbau' || (v.k === 'casita' && x.anyo > 1949))) { const H = v.k === 'altbau' ? 11 + azar(t.m) * 5 : 6.4, c = elige(['#b5a68c', '#c0b196', '#aba392', '#b9a58a'], t.m); t.bloque(-9, -5, 9, 5, 0.1, H, ['trasera', 'sorda', 'trasera', 'sorda'], c, { cSorda: '#a89b88', techo: null }); t.tejado(-9, -5, 9, 5, H, elige(TEJADO, t.m), 2.4); } else if (n < 0.55 && !q.lejos && !SUELTO.has(v.k)) { t.bloque(-9, -4, 9, 2, 0.1, 4, 'fabrica', '#8a6a5c', { piso: 4, bah: 4, cTecho: '#55504d' }); if (x.anyo > 1960 && F) for (let i = 0; i < 3; i++) F.bloque(-7 + i * 5, 4, -5.2 + i * 5, 8, 0.4, 1.5, 'liso', elige(['#a8423a', '#d6d2c4', '#3f6f94', '#c9b46a'], t.m + i)); }
  else if (n < 0.68 && x.anyo < 1956) t.tapa('huerto', '#ffffff', -9, -9, 9, 9, 0.18, 0.07); else { if (n > 0.82 && x.anyo > 1951) t.tapa('liso', '#68743f', -9.5, -9.5, 9.5, 9.5, 0.12); else terrazo(t, 10.6, 0.13); if (x.anyo > 1946) for (const [u, w] of [[-5, -4], [5, 3], [-3, 6]].slice(0, 1 + Math.floor(n * 10) % 3)) x.arboles.push([...t.en(u, w, 0.1), 7 + azar(t.m + u) * 4]); for (let i = 0; i < 4; i++) x.arboles.push([...t.en(-8.5 + azar(t.m + i * 3) * 17, i % 2 ? 8.6 : -8.6, 0.1), 1.6 + azar(t.m * 2 + i) * 1.4, 'mata']);
    if (F) { if (n > 0.82 && x.anyo > 1951) { F.tapa('liso', '#a0947e', -9.5, -0.9, 9.5, 0.9, 0.16); F.tapa('liso', '#a0947e', -0.8, 0.9, 0.8, 9.5, 0.15); } trastos(t, F, x); F.bloque(6, -8.4, 9, -5.8, 0.1, 2.3, 'liso', '#7a6248', { techo: 'liso', cTecho: '#4c4844' }); for (let i = 0; i < 3; i++) F.bloque(-8.6 + i * 1.1, 1.4, -7.8 + i * 1.1, 2.2, 0.1, 1.2, 'liso', '#6d7274', { techo: 'liso', cTecho: '#4c5052' }); } }
}
const OBRA = '#8a7a62';
function andamio(t, F, p, x) { // la obra crece piso a piso, con su andamio y su grúa
  const o = p.obra, f = 1 - Math.max(0, o.h) / o.t, alto = { panel: 31, oficinas: 40, palacio: 30, social: 24, ministerio: 21, barracon: 3, bomba: 1, huerto: 0.6, tejar: 5, casita: 10, comedor: 4, mercado: 5, obrador: 6, carbonera: 6, guarderia: 6, parque: 0.6, deposito: 21, cocheras: 8, tienda: 11, cine: 12 }[o.k] ?? 15, H = Math.max(1, alto * f); t.tapa('liso', '#8b7c66', -13, -13, 13, 13, 0.16); if (f < 0.12 || alto < 2) { for (const [u, v] of [[-10, -10], [10, -10]]) t.barra('liso', '#7a6248', [u, v, 0], [u, v, 2.4], 0.3); pilaDe(t, F, -8, 5, t.m); return; }
  t.bloque(-11, -11, 11, 2, 0.1, H, x.este && x.anyo > 1958 ? 'panel' : 'sorda', '#b9aa98', { piso: 3, techo: 'liso', cTecho: '#9a9184' }); for (let u = -12.4; u < 13; u += 4.13) t.barra('liso', OBRA, [u, -12.3, 0], [u, -12.3, H + 2.4], 0.22); for (let h = 2.4; h < H + 2; h += 3) { t.barra('liso', OBRA, [-12.4, -12.3, h], [12.4, -12.3, h], 0.2); t.barra('liso', '#a08a68', [-12.4, -11.7, h - 0.3], [12.4, -11.7, h - 0.3], 1, 0.12); }
  if (alto > 20) { const g = alto + 12; t.barra('liso', '#c89a2a', [9, 8, 0], [9, 8, g], 0.9); t.barra('liso', '#c89a2a', [15, 14, g], [-9, -10, g], 0.7); if (F) F.barra('liso', '#3a3a3a', [-5, -6, g], [-5, -6, H + 4], 0.12); }
}

/** Paredes ciegas donde cabe un mural: [u de la pared, v desde, v hasta, altura desde, altura hasta]. */
const CIEGA = { altbau: [13, -11.2, -1.8, 6.6, 15.6], casita: [13, -10, -2, 1.6, 8.4], privada: [13, -11, -1.2, 5.4, 14.6], pisos: [13, -8, 2, 3, 12], social: [12, -6.4, 3.4, 11, 20.6] };
/** Un mural en alguna medianera: en el Oeste se vende café; en el Este, paciencia. */
function mural(t, p, x) {
  const c = CIEGA[p.k], n = azar(t.m * 8.3 + 2); if (!c || x.anyo < 1951 || x.anyo > 2004 || n > (x.este ? 0.24 : 0.34) || (x.este && x.anyo > 1990)) return; const [U, a, b, h0, h1] = c, s = p.id % 2 ? 1 : -1, u = s * (U + 0.07), A = s > 0 ? [u, a] : [u, b], B = s > 0 ? [u, b] : [u, a], q = Math.floor(azar(t.m * 5.1) * 4), i = (q % 2) / 2, j = q > 1 ? 0 : 0.5;
  t.de(x.este ? 'lema' : 'anuncio', '#ffffff').cuadro(t.en(...A, h0), t.en(...B, h0), t.en(...B, h1), t.en(...A, h1), t.no(s, 0, 0), [[i + 0.004, j + 0.004], [i + 0.496, j + 0.004], [i + 0.496, j + 0.496], [i + 0.004, j + 0.496]]);
}

export class Edificios {
  constructor() {
    const { textura, capa } = pila(); this.capa = capa; this.textura = textura; this.grupo = new THREE.Group(); this.cuadros = new Map(); this.sucios = new Set(); this.ver = 900;
    this.mat = conNieve(conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'obra', true, { capas: textura }), true); this.neon = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false });
    this.sombra = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  }
  clave(p) { return `${Math.floor(p.x / CUADRO)},${Math.floor(p.y / CUADRO)}`; }
  /** Pone al día la lista de solares: los que acaban de aparecer al abrir una calle y, si la partida es otra, todos. */
  repartir(P, otra = true) {
    if (otra || !this.lista) { this.lista = new Map(); this.patios = new Map(); this.puestos = new Set(); for (const k of this.cuadros.keys()) this.sucios.add(k); this.detras ??= patios(P.red.mapa === this.mapa ? this.mapa : (this.mapa = P.mapa), (R, x, y) => this.vedado(R, x, y)); }
    if (P.m.propias) { this.relista(P); return; }
    for (const p of P.red.parcelas.values()) { if (this.puestos.has(p.id)) continue; this.puestos.add(p.id); const k = this.clave(p), mete = (M, q) => (M.get(k) ?? M.set(k, []).get(k)).push(q); mete(this.lista, p); for (const q of this.detras.get(p.id) ?? []) mete(this.patios, { ...q, de: p }); this.sucios.add(k); }
  }
  /** Con calles trazadas a mano pueden desaparecer solares y patios: se vuelve a repartir todo y solo se rehacen los cuadros que cambian. */
  relista(P) {
    const firma = (k) => `${(this.lista.get(k) ?? []).map((p) => p.id)}|${(this.patios.get(k) ?? []).length}`, antes = new Map([...this.lista.keys()].map((k) => [k, firma(k)])), R = P.red, libre = (q) => alBorde(R, q.x, q.y) > 9 && !R.vecinas(q).some((p) => p.id >= 1e6 && Math.hypot(p.x - q.x, p.y - q.y) < 23);
    this.lista = new Map(); this.patios = new Map(); this.puestos = new Set(); for (const p of R.parcelas.values()) { this.puestos.add(p.id); const k = this.clave(p), mete = (M, q) => (M.get(k) ?? M.set(k, []).get(k)).push(q); mete(this.lista, p); for (const q of this.detras.get(p.id) ?? []) if (libre(q)) mete(this.patios, { ...q, de: p }); }
    for (const k of new Set([...antes.keys(), ...this.lista.keys()])) if (antes.get(k) !== firma(k)) this.sucios.add(k);
  }
  /** Los solares con tiendas de campaña: tres por calle inicial, hasta que hay barracones para todos. */
  tiendas(P) { const n = P.lados.map((l) => (P.mes > 14 || P.unida ? 0 : Math.max(0, 3 - (l.hechas.barracon ?? 0)))), k = n.join(); if (k === this.lonas) return; this.lonas = k; const antes = this.campos ?? []; this.campos = INICIO.flatMap((id, l) => { const L = [...P.red.parcelas.values()].filter((p) => p.t === id && p.l === l); return [3, 6, 1].slice(0, n[l]).map((i) => L[Math.floor((i / 10) * L.length)]?.id); }); for (const i of [...antes, ...this.campos]) { const p = P.red.parcelas.get(i); if (p) this.ensuciar(p); } }
  vedado(R, x, y) { for (const [a, b] of [[0, 0], [11, 0], [-11, 0], [0, 11], [0, -11]]) { const c = R.celda(x + a, y + b); if (c < 0 || R.base[c]) return true; } return this.zonas?.(x, y) ?? false; }
  /** Lo construido cerca de un punto, con los patios de detrás: donde no crece hierba. */
  ocupan(x, y) { const i = Math.floor(x / CUADRO), j = Math.floor(y / CUADRO), r = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = `${i + a},${j + b}`; for (const p of this.lista?.get(k) ?? []) if ((p.d < 2 || p.obra) && Math.abs(p.x - x) < 32 && Math.abs(p.y - y) < 32) r.push(p); for (const q of this.patios?.get(k) ?? []) if (q.de.d < 2 && Math.abs(q.x - x) < 32 && Math.abs(q.y - y) < 32) r.push(q); } return r; }
  /** Qué casas están vacías: las que dejó quien se fue, con las persianas echadas, y las de la linde del Este, tapiadas desde el otoño de 1961. */
  cierre(p) { return !VIVIENDA.has(p.k) || p.obra || p.d ? '' : this.tapiadas?.has(p.id) ? 'tapiada' : azar(p.id * 1.93 + 4) < (this.huecas?.[p.l] ?? 0) ? 'cerrada' : ''; }
  cerrar(P, linde) {
    const H = P.lados.map((l) => (P.unida ? 0 : Math.round(Math.min(0.22, (l.vec.vacias / Math.max(1, l.pob)) * 3) * 25) / 25)), T = !P.unida && P.muro === 1 && P.mes > 194 ? linde().filter((p) => p.l === 1 && VIVIENDA.has(p.k)) : [], k = `${H}|${T.map((p) => p.id)}`; if (k === this.cerrado) return; const de = () => new Map([...P.red.parcelas.values()].map((p) => [p.id, this.cierre(p)])), antes = this.cerrado === undefined ? null : de(); this.cerrado = k; this.huecas = H; this.tapiadas = new Set(T.map((p) => p.id)); if (antes) for (const [id, c] of de()) if (c !== antes.get(id)) this.ensuciar(P.red.parcelas.get(id));
  }
  ensuciar(p) { this.sucios.add(this.clave(p)); }
  /** Rehace unos pocos cuadros por fotograma, primero los que se están mirando. */
  poner(P, x, y, cuantos = 2) {
    if (!this.sucios.size) return false; const d = (k) => { const [a, b] = k.split(',').map(Number); return Math.hypot((a + 0.5) * CUADRO - x, (b + 0.5) * CUADRO - y); }; const l = this.sucios.size > cuantos ? [...this.sucios].sort((a, b) => d(a) - d(b)).slice(0, cuantos) : [...this.sucios];
    for (const k of l) { this.sucios.delete(k); this.rehacer(P, k); } return true;
  }
  rehacer(P, k) {
    const lista = this.lista.get(k) ?? [], C = {}, D = {}, G = {}, anyo = 1945 + (P.mes + 6) / 12, x = { anyo, luces: [], arboles: [], humos: [], este: 0 };
    for (const p of lista) { if (p.tapa) continue; x.este = p.l; const t = new Taller(C, p), F = new Taller(D, p); t.cierre = this.cierre(p); if (p.obra) andamio(t, F, p, x); else if (p.d === 3 || !p.k) (this.campos?.includes(p.id) ? campamento : solar)(t, F, p, x); else if (p.d === 2) derribo(t, F, p); else { x.cartel = null; TIPOS[p.k]?.(t, F, p, x); if (!p.d) mural(t, p, x); if (p.d < 2) { const m = new Taller(G, p); detallar(p.k, obraDe(p, t, F), p, t, x, obraDe(p, m, m)); } } }
    for (const q of this.patios.get(k) ?? []) { x.este = q.de.l; patio(new Taller(C, q), new Taller(G, q), q, x); }
    const v = this.cuadros.get(k); if (v) for (const m of v.m) { this.grupo.remove(m); m.geometry.dispose(); }
    const m = [C, D, G].map((c, i) => { const q = fundirCapas(c, this.capa, this.mat); if (q) { q.castShadow = q.receiveShadow = true; q.userData.fino = i; q.geometry.computeBoundingSphere(); this.grupo.add(q); } return q; }).filter(Boolean);
    if (x.luces.length) { const s = new Piezas(); for (const [a, b, h, c, n] of x.luces) s.tinte(c).cuadro(a, b, [b[0], b[1], b[2] + h], [a[0], a[1], a[2] + h], n); const q = s.malla(this.neon); q.userData.neon = 1; this.grupo.add(q); m.push(q); }
    this.cuadros.set(k, { m, arboles: x.arboles, humos: x.humos }); this.cambio = true;
  }
  /** Los detalles pequeños solo se dibujan cerca, y los letreros solo lucen de verdad de noche. */
  cerca(cam, ver = this.ver) { for (const { m } of this.cuadros.values()) for (const q of m) { const s = q.geometry.boundingSphere ?? (q.geometry.computeBoundingSphere(), q.geometry.boundingSphere); if (q.userData.fino || q.userData.neon) q.visible = s.center.distanceTo(cam) - s.radius < (q.userData.neon ? ver * 2.4 : q.userData.fino === 2 ? Math.min(ver, MENUDO) : ver); } this.neon.color.setScalar(0.42 + 0.75 * noche.value); }
  /** Un edificio suelto, para el catálogo, las miniaturas y para verlo antes de ponerlo. */
  velo(no) { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.82, color: no ? '#ff8474' : '#ffffff', emissive: no ? '#5a0d05' : '#0a200c' }); return conDetalle(m, 'obra', true, { capas: this.textura }); }
  maqueta(q, anyo = 1950) { const p = { x: 0, y: 0, r: 0, s: 5.3, id: 3, e: 0, d: 0, l: 0, mj: 0, ...q }, C = {}, D = {}, x = { anyo, luces: [], arboles: [], humos: [], este: p.l }, g = new THREE.Group(), [t, F] = trazar(p, C, D, x);
    for (const [u, y, h, alto] of x.arboles) { const o = obraDe(p, t, F), [r, v] = [alto * 0.3, -0]; void v; for (const [k, z, c] of [[r, 0.6, '#6f8f45'], [r * 0.75, 0.86, '#86a552']]) esfera(o, u + (z > 0.7 ? 0.5 : 0), y, k, h + alto * z, c, 9); tubo(o, u, y, 0.16, h, h + alto * 0.5, '#5a4636', 0.12, 6); }
    for (const c of [C, D]) { const m = fundirCapas(c, this.capa, this.mat); if (m) g.add(m); } if (x.luces.length) { const s = new Piezas(); for (const [a, b, h, c, n] of x.luces) s.tinte(c).cuadro(a, b, [b[0], b[1], b[2] + h], [a[0], a[1], a[2] + h], n); g.add(s.malla(this.neon)); } g.userData.arboles = x.arboles; return g; }
  arboles() { return [...this.cuadros.values()].flatMap((c) => c.arboles); }
  humos() { return [...this.cuadros.values()].flatMap((c) => c.humos); }
}
/** Cambia el material de una maqueta por el de los edificios. Ese material lee en el color un cuarto número, la lámina de fachada; lo que no lo trae (los rótulos de luz) no se puede dibujar con él, así que se esconde. */
export function vestir(g, M, orden = 0) { g.traverse((o) => { if (!o.isMesh) return; if (o.geometry.attributes.color?.itemSize === 4) o.material = M; else o.visible = false; o.renderOrder = orden; }); return g; }
/** Dibuja un edificio suelto en las dos capas: C la que se ve siempre y D la que solo se ve de cerca. */
export function trazar(p, C, D, x) { const t = new Taller(C, p), F = new Taller(D, p); x.cartel = null; if (p.d === 2) derribo(t, F, p); else { TIPOS[p.k]?.(t, F, p, x); if (p.d < 2) detallar(p.k, obraDe(p, t, F), p, t, x); } return [t, F]; }
export const ALTURA = (p) => (p.obra ? 18 : p.d === 3 ? 3 : p.d === 2 ? 4 : { oficinas: 50, panel: 34, palacio: 32, social: 26, radio: 64, parque: 8, huerto: 4, comedor: 8, guarderia: 9, ...ALTO_NUEVO }[p.k] ?? 25); void CAPAS;
