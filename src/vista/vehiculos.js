// Los coches, furgonetas, camiones y autobuses, hechos por código. Son formas de cada época, sin copiar ninguna marca.
// Lo blanco puro toma el color de la chapa; el cristal, las ruedas y los cromados se quedan como son.
import * as THREE from 'three';
import { Piezas } from './geometria.js';

const CHAPA = '#ffffff', LUNA = '#3a4a54', GOMA = '#1d1e20', CROMO = '#b4b8ba', LLANTA = '#8d9194', FARO = '#fff1c4', PILOTO = '#a3261b', BAJO = '#2a2c2e';

/** Cara de cuatro puntos que siempre mira hacia fuera del centro que se le dice. */
function cara(s, color, a, b, c, d, dentro) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
  const m = [0, 1, 2].map((i) => (a[i] + b[i] + c[i] + d[i]) / 4 - dentro[i]), k = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0 ? -1 : 1, N = n.map((x) => (x * k) / l);
  s.tinte(color); if (k > 0) s.cuadro(a, b, c, d, N); else s.cuadro(d, c, b, a, N);
}

/** Carrocería: se cose de atrás adelante con secciones [x, medio ancho, bajo, alto], más estrecha arriba. */
function casco(s, E, color = CHAPA) {
  const aro = ([x, w, lo, hi]) => [[x, -w * 0.94, lo], [x, -w, lo + (hi - lo) * 0.55], [x, -w * 0.88, hi], [x, w * 0.88, hi], [x, w, lo + (hi - lo) * 0.55], [x, w * 0.94, lo]];
  for (let i = 0; i + 1 < E.length; i++) { const a = aro(E[i]), b = aro(E[i + 1]), c = [(E[i][0] + E[i + 1][0]) / 2, 0, (E[i][2] + E[i][3]) / 2]; for (let j = 0; j < 5; j++) cara(s, color, a[j], b[j], b[j + 1], a[j + 1], c); }
  for (const [e, q] of [[E[0], 1], [E.at(-1), -1]]) { const p = aro(e), c = [e[0] + q, 0, (e[2] + e[3]) / 2]; cara(s, color, p[0], p[1], p[4], p[5], c); cara(s, color, p[1], p[2], p[3], p[4], c); }
}

/** Habitáculo: base de x0 a x1, techo de t0 a t1, con lunas delante, detrás y a los lados. */
function cabina(s, x0, x1, t0, t1, wb, wt, h0, h1, n, techo = CHAPA) {
  const B = [[x0, -wb, h0], [x1, -wb, h0], [x1, wb, h0], [x0, wb, h0]], T = [[t0, -wt, h1], [t1, -wt, h1], [t1, wt, h1], [t0, wt, h1]], c = [(x0 + x1) / 2, 0, (h0 + h1) / 2 - 0.1];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4; cara(s, CHAPA, B[i], B[j], T[j], T[i], c); const N = i === 0 || i === 2 ? n : 1, p = (u, v) => [0, 1, 2].map((k) => { const a = B[i][k] + (B[j][k] - B[i][k]) * u, b = T[i][k] + (T[j][k] - T[i][k]) * u; return a + (b - a) * v; }), fuera = [[0, -0.012, 0.004], [0.012, 0, 0.004], [0, 0.012, 0.004], [-0.012, 0, 0.004]][i], f = (q) => q.map((x, k) => x + fuera[k]);
    for (let k = 0; k < N; k++) { const a = (k + 0.07) / N, b = (k + 0.93) / N; cara(s, LUNA, f(p(a, 0.1)), f(p(b, 0.1)), f(p(b, 0.86)), f(p(a, 0.86)), c); }
  }
  cara(s, techo, ...T, c);
}

