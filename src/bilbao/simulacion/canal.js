// El canal navegable: por dónde va el agua honda, cuánto sitio hay a cada lado y dónde se fondea, se gira y se atraca. Solo geometría.
import { en, largo } from './plano.js';

const HONDO = -1.3, PASO = 10;
/** Distancia de cada cuadro de agua a la orilla más cercana, en metros. quita(x, y): agua ocupada por obras. */
function holguras(T, quita) {
  const W = T.nx, H = T.ny, d = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) d[j * W + i] = T.h[j * W + i] < HONDO && !quita(T.x0 + i * T.p, T.y0 + j * T.p) ? 1e4 : 0;
  const p = T.p, q = p * Math.SQRT2; for (let j = 1; j < H; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; d[k] = Math.min(d[k], d[k - 1] + p, d[k - W] + p, d[k - W - 1] + q, d[k - W + 1] + q); } for (let j = H - 2; j >= 0; j--) for (let i = W - 2; i > 0; i--) { const k = j * W + i; d[k] = Math.min(d[k], d[k + 1] + p, d[k + W] + p, d[k + W - 1] + q, d[k + W + 1] + q); } return d;
}
function hilo(T, d, a, b) { // camino que prefiere el centro: cuanto más cerca de la orilla, más caro
  const W = T.nx, N = W * T.ny, de = ([x, y]) => { let m = -1, D = 1e9; const i0 = Math.round((x - T.x0) / T.p), j0 = Math.round((y - T.y0) / T.p); for (let j = j0 - 6; j <= j0 + 6; j++) for (let i = i0 - 6; i <= i0 + 6; i++) { if (i < 0 || j < 0 || i >= W || j >= T.ny || !d[j * W + i]) continue; const q = Math.hypot(i - i0, j - j0) - d[j * W + i] * .05; if (q < D) { D = q; m = j * W + i; } } return m; }, A = de(a), B = de(b); if (A < 0 || B < 0) return null;
  const g = new Float32Array(N).fill(Infinity), ant = new Int32Array(N).fill(-1), hecho = new Uint8Array(N), cubos = []; g[A] = 0; const mete = (c) => { const k = Math.floor(g[c] / 8); (cubos[k] ??= []).push(c); }; mete(A);
  for (let k = 0; k < cubos.length; k++) { const l = cubos[k]; if (!l) continue; for (let z = 0; z < l.length; z++) { const c = l[z]; if (hecho[c]) continue; hecho[c] = 1; const x = c % W, y = (c / W) | 0; if (c === B) { k = 1e9; break; } for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, n = Y * W + X; if ((!dx && !dy) || X < 0 || Y < 0 || X >= W || Y >= T.ny || !d[n] || hecho[n]) continue; const L = Math.hypot(dx, dy) * T.p, w = L * (1 + (34 / Math.min(60, d[n] + 4)) ** 2); if (g[c] + w < g[n]) { g[n] = g[c] + w; ant[n] = c; mete(n); } } } cubos[k] = null; }
  if (ant[B] < 0) return null; const r = []; for (let c = B; c >= 0; c = ant[c]) r.push([T.x0 + (c % W) * T.p, T.y0 + ((c / W) | 0) * T.p]); return r.reverse();
}
function alisa(r, veces, ancho) { for (let v = 0; v < veces; v++) r = r.map((_, i) => { const w = Math.min(ancho, i, r.length - 1 - i); let x = 0, y = 0; for (let j = i - w; j <= i + w; j++) { x += r[j][0]; y += r[j][1]; } return [x / (2 * w + 1), y / (2 * w + 1)]; }); const d = largo(r), n = Math.ceil(d.at(-1) / PASO); return Array.from({ length: n + 1 }, (_, i) => en(r, d, (d.at(-1) * i) / n).slice(0, 2)); }
/** Metros de agua a un lado de una línea: lado 1 a babor de quien sube, −1 a estribor. */
function lado(T, x, y, r, s, quita, tope = 90) { let k = 0; while (k < tope) { const X = x - Math.sin(r) * k * s, Y = y + Math.cos(r) * k * s; if (T.altura(X, Y) > HONDO || quita(X, Y)) break; k += 1; } return k; }

const guardado = new WeakMap();
/** El canal entero, de la mar a la villa.
 *  linea y largos: la línea del centro. i y d: metros libres a cada lado (i a babor subiendo). s: distancias que importan.
 *  puestos: { c0…c3, arenal, … } con x, y, r (rumbo de la proa al salir), n (hacia el agua), s y el largo que cabe. */
