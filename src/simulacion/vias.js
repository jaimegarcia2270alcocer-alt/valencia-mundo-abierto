import { alturaEn } from './niveles.js';
import { TIPOS } from './red.js';

// Por dónde pasan las vías del tren y dónde está el aeropuerto. Trazados aproximados sobre los reales; el aeropuerto está más cerca que el de Manises.
export const VIAS = {
  trengrau: [[-800, -40], [-822, -330], [-560, -800], [150, -1010], [1250, -1010], [2150, -900], [2950, -860]],
  trensur: [[-822, -330], [-880, -900], [-1080, -1650], [-1400, -2650], [-1720, -3600], [-2100, -5200], [-2440, -6300], [-2790, -7750], [-3150, -9500], [-3540, -11500], [-3990, -13500], [-4340, -15800], [-4640, -19000]],
  trencosta: [[2150, -900], [2560, -560], [2660, 100], [2520, 1150], [2300, 2300], [2150, 3300], [1950, 5200], [1720, 6900], [1400, 8600]],
};

/** Esquinas suavizadas y puntos cada pocos metros, para que el tren no gire de golpe. */
export function curva(pts, r = 90) {
  const l = [pts[0]];
  for (let i = 1; i + 1 < pts.length; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], A = Math.hypot(a[0] - b[0], a[1] - b[1]), C = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, A * 0.45, C * 0.45), p = [b[0] + ((a[0] - b[0]) / A) * k, b[1] + ((a[1] - b[1]) / A) * k], q = [b[0] + ((c[0] - b[0]) / C) * k, b[1] + ((c[1] - b[1]) / C) * k];
    for (let j = 0; j <= 6; j++) { const t = j / 6, u = 1 - t; l.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); }
  }
  l.push(pts.at(-1)); return l;
}

// Estaciones: hacia qué punto de la vía, y medio largo del edificio. El sitio exacto se busca al construir, junto a la vía y sin pisar calles.
export const ESTACIONES = { trengrau: [[-803, -86, 34], [2890, -863, 22]], trencosta: [[2612, 420, 22]] };
/** Sitio de cada estación: centro en la vía, rumbo y lado. Si hay calles, se corre a lo largo de la vía hasta que quepa. */
export function sitioEstaciones(red, k) {
  return (ESTACIONES[k] ?? []).map(([ex, ey, L]) => {
    const l = curva(VIAS[k]), s = [0]; for (let i = 1; i < l.length; i++) s.push(s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
    const en = (d) => { let i = 1; while (i < l.length - 1 && s[i] < d) i++; const t = (d - s[i - 1]) / (s[i] - s[i - 1]), g = Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0]); return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t, g]; };
    let d0 = 0, D = Infinity; for (let d = 0; d < s.at(-1); d += 10) { const [x, y] = en(d), q = Math.hypot(x - ex, y - ey); if (q < D) { D = q; d0 = d; } }
    let mejor = null, peor = Infinity;
    for (let n = 0; n <= 30; n++) for (const [d, lado] of [[d0 + n * 12, 0], [d0 + n * 12, Math.PI], [d0 - n * 12, 0], [d0 - n * 12, Math.PI]]) {
      if (d < L + 16 || d > s.at(-1) - L - 16) continue; const [x, y, g] = en(d), r = g + lado, c = Math.cos(r), q = Math.sin(r); let mal = n * 0.6;
      const [, , ga] = en(d - L - 10), [, , gb] = en(d + L + 10); mal += Math.abs(Math.atan2(Math.sin(gb - ga), Math.cos(gb - ga))) * 400; // en recta
      for (let u = -L - 14; u <= L + 14; u += 4) for (let v = -11; v <= 24; v += 3.5) { if (Math.abs(v) < 5 || (Math.abs(u) > L && v > 9)) continue; const S = red.que(x + u * c - v * q, y + u * q + v * c); mal += S === 2 ? 6 : S === 3 ? 0.4 : S === 7 || S === 0 ? 0 : 20; }
      if (mal < peor) { peor = mal; mejor = [Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(r * 1000) / 1000, L]; }
      if (peor <= n * 0.6 + 1) return mejor;
    }
    return mejor;
  }).filter(Boolean);
}
/** El solar de una estación, como una vía muy ancha. */
export const solarEstacion = ([x, y, r, L]) => { const en = (u) => [x + u * Math.cos(r) - 6.5 * Math.sin(r), y + u * Math.sin(r) + 6.5 * Math.cos(r)]; return [[en(-L - 1), en(L + 1)], 35]; };
export const AEROPUERTO = { x: -4700, y: 1750, r: 0.95 };
export const ANCHO_VIA = 11;
/** Lo que ocupa cada obra en el suelo: puntos y ancho. */
const A = AEROPUERTO, pista = (u, v) => [A.x + u * Math.cos(A.r) - v * Math.sin(A.r), A.y + u * Math.sin(A.r) + v * Math.cos(A.r)];
export const SUELO = { ...Object.fromEntries(Object.entries(VIAS).map(([k, l]) => [k, [curva(l), ANCHO_VIA]])), aeropuerto: [[pista(-820, 75), pista(820, 75)], 330] };
/** Fases del aeropuerto: cada proyecto lo agranda. */
export const faseAeropuerto = (P) => (!P.hechos.includes('aeropuerto') ? 0 : P.hechos.includes('regional') ? 4 : P.hechos.includes('terminal') ? 3 : P.hechos.includes('internacional') ? 2 : 1);