function rueda(s, x, y, r, g = 0.2) { // y: cara de fuera; el eje cruza de lado a lado
  const q = Math.sign(y), N = 10, p = (i, R, Y) => [x + Math.cos((i / N) * 6.2832) * R, Y, r + Math.sin((i / N) * 6.2832) * R], c = [x, y - (q * g) / 2, r];
  for (let i = 0; i < N; i++) { cara(s, GOMA, p(i, r, y), p(i + 1, r, y), p(i + 1, r, y - q * g), p(i, r, y - q * g), c); cara(s, GOMA, p(i, r, y), p(i + 1, r, y), p(i + 1, r * 0.55, y + q * 0.005), p(i, r * 0.55, y + q * 0.005), c); }
  for (let i = 0; i < N; i += 2) cara(s, LLANTA, p(i, r * 0.55, y), p(i + 1, r * 0.55, y), p(i + 2, r * 0.55, y), [x, y + q * 0.02, r], c);
}
const ruedas = (s, X, w, r, g) => { for (const x of X) for (const q of [-1, 1]) rueda(s, x, q * w, r, g); };

function bloque(s, x0, x1, w, h0, h1, color) { casco(s, [[x0, w, h0, h1], [x1, w, h0, h1]], color); }
function taco(s, x0, x1, y0, y1, h0, h1, color) { // caja recta
  const c = [(x0 + x1) / 2, (y0 + y1) / 2, (h0 + h1) / 2], P = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? h1 : h0];
  for (const f of [[[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]]) cara(s, color, ...f.map((q) => P(...q)), c);
}
/** Faros, pilotos y matrículas. */
function luces(s, xd, xt, w, h, faro = 0.16) { for (const q of [-1, 1]) { taco(s, xd - 0.05, xd + 0.03, q * w - faro / 2, q * w + faro / 2, h, h + faro, FARO); taco(s, xt - 0.03, xt + 0.05, q * w - 0.07, q * w + 0.07, h, h + 0.13, PILOTO); } taco(s, xd - 0.02, xd + 0.05, -0.24, 0.24, h - 0.2, h - 0.09, '#e9e6da'); taco(s, xt - 0.05, xt + 0.02, -0.24, 0.24, h - 0.16, h - 0.05, '#e9e6da'); }
const defensas = (s, xd, xt, w, h, color = CROMO) => { taco(s, xd, xd + 0.1, -w, w, h, h + 0.1, color); taco(s, xt - 0.1, xt, -w, w, h, h + 0.1, color); };
/** Mancha oscura en el suelo: las sombras de verdad no se rehacen para lo que se mueve. */
const mancha = (s, a, b) => { s.tinte('#202226').tapa([[[-a / 2 + 0.2, -b / 2 - 0.3], [a / 2 + 0.3, -b / 2 - 0.3], [a / 2 + 0.3, b / 2 + 0.05], [-a / 2 + 0.2, b / 2 + 0.05]]], 0.04); };