export function canal(L) {
  if (guardado.has(L)) return guardado.get(L); const T = L.T, A = L.hierro.a, Z = L.hierro.z, hx = Z[0] - A[0], hy = Z[1] - A[1], hl = hx * hx + hy * hy, quita = (x, y) => { const k = Math.max(0, Math.min(1, ((x - A[0]) * hx + (y - A[1]) * hy) / hl)); return Math.hypot(x - A[0] - hx * k, y - A[1] - hy * k) < 16; }; // el Muelle de Hierro ocupa su sitio desde el principio
  const d = holguras(T, quita), abajo = hilo(T, d, [-1980, 1900], [430, -190]), arriba = hilo(T, d, [430, -190], [1560, -1262]); let linea = alisa([...abajo, ...(arriba ?? []).slice(1)], 3, 4), D, izq, der; const mide = () => { D = largo(linea); izq = []; der = []; linea.forEach(([x, y], i) => { const r = en(linea, D, D[i])[2]; izq.push(lado(T, x, y, r, 1, quita)); der.push(lado(T, x, y, r, -1, quita)); }); };
  mide(); for (let v = 0; v < 3; v++) { const q = linea.map((_, i) => Math.max(-9, Math.min(9, (izq[i] - der[i]) / 2)) * (D[i] > 1650 ? 1 : 0)), z = q.map((_, i) => { let t = 0, n = 0; for (let j = Math.max(0, i - 5); j <= Math.min(q.length - 1, i + 5); j++) { t += q[j]; n++; } return t / n; }); linea = alisa(linea.map(([x, y], i) => { const r = en(linea, D, D[i])[2]; return [x - Math.sin(r) * z[i], y + Math.cos(r) * z[i]]; }), 2, 3); mide(); } // al centro de lo que hay
  { const k = D.findIndex((s, i) => s > 5000 && izq[i] + der[i] < 21); if (k > 0) for (const l of [linea, D, izq, der]) l.length = k; } // hasta donde cabe una gabarra atravesada
  for (let v = 0; v < 2; v++) for (const l of [izq, der]) for (let i = 1; i + 1 < l.length; i++) l[i] = Math.min(l[i], (l[i - 1] + l[i + 1]) / 2 + 2); const cerca = (x, y) => { let m = 0, q = 1e9; linea.forEach((p, i) => { const e = Math.hypot(p[0] - x, p[1] - y); if (e < q) { q = e; m = i; } }); return D[m]; };
  const C = { T, L, linea, largos: D, izq, der, cerca, quita, s: { mar: 0, barra: cerca(-640, 905), puente: cerca(-695, 943), sestao: cerca(130, 510), darsena: cerca(283, 170), luchana: cerca(425, -100), villa: D.at(-1) - 12 } };
  C.libre = (s) => { const k = Math.max(0, Math.min(D.length - 1.001, (s / D.at(-1)) * (D.length - 1))), i = k | 0, f = k - i; return [izq[i] + (izq[i + 1] - izq[i]) * f, der[i] + (der[i + 1] - der[i]) * f]; }; C.puestos = puestos(C); guardado.set(L, C); return C;
}
/** Punto del canal a una distancia s, desviado «a estribor» de quien sube (off > 0). */
export function punto(C, s, off = 0) { const [x, y, r] = en(C.linea, C.largos, s); return [x + Math.sin(r) * off, y - Math.cos(r) * off, r]; }

/** Un trozo de muelle recto pegado a la orilla. lado: 1 a estribor de quien sube. Devuelve su frente { x, y, r, nx, ny, w } con n hacia el agua. */
export function ribera(C, s, lado, w) {
  const T = C.T, P = []; for (let k = -w / 2; k <= w / 2; k += w / 6) { const [, , r] = punto(C, s + k); let o = 4; while (o < 140) { const [x, y] = punto(C, s + k, o * lado); if (T.altura(x, y) > .4) { P.push([x, y]); break; } o += 1; } void r; } if (P.length < 2) return null;
  const a = P[0], b = P.at(-1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; let nx = -uy * lado, ny = ux * lado; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = Math.max(...P.map(([x, y]) => (x - m[0]) * nx + (y - m[1]) * ny)); // el frente sale hasta donde la orilla más salga: detrás se rellena
  return { x: m[0] + nx * (q + 1), y: m[1] + ny * (q + 1), r: Math.atan2(uy, ux), nx, ny, w, s, lado };
}
/** Dónde se atraca. x, y: centro del barco pegado al muelle con media manga 0; al colocarlo se separa su media manga más la defensa. r: rumbo con la proa hacia la mar. cabe: eslora máxima. gira: s donde da la vuelta. */
function puestos(C) {
  const M = C.L.muelles, r = {}, a = M[0], b = M.at(-1), l = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / l, uy = (b.y - a.y) / l, nx = uy, ny = -ux, q = Math.max(...M.map((m) => (m.x - a.x) * nx + (m.y - a.y) * ny)); // los cuatro cargaderos, en una misma línea
  for (const m of M) { const k = (m.x - a.x) * ux + (m.y - a.y) * uy, x = a.x + ux * k + nx * (q + 7.2), y = a.y + uy * k + ny * (q + 7.2); r[m.id] = { id: m.id, x, y, nx, ny, r: Math.atan2(uy, ux), s: C.cerca(x, y), lado: 1, cabe: 46, gira: C.s.darsena, clase: 'carga' }; }
  const pon = (id, s, lado, w, cabe, gira, clase, corre = 0) => { const R = ribera(C, s, lado, w); if (!R) return; r[id] = { id, x: R.x + Math.cos(R.r) * corre, y: R.y + Math.sin(R.r) * corre, nx: R.nx, ny: R.ny, r: R.r + Math.PI, s: s + corre, lado, cabe, gira, clase, muelle: R }; }; // de la orilla, con la proa a la mar
  pon('portu', 1905, 1, 64, 58, 2075, 'muelle', 0); pon('sestao', 2475, 1, 60, 56, 2720, 'muelle', 0); { const x = 184, y = 423, nx = .68, ny = .733; r.armamento = { id: 'armamento', x, y, nx, ny, r: Math.atan2(nx, -ny), s: C.cerca(x, y), lado: 1, cabe: 72, gira: C.s.darsena, clase: 'muelle' }; } for (const [i, k] of [[0, -70], [1, -46], [2, -22]]) pon(`villa${i}`, C.s.villa + k, -1, 18, 18, C.s.villa, 'gabarras'); return r;
}
