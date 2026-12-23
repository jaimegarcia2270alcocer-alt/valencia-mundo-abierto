import { alturaEn } from './niveles.js';

// Por dónde pasan las vías del tren y dónde está el aeropuerto. Trazados aproximados sobre los reales; el aeropuerto está más cerca que el de Manises.
export const VIAS = {
  trengrau: [[-800, -40], [-822, -330], [-560, -800], [150, -1010], [1250, -1010], [2150, -900], [2950, -860]],
  trensur: [[-822, -330], [-880, -900], [-1080, -1650], [-1400, -2650], [-1720, -3600], [-2100, -5200]],
  trencosta: [[2150, -900], [2560, -560], [2660, 100], [2520, 1150], [2300, 2300], [2150, 3300], [1950, 5200]],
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

export const ESTACIONES = { trengrau: [[-800, -60, 0], [2820, -868, 90]], trencosta: [[2612, 420, 4]] };
export const AEROPUERTO = { x: -4700, y: 1750, r: 0.95 };
export const ANCHO_VIA = 11;
/** Lo que ocupa cada obra en el suelo: puntos y ancho. */
const A = AEROPUERTO, pista = (u, v) => [A.x + u * Math.cos(A.r) - v * Math.sin(A.r), A.y + u * Math.sin(A.r) + v * Math.cos(A.r)];
export const SUELO = { ...Object.fromEntries(Object.entries(VIAS).map(([k, l]) => [k, [curva(l), ANCHO_VIA]])), aeropuerto: [[pista(-820, 75), pista(820, 75)], 330] };
/** Fases del aeropuerto: cada proyecto lo agranda. */
export const faseAeropuerto = (P) => (!P.hechos.includes('aeropuerto') ? 0 : P.hechos.includes('regional') ? 4 : P.hechos.includes('terminal') ? 3 : P.hechos.includes('internacional') ? 2 : 1);

// ---- el puerto: muelles reales del mapa. Cada atraque: centro del barco y rumbo; cada tinglado: centro, rumbo, largo y ancho ----
export const ATRAQUES = [[3216, -647, 49], [3302, -913, -56], [3498, -569, -5], [3425, -1046, -36], [3577, -966, 51.2], [3688, -827, 51.2], [3755, -1016, 51.1], [3648, -1148, 51.1]].map(([x, y, g]) => ({ x, y, r: (g * Math.PI) / 180 }));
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
/** Si ese punto cae en los muelles, donde no se siembra nada. */
export function enMuelle(mapa, x, y) {
  if (x < 2930 || y > -440) return false;
  return orillas(mapa).some(([a, b, c, d]) => { const X = c - a, Y = d - b, u = Math.max(0, Math.min(1, ((x - a) * X + (y - b) * Y) / (X * X + Y * Y || 1))); return (a + X * u - x) ** 2 + (b + Y * u - y) ** 2 < 172 ** 2; });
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
        l.push({ k, d: d0 + u * L, t: t.id, s, x: A.x + wx * w, y: A.y + wy * w, r: Math.atan2(wy, wx), seno: Math.abs(det) / (L * t.largo) });
      }
      d0 += L;
    }
  }
  for (const t of red.tramos.values()) t.pasos = 0; for (const p of l) red.tramos.get(p.t).pasos++;
  Object.defineProperty(P, '_pasos', { value: { sello, red, l }, configurable: true, enumerable: false, writable: true }); return l;
}