const HACE = {
  menudo(s) { // el utilitario redondo de los sesenta
    mancha(s, 3.3, 1.4); casco(s, [[-1.62, 0.5, 0.36, 0.66], [-1.42, 0.63, 0.28, 0.88], [-0.9, 0.69, 0.26, 0.95], [0.6, 0.69, 0.26, 0.93], [1.2, 0.64, 0.27, 0.86], [1.5, 0.56, 0.32, 0.74], [1.64, 0.44, 0.38, 0.6]]);
    cabina(s, -1.22, 0.78, -0.72, 0.28, 0.61, 0.5, 0.92, 1.4, 2); luces(s, 1.56, -1.56, 0.44, 0.58); defensas(s, 1.6, -1.6, 0.6, 0.36); ruedas(s, [-1, 1.02], 0.7, 0.28, 0.16);
  },
  berlina(s) { // el de cuatro puertas de los setenta y ochenta
    mancha(s, 4.1, 1.62); casco(s, [[-2.02, 0.74, 0.34, 0.86], [-1.92, 0.79, 0.28, 0.93], [-0.9, 0.81, 0.26, 0.96], [0.8, 0.81, 0.26, 0.93], [1.85, 0.78, 0.28, 0.85], [2.02, 0.72, 0.34, 0.78]]);
    cabina(s, -1.22, 0.86, -0.82, 0.24, 0.71, 0.6, 0.94, 1.42, 2); luces(s, 2, -2, 0.55, 0.6, 0.18); taco(s, 1.98, 2.05, -0.42, 0.42, 0.56, 0.74, BAJO); defensas(s, 2, -2, 0.78, 0.38); ruedas(s, [-1.22, 1.24], 0.81, 0.3, 0.18);
  },
  compacto(s) { // el de ahora: alto, corto y con el parabrisas tumbado
    mancha(s, 4, 1.74); casco(s, [[-1.98, 0.76, 0.36, 0.9], [-1.86, 0.85, 0.26, 1], [-0.8, 0.88, 0.22, 1], [0.8, 0.88, 0.22, 0.97], [1.55, 0.85, 0.24, 0.86], [1.9, 0.76, 0.28, 0.72], [2.02, 0.6, 0.32, 0.6]]);
    cabina(s, -1.84, 1.18, -1.4, 0.16, 0.77, 0.6, 0.98, 1.5, 3); luces(s, 1.88, -1.92, 0.62, 0.64, 0.2); taco(s, 1.94, 2.05, -0.5, 0.5, 0.34, 0.5, BAJO); ruedas(s, [-1.26, 1.28], 0.88, 0.33, 0.2);
  },
  furgoneta(s) { // la de reparto
    mancha(s, 4.5, 1.8); casco(s, [[-2.2, 0.86, 0.34, 1.1], [1.5, 0.88, 0.3, 1.1], [2.05, 0.84, 0.32, 1.05], [2.22, 0.76, 0.38, 0.92]]); casco(s, [[-2.18, 0.82, 1.08, 2.02], [0.55, 0.84, 1.08, 2.06]]);
    cabina(s, 0.55, 2, 0.55, 1.42, 0.8, 0.74, 1.06, 2.03, 1); luces(s, 2.16, -2.16, 0.6, 0.62, 0.19); defensas(s, 2.18, -2.18, 0.86, 0.36); ruedas(s, [-1.35, 1.38], 0.89, 0.34, 0.2);
  },
  camion(s) { // cabina, caja de madera y toldo con sus arcos
    mancha(s, 6.2, 2.2); bloque(s, -3, 3, 0.55, 0.5, 0.78, BAJO); casco(s, [[1.35, 1, 0.55, 1.55], [2.85, 1, 0.55, 1.5], [3.1, 0.92, 0.6, 1.35]]); cabina(s, 1.35, 3, 1.4, 2.7, 0.95, 0.86, 1.5, 2.4, 1);
    taco(s, -3.1, 1.2, -1.12, 1.12, 0.8, 1.5, '#77604a'); for (const x of [-3.12, -2, -0.9, 0.2]) for (const q of [-1.14, 1.14]) taco(s, x, x + 0.08, q - 0.02, q + 0.02, 0.8, 1.55, '#4d4034');
    casco(s, [[-3.05, 1.06, 1.5, 2.62], [-2, 1.08, 1.5, 2.7], [-0.95, 1.06, 1.5, 2.64], [0.1, 1.08, 1.5, 2.7], [1.15, 1.06, 1.5, 2.62]], '#8d8a76'); luces(s, 3.05, -3.1, 0.72, 0.78, 0.22); defensas(s, 3.05, -3.1, 1, 0.52, '#6d7072'); ruedas(s, [2.15], 1.08, 0.46, 0.26); ruedas(s, [-1.75], 1.12, 0.46, 0.45);
  },
  reparto(s) { // el de caja cerrada, desde finales de los ochenta
    mancha(s, 6.8, 2.3); bloque(s, -3.3, 3.2, 0.55, 0.45, 0.85, BAJO); casco(s, [[1.7, 1.02, 0.5, 1.6], [3.1, 1.02, 0.45, 1.55], [3.35, 0.94, 0.5, 1.4]]); cabina(s, 1.7, 3.28, 1.75, 2.8, 1, 0.92, 1.55, 2.6, 1);
    taco(s, -3.4, 1.5, -1.15, 1.15, 0.85, 3.05, '#e4e2da'); taco(s, -3.38, 1.48, -1.17, 1.17, 1.5, 1.95, CHAPA); luces(s, 3.32, -3.4, 0.74, 0.7, 0.24); ruedas(s, [2.35], 1.06, 0.45, 0.26); ruedas(s, [-1.9], 1.12, 0.45, 0.45);
  },
  trailer(s) { // cabeza tractora y un contenedor de doce metros; el centro queda a medio largo
    mancha(s, 15, 2.5); bloque(s, -7.4, 4.6, 0.5, 0.7, 1.02, BAJO); casco(s, [[4.9, 1.16, 0.55, 2], [7.1, 1.16, 0.5, 1.95], [7.35, 1.08, 0.55, 1.8]], '#e9e6dc'); cabina(s, 4.95, 7.3, 5, 7.05, 1.14, 1.06, 1.95, 3.05, 1, '#e9e6dc'); taco(s, 4.7, 5.1, -1, 1, 0.9, 3.2, '#c9c6bc');
    taco(s, -7.6, 4.6, -1.22, 1.22, 1.05, 3.65, CHAPA); for (let x = -7.2; x < 4.4; x += 1.1) for (const q of [-1.23, 1.23]) taco(s, x, x + 0.12, q - 0.015, q + 0.015, 1.15, 3.55, '#3a3f43'); luces(s, 7.32, -7.6, 0.85, 0.75, 0.24); ruedas(s, [6.3], 1.18, 0.5, 0.3); ruedas(s, [3.5, 2.4, -4.2, -5.4, -6.6], 1.2, 0.5, 0.5);
  },
  ambulancia(s) { // furgoneta alta con franja naranja y luces en el techo
    mancha(s, 4.9, 1.9); casco(s, [[-2.4, 0.9, 0.34, 1.15], [1.5, 0.92, 0.3, 1.15], [2.2, 0.86, 0.32, 1.08], [2.38, 0.78, 0.38, 0.95]]); casco(s, [[-2.38, 0.86, 1.12, 2.3], [0.6, 0.88, 1.12, 2.34]]); cabina(s, 0.6, 2.12, 0.6, 1.5, 0.84, 0.78, 1.1, 2.12, 1);
    for (const q of [-1, 1]) { taco(s, -2.3, 2.1, q * 0.93 - 0.02, q * 0.93 + 0.02, 0.78, 1.04, '#e2691f'); taco(s, -1.5, -0.4, q * 0.89 - 0.02, q * 0.89 + 0.02, 1.5, 2.05, LUNA); } taco(s, 0.2, 0.55, -0.72, 0.72, 2.34, 2.54, '#2f6fd0');
    luces(s, 2.3, -2.38, 0.62, 0.64, 0.2); defensas(s, 2.34, -2.38, 0.9, 0.36); ruedas(s, [-1.5, 1.5], 0.93, 0.36, 0.2);
  },
  bomberos(s) { // el camión, con sus persianas, las mangueras y la escalera encima
    mancha(s, 7.4, 2.4); bloque(s, -3.6, 3.4, 0.55, 0.45, 0.85, BAJO); casco(s, [[1.5, 1.08, 0.55, 1.65], [3.3, 1.08, 0.5, 1.6], [3.55, 1, 0.55, 1.45]]); cabina(s, 1.5, 3.48, 1.55, 3.1, 1.06, 0.98, 1.6, 2.6, 2); casco(s, [[-3.6, 1.1, 0.7, 2.5], [1.42, 1.1, 0.7, 2.5]]);
    for (const q of [-1, 1]) { for (const x of [-3.3, -1.75, -0.2]) taco(s, x, x + 1.35, q * 1.11 - 0.02, q * 1.11 + 0.02, 1.15, 2.25, '#aab0b2'); taco(s, -3.6, 3.3, q * 1.1 - 0.03, q * 1.1 + 0.03, 0.82, 1, '#f2efe4'); taco(s, -3.5, 1.9, q * 0.34 - 0.05, q * 0.34 + 0.05, 2.72, 2.86, '#c9ccc9'); }
    for (let x = -3.4; x < 1.8; x += 0.5) taco(s, x, x + 0.08, -0.34, 0.34, 2.75, 2.82, '#c9ccc9'); taco(s, 2.1, 2.5, -0.85, 0.85, 2.6, 2.82, '#2f6fd0'); luces(s, 3.52, -3.62, 0.78, 0.72, 0.24); defensas(s, 3.52, -3.62, 1.08, 0.46); ruedas(s, [2.45, -2], 1.1, 0.48, 0.28);
  },
  patrulla(s) { // una berlina con el puente de luces
    HACE.berlina(s); for (const q of [-1, 1]) taco(s, -1.8, 1.8, q * 0.83 - 0.015, q * 0.83 + 0.015, 0.58, 0.74, '#28528c'); taco(s, -0.45, -0.2, -0.5, 0.5, 1.42, 1.56, '#2f6fd0');
  },
  autobus(s) { // el urbano, con su fila de ventanas
    mancha(s, 10, 2.5); casco(s, [[-5, 1.18, 0.5, 1.45], [-4.8, 1.25, 0.42, 1.5], [4.7, 1.25, 0.42, 1.5], [5, 1.16, 0.5, 1.42]]); cabina(s, -4.95, 4.95, -4.7, 4.75, 1.2, 1.12, 1.46, 2.72, 7, '#e9e4d4'); taco(s, -4.96, 4.9, -1.26, 1.26, 1.42, 1.52, '#efe9d8');
    taco(s, 4.68, 4.92, -0.7, 0.7, 2.46, 2.72, '#22262a'); taco(s, -3.4, -2, -0.6, 0.6, 2.7, 2.92, '#cfcabb'); luces(s, 4.96, -4.96, 0.85, 0.75, 0.24); defensas(s, 4.96, -4.96, 1.2, 0.46, '#4c5052'); ruedas(s, [-2.9, 3.1], 1.27, 0.48, 0.3);
  },
  tranvia(s) { // dos coches con su trole, para Berlín
    for (const x of [-6.7, 6.7]) {
      s.tinte('#202226').tapa([[[x - 6.4, -1.5], [x + 6.4, -1.5], [x + 6.4, 1.2], [x - 6.4, 1.2]]], 0.04); taco(s, x - 4.6, x + 4.6, -0.95, 0.95, 0.2, 0.6, BAJO); casco(s, [[x - 6.4, 0.9, 0.55, 1.5], [x - 5.6, 1.18, 0.5, 1.55], [x + 5.6, 1.18, 0.5, 1.55], [x + 6.4, 0.9, 0.55, 1.5]]);
      cabina(s, x - 6.2, x + 6.2, x - 5.9, x + 5.9, 1.12, 1.04, 1.5, 2.75, 8, '#d9d3c0'); taco(s, x - 5, x + 5, -0.6, 0.6, 2.73, 3.05, '#c9c3b0'); ruedas(s, [x - 3.6, x - 2.4, x + 2.4, x + 3.6], 1, 0.34, 0.14); luces(s, x + 6.38, x - 6.38, 0.45, 0.95, 0.2);
    }
    s.tinte('#3a3d40'); s.barra([5.4, 0, 3.05], [6.6, 0, 4.1], 0.07); s.barra([6.6, 0, 4.1], [5.6, 0, 5.1], 0.07); s.barra([5.6, -0.8, 5.1], [5.6, 0.8, 5.1], 0.08);
  },
};
export const COCHES = ['menudo', 'berlina', 'compacto', 'furgoneta'];
export const LARGO = { menudo: 3.4, berlina: 4.2, compacto: 4.1, furgoneta: 4.6, camion: 6.4, reparto: 7, trailer: 15.2 };
export function vehiculo(k) { const s = new Piezas(); HACE[k](s); return s; }

/** Qué coche toca según el año: el parque cambia poco a poco, como en la calle. */
export function modelo(z, anyo) {
  const T = [[1964, 0.8, 0.1, 0], [1972, 0.55, 0.33, 0], [1982, 0.2, 0.68, 0], [1992, 0.04, 0.6, 0.24], [2004, 0, 0.14, 0.72], [2030, 0, 0.02, 0.84]], i = Math.max(1, T.findIndex(([a]) => a >= anyo)), A = T[i], B = T[i - 1], k = Math.max(0, Math.min(1, (anyo - B[0]) / (A[0] - B[0])));
  for (let j = 0; j < 3; j++) { z -= B[j + 1] + (A[j + 1] - B[j + 1]) * k; if (z < 0) return COCHES[j]; } return 'furgoneta';
}

export const pesado = (z, anyo) => (z < Math.max(0, Math.min(1, (anyo - 1984) / 16)) ? 'reparto' : 'camion');

/** El material de todos: solo lo blanco se pinta del color de cada uno. */
export function chapa() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nif (min(color.r, min(color.g, color.b)) < .98) vColor.rgb = color.rgb;'); };
  return m;
}
