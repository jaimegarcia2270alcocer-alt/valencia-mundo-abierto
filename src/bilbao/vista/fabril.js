// Vías, vagones, montones, tapias, naves y casas de obreros alrededor de los astilleros. Dos dibujos por orilla, uno de cerca y otro de detalle.
import { hay, huella, tramos } from '../simulacion/fabril.js';
import { estadoE, estadoN, suelo } from '../simulacion/astilleros-dos.js';
import { nivel } from '../simulacion/astilleros.js';
import { ropa } from './piezas.js';
import { azar, Taller } from './taller.js';

const LAD = ['#a4654c', '#9c6049', '#a8674f', '#94584a'], CASA = ['#cdb994', '#c9a78a', '#b98a70', '#d2c4a4', '#bda184'], MONTE = [['#25262a', '#17181b'], ['#7d4030', '#5f3126']];
const piezas = {
  /** Vía a ras de suelo: balasto, traviesas y carriles. Encima, los vagones. */
  via(A, B, x, q, alto) {
    const l = tramos(q.p, 5); l.push([...q.p.at(-1), l.at(-1)[2]]); const t = new Taller(A, 0, 0, 0, 0), F = new Taller(B, 0, 0, 0, 0), P = l.map(([X, Y, r], i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], g = Math.atan2(b[1] - a[1], b[0] - a[0]); void r; return { X, Y, n: [-Math.sin(g), Math.cos(g)], h: alto(X, Y, 2.4) + .12 }; }), en = (p, w, h) => [p.X + p.n[0] * w, p.Y + p.n[1] * w, p.h + h];
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; t.plano('tierra', '#6d655a', en(a, -1.9, 0), en(b, -1.9, 0), en(b, 1.9, 0), en(a, 1.9, 0)); for (const s of [-1, 1]) { t.plano('tierra', '#5f584e', en(a, s * 1.9, 0), en(b, s * 1.9, 0), en(b, s * 2.8, -.7), en(a, s * 2.8, -.7)); t.barra('#8b8078', en(a, s * .75, .22), en(b, s * .75, .22), .12, .16); } for (const k of [.12, .37, .62, .87]) { const m = { X: a.X + (b.X - a.X) * k, Y: a.Y + (b.Y - a.Y) * k, n: a.n, h: a.h + (b.h - a.h) * k }; F.barra('#4e4034', en(m, -1.25, .07), en(m, 1.25, .07), .3, .14); } }
    for (const [s0, n, carga] of q.vagones ?? []) for (let i = 0; i < n; i++) { const [X, Y, r] = tramos(q.p, 1)[Math.round(s0 + i * 7.2)] ?? []; if (X === undefined) continue; const h = alto(X, Y, 2.4) + .34, v = new Taller(A, X, Y, r, h), d = new Taller(B, X, Y, r, h), c = azar(X + Y) < .5 ? '#5c4436' : '#4a5048'; v.caja(-2.9, -1.2, 2.9, 1.2, .75, 2.2, 'tablas', c, { techo: null }); v.caja(-2.75, -1.05, 2.75, 1.05, .8, 1.75, null, c, { techo: 'tierra', cTecho: MONTE[carga][0] }); v.plano('tierra', MONTE[carga][0], [-2.6, -1, 1.8], [2.6, -1, 1.8], [1.5, 0, 2.6], [-1.5, 0, 2.6]); v.plano('tierra', MONTE[carga][1], [2.6, 1, 1.8], [-2.6, 1, 1.8], [-1.5, 0, 2.6], [1.5, 0, 2.6]); v.caja(-3, -.5, 3, .5, .45, .75, 'liso', '#26282a'); for (const u of [-1.7, 1.7]) for (const w of [-.8, .8]) d.barra('#1d1f21', [u - .42, w, .42], [u + .42, w, .42], .14, .84); }
  },
  /** Un montón de carbón o de mineral, con la forma que deja la pala. */
  monton(A, B, x, q, alto) { const h = alto(q.x, q.y, q.l * .4), t = new Taller(A, q.x, q.y, 0, h), [c, o] = MONTE[q.c], R = q.l * .52; for (const [u, v, r, z] of [[0, 0, R, R * .62], [R * .45, R * .2, R * .55, R * .4], [-R * .4, -R * .3, R * .6, R * .45]]) t.tubo(r === R ? c : o, u, v, r, r * .12, -.8, z, 9, 'tierra'); },
  tapia(A, B, x, q, alto) { const t = new Taller(A, 0, 0, 0, 0), l = tramos(q.p, 8); l.push([...q.p.at(-1), 0]); for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], h = Math.max(alto(a[0], a[1]), alto(b[0], b[1])) + 2.3, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2; if (L < .3) continue; const w = new Taller(A, m[0], m[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 0); w.caja(-L, -.22, L, .22, h - 3.6, h, 'ladrillo', '#9a6650', { techo: 'liso', cTecho: '#b3a88e' }); t.barra('#8a5a47', [a[0], a[1], h - 3.6], [a[0], a[1], h + .25], .7, .7, 'ladrillo'); } },
  nave(A, B, x, q, alto) {
    const h = alto(q.x, q.y, q.l / 2, q.w / 2, q.r) + .2, t = new Taller(A, q.x, q.y, q.r, h), F = new Taller(B, q.x, q.y, q.r, h), L = q.l / 2, W = q.w / 2, w = q.l / q.n, c = LAD[q.n % 4]; for (let i = 0; i < q.n; i++) { const u = -L + i * w; t.caja(u, -W, u + w, W, -4, q.h, 'fabrica', c, { piso: q.h / 2 + 2, bah: 3.8, techo: null }); t.tejado(u, -W, u + w, W, q.h, w * .24, '#5a5854', 'hastial', 'ladrillo', c, .5, 'pizarra'); F.caja(u + w * .3, W - .1, u + w * .7, W + .2, 0, q.h * .6, 'tablas', '#40524a'); }
    if (q.humo) { const u = L + 2.6; t.tubo('#8d5a46', u, 0, 1.4, .9, -3, q.h * 3, 11, 'ladrillo'); x.humo?.push(t.en(u, 0, q.h * 3 + .8)); }
  },
  /** Hilera de casas de obreros: puerta con puerta, cada una de su color y con la ropa tendida detrás. */
  casas(A, B, x, q, alto) {
    const h = alto(q.x, q.y, q.l / 2, q.w / 2, q.r) + .15, t = new Taller(A, q.x, q.y, q.r, h), F = new Taller(B, q.x, q.y, q.r, h), L = q.l / 2, W = q.w / 2, n = Math.round(q.l / 6), w = q.l / n; for (let i = 0; i < n; i++) { const u = -L + i * w, c = CASA[Math.floor(azar(q.x + i * 3.7) * 5)]; t.caja(u, -W, u + w, W, -4, 5.9, ['obrera2', i === n - 1 ? 'medianera' : null, 'obrera2', i ? null : 'medianera'], c, { piso: 2.95, bah: 3, techo: null }); t.caja(u + w * .42, -.5, u + w * .42 + .9, .5, 7, 8.9, 'ladrillo', '#8f5c48'); F.caja(u + .8, -W - .75, u + 2, -W, -.4, .12, 'piedra', '#a59a82'); }
    t.tejado(-L, -W, L, W, 5.9, 2.5, '#96523a', 'dos', 'ladrillo', '#a07a62'); for (let i = 0; i < n; i += 2) ropa(F, -L + i * w + 1, -L + i * w + 5, W + 1.7, 1.9, q.y + i); x.humo?.push(t.en(-L + w * 1.42 + .4, 0, 9.2));
  },
};
/** El astillero de la villa: la ribera, el de hierro y el grande. */
const VILLA = [[5, 508, 22], [95, 424, 32], [140, 440, 14], [20, 436, 32], [30, 482, 14]];
export class Fabril {
  constructor(escena) { this.e = escena; this.firma = {}; const T = escena.L.T; this.alto = (x, y, a = 0, b = a, r = 0) => { let h = T.altura(x, y); const c = Math.cos(r), s = Math.sin(r); for (let u = -a; u <= a + .01; u += Math.max(2, a / 3)) for (const v of [-b, 0, b]) h = Math.max(h, T.altura(x + u * c - v * s, y + u * s + v * c)); return h; }; }
  /** Rehace una orilla solo cuando llega o se va algo. */
  mover(P) { if (this.P !== P) { this.P = P; this.firma = {}; } let cambia = 0; const v = nivel(P), e = `${estadoE(P.dia)}${estadoN(P.dia)}${v}`; if (this.firma.e !== e) { this.firma.e = e; cambia = 1; } for (const z of ['sestao', 'olabeaga']) { const l = hay(z, P.dia), f = l.map((q) => q.k + q.de).join(); if ((this.firma[z] ?? '') === f) continue; this.firma[z] = f; cambia = 1; this.e.ciudad.poner(`fabril-${z}`, (A, B, x) => { for (const q of l) piezas[q.k](A, B, x, q, this.alto); }); this.e.ciudad.plantar = 1; this.e.sombrear = true; } if (cambia) this.e.suelo.pisar([...huella(P.dia), ...suelo(P.dia), ...VILLA.slice(0, [0, 1, 3, 5][v])]); }
}