// ---- el puerto: muelles reales del mapa. Cada atraque: centro del barco y rumbo; cada tinglado: centro, rumbo, largo y ancho ----
export const ATRAQUES = [[3216, -647, 49], [3302, -913, -56], [3498, -569, -5], [3425, -1046, -36], [3577, -966, 51.2], [3688, -827, 51.2], [3755, -1016, 51.1], [3648, -1148, 51.1]].map(([x, y, g]) => ({ x, y, r: (g * Math.PI) / 180 }));
// por dónde entran los barcos: siempre por agua y con sitio a los lados (lo mide pruebas/puerto.test.js)
const DENTRO = [[6965, -330], [5045, -375], [4940, -705], [4550, -615], [3950, -600], [3745, -712], [3610, -775]], SUR = [[6965, -3720], [5510, -3690], [4145, -2085], [4115, -1785], [3890, -1230]];
/** Camino de entrada hasta un atraque. */
export const rutaBarco = (i) => { const a = ATRAQUES[i], s = i > 5; return curva([...(s ? SUR : DENTRO), [a.x + (s ? 45 : 0), a.y + (s ? -20 : 0)], [a.x, a.y]].filter((p, k, l) => !k || Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) > 1), 70); };
export const TINGLADOS = [[3176, -611, 49, 104, 24], [3254, -945, -56, 150, 24], [3500, -503, -5, 170, 24], [3392, -1092, -36, 120, 24]].map(([x, y, g, l, a]) => ({ x, y, r: (g * Math.PI) / 180, l, a }));
export const PATIO = { x: 3672, y: -985, r: 0.93, l: 330, a: 56 }; // donde se apilan los contenedores
/** Barcos que hay en el puerto: uno de paso y uno por línea. */
export const barcos = (P) => Math.min(ATRAQUES.length, 1 + Object.values(P.comercio.lineas).reduce((a, n) => a + n, 0));
export const conContenedores = (P) => P.anyo() >= 1973 && barcos(P) > 2 || P.hechos.includes('puerto');

const bordes = new WeakMap();
/** Bordes de los muelles, en tramos rectos. */
export function orillas(mapa) {
  let l = bordes.get(mapa); if (!l) { l = []; for (const pol of mapa.mar) for (const a of pol) for (let i = 0; i + 3 < a.length; i += 2) if (a[i] > 2700 && a[i + 1] < -300) l.push([a[i], a[i + 1], a[i + 2], a[i + 3]]); bordes.set(mapa, l); }
  return l;
}
const costas = new WeakMap();
/** Orilla del mar al norte del puerto, donde hay playa. */
function costa(mapa) { let l = costas.get(mapa); if (!l) { l = []; for (const pol of mapa.mar) for (const a of pol) for (let i = 0; i + 3 < a.length; i += 2) if (a[i] > 2700 && Math.max(a[i + 1], a[i + 3]) > -500) l.push([a[i], a[i + 1], a[i + 2], a[i + 3]]); costas.set(mapa, l); } return l; }
/** Explanada entre las dársenas: todo es puerto. */
export const EXPLANADA = [3950, -2300, 7000, -560];
/** Si ese punto cae en los muelles o en la playa, donde no se siembra nada. */
export function enMuelle(mapa, x, y) {
  if (x < 2800 || (x < 2930 && y < -440)) return false; const [a0, b0, c0, d0] = EXPLANADA; if (x > a0 && x < c0 && y > b0 && y < d0) return true;
  const playa = y > -440, R = (playa ? 98 : 172) ** 2;
  return (playa ? costa(mapa) : orillas(mapa)).some(([a, b, c, d]) => { const X = c - a, Y = d - b, u = Math.max(0, Math.min(1, ((x - a) * X + (y - b) * Y) / (X * X + Y * Y || 1))); return (a + X * u - x) ** 2 + (b + Y * u - y) ** 2 < R; });
}

/** Calles que la vía recorrería a lo largo en vez de cruzarlas: no hay barrera que lo arregle, así que se cortan. */
export function callesBajoVia(red, k) {
  const l = curva(VIAS[k]), pisa = new Map();
  for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < L; d += 2) { const x = a[0] + ((b[0] - a[0]) * d) / L, y = a[1] + ((b[1] - a[1]) * d) / L; for (const t of red.porTramo.get(red.lugar(x, y)) ?? []) if (!t.alto && red.proyectar(t, x, y).d < TIPOS[t.tipo].medio) pisa.set(t, (pisa.get(t) ?? 0) + 2); } }
  return [...pisa].filter(([, m]) => m > 26).map(([t]) => t);
}

/** Pasos a nivel: cada sitio donde una calle a ras de suelo cruza una vía. d: metros por la vía; s: metros por la calle. */
export function pasosNivel(P) {
  const { red } = P, sello = `${red.cambio}|${P.hechos.length}`; if (P._pasos?.sello === sello && P._pasos.red === red) return P._pasos.l;
  const l = [];
  for (const k of Object.keys(VIAS)) {
    if (!P.hechos.includes(k)) continue; const pts = curva(VIAS[k]); let d0 = 0;
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]], vx = b[0] - a[0], vy = b[1] - a[1], L = Math.hypot(vx, vy); if (L < 0.01) continue;
      for (const t of red.tramos.values()) {
        const A = red.nodos.get(t.a), B = red.nodos.get(t.b), wx = B.x - A.x, wy = B.y - A.y, det = vx * wy - vy * wx; if (Math.abs(det) < 1e-6) continue;
        const u = ((A.x - a[0]) * wy - (A.y - a[1]) * wx) / det, w = ((A.x - a[0]) * vy - (A.y - a[1]) * vx) / det; if (u < 0 || u >= 1 || w < 0 || w > 1) continue;
        const s = w * t.largo, h = t.alto ? alturaEn(t.perfil, s) : 0; if (Math.abs(h) > 1.2 || red.que?.(A.x + wx * w, A.y + wy * w) === 5) continue;
        if (l.some((p) => p.t === t.id && Math.abs(p.s - s) < 8)) continue; // dos vías por el mismo sitio: un solo paso
        l.push({ k, d: d0 + u * L, t: t.id, s, x: A.x + wx * w, y: A.y + wy * w, r: Math.atan2(wy, wx), seno: Math.abs(det) / (L * t.largo), cot: (vx * wx + vy * wy) / (vy * wx - vx * wy) });
      }
      d0 += L;
    }
  }
  for (const t of red.tramos.values()) t.pasos = 0; for (const p of l) red.tramos.get(p.t).pasos++;
  Object.defineProperty(P, '_pasos', { value: { sello, red, l }, configurable: true, enumerable: false, writable: true }); return l;
}
