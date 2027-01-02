// El plano del puerto: forma real de los muelles (© OpenStreetMap contributors), viales, atraques y patios. Solo números; lo dibuja src/vista/puerto.js.
import { puertoDe, tiene } from './puerto.js';

const rad = (g) => (g * Math.PI) / 180;
/** Atraques: centro del barco, rumbo, etapa que lo abre y tamaño del barco. */
export const ATRAQUES = [
  ['puerta', 3216, -647, 49], ['puerta', 3302, -913, -56], ['dique', 3498, -569, -5], ['dique', 3403, -1030, -36], ['dique', 3577, -966, 51.2], ['dique', 3688, -827, 51.2],
  ['sur', 3912, -2316, -22.8, 1.2], ['sur', 4122, -2404, -22.8, 1.2],
  ['levante', 3973, -1169, -61.3, 1.35], ['levante', 4160, -1511, -61.3, 1.35], ['levante', 4351, -1862, -61.3, 1.35],
  ['xita', 5376, -2700, 90, 1.35], ['xita', 5376, -3080, 90, 1.35],
  ['felipe', 3551, -3566, -22.4, 1.75], ['felipe', 3902, -3711, -22.4, 1.75], ['felipe', 4253, -3856, -22.4, 1.75],
  ['norte', 5330, -1565, 22.4, 1.95], ['norte', 5880, -1338, 22.4, 1.95],
].map(([de, x, y, g, k = 1]) => ({ de, x, y, r: rad(g), k }));
const DENTRO = [[6965, -300], [5500, -330], [5160, -345], [5040, -420], [5010, -580], [4930, -668], [4800, -655], [4550, -612], [4300, -594], [4180, -604], [4020, -597], [3940, -607], [3860, -640], [3780, -691], [3700, -745], [3610, -775]];
const SUR = [[6965, -3960], [5600, -3800], [5230, -3640], [4960, -3120], [4620, -2580], [4470, -2370]];
const RUTA = {
  sur: [...SUR, [4330, -2260]], levante: [...SUR, [4330, -2070]], xita: [[6965, -3960], [5600, -3800], [5230, -3700], [5250, -3420]], felipe: [[6965, -3960], [5600, -3800], [5230, -3640], [4900, -3260], [4470, -3330], [4330, -3600]],
  norte: [[6965, -3300], [6330, -2800], [6250, -2400], [6490, -1750], [6420, -1560], [6130, -1420]],
};
const MAS = { 7: [], 6: [[4130, -2280], [3960, -2230]], 9: [[4230, -1760]], 8: [[4230, -1760], [4040, -1420]], 12: [], 11: [[5270, -3080]], 14: [[4050, -3640]], 13: [[4050, -3640], [3720, -3490]], 16: [[5800, -1660], [5560, -1700]] };
/** Curva suave que pasa por los puntos. */
function suave(p, paso = 70) {
  const r = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / paso)); for (let k = 0; k < n; k++) { const t = k / n, q = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); r.push([q(0), q(1)]); } } return [...r, p.at(-1)];
}
/** Camino de entrada hasta un atraque: siempre por agua y con sitio a los lados (lo mide pruebas/puerto.test.js). */
export const rutaBarco = (i) => { const a = ATRAQUES[i]; return suave([...(RUTA[a.de] ?? DENTRO), ...(MAS[i] ?? []), [a.x, a.y]]); };
/** Atraques abiertos, de los más modernos a los viejos. Con la Marina, la dársena vieja ya no carga. */
export const abiertos = (P) => ATRAQUES.map((a, i) => i).filter((i) => tiene(P, ATRAQUES[i].de) && !(i < 6 && tiene(P, 'marina'))).sort((a, b) => Math.floor(ATRAQUES[b].k * 10) - Math.floor(ATRAQUES[a].k * 10) || a - b);
/** Barcos que hay: uno de paso, uno por línea y los del tránsito. */
export const barcos = (P) => { const l = abiertos(P), n = 1 + Object.values(P.comercio.lineas).reduce((a, b) => a + b, 0) + Math.round(puertoDe(P).paso / 2500); return l.slice(0, Math.min(l.length, n)); };

// ---- tinglados: los viejos de la dársena, con arcos ----
export const TINGLADOS = [['puerta', 3176, -611, 49, 104, 24], ['puerta', 3254, -945, -56, 150, 24], ['puerta', 3160, -790, -66, 62, 18], ['dique', 3500, -503, -5, 170, 24], ['dique', 3392, -1092, -36, 120, 24]].map(([de, x, y, g, l, a]) => ({ de, x, y, r: rad(g), l, a }));

// ---- viales: por aquí van los camiones dentro del puerto. Cada uno empieza donde acaba su padre ----
const T = [[3060, -680], [3104, -684], [3121, -704], [3121, -775], [3150, -895], [3296, -1066], [3436, -1168], [3478, -1200]];
const N = [...T, [3530, -1160], [3700, -950], [3805, -822], [3905, -765], [3990, -785], [4320, -880], [4440, -1060], [4545, -1105], [4800, -985]], S = [...T, [3478, -1500], [3492, -1850], [3550, -2230]], F = [...S, [3500, -2390], [3400, -2560], [3345, -2800], [3270, -3040], [3140, -3420]];
/** de: etapa. p: recorrido desde la puerta. patio: por dónde da la vuelta dentro de la terminal. */
export const VIALES = [
  { de: 'puerta', p: T.slice(0, 6) }, { de: 'dique', p: N.slice(0, 11) }, { de: 'sur', p: [...S, [3640, -2330]] },
  { de: 'levante', p: [...N, [4838, -1060], [4838, -1250]] }, { de: 'xita', p: [...N, [4838, -1060], [4838, -1640], [4880, -1715], [4985, -1738], [5068, -1738], [5150, -1772], [5260, -1890], [5400, -2200], [5470, -2360], [5560, -2470]] },
  { de: 'felipe', p: [...F, [3165, -3560]] }, { de: 'zal', p: [...F.slice(0, -3), [3300, -2760], [3190, -2800], [3070, -2810]] },
  { de: 'norte', p: [...N, [4900, -925], [5040, -850], [5150, -900], [5190, -1000]] },
];

// ---- terminales: muelle de q0 a q1, con la tierra a la izquierda (lado 1) o a la derecha (-1) del muelle ----
export const TERMINALES = [
  { de: 'sur', q: [[3762, -2286], [4236, -2486]], lado: -1, fondo: 430, gruas: 2, alto: 3, k: 1 },
  { de: 'levante', q: [[3886, -946], [4590, -2236]], lado: 1, fondo: 560, gruas: 5, alto: 4, k: 1.05 },
  { de: 'xita', q: [[5412, -2470], [5408, -3400]], lado: 1, fondo: 232, gruas: 3, alto: 4, k: 1.05 },
  { de: 'felipe', q: [[3246, -3478], [4556, -4020]], lado: -1, fondo: 430, gruas: 7, alto: 5, k: 1.35 },
  { de: 'norte', q: [[5066, -1638], [6144, -1194]], lado: 1, fondo: 470, gruas: 6, alto: 5, k: 1.5 },
];
/** La plataforma que se gana al mar en la Ampliación Norte. */
export const NORTE = [[5111, -935], [5484, -692], [5878, -858], [6226, -978], [6144, -1194], [5066, -1638], [5010, -1690], [4985, -1560], [4940, -1480], [4880, -1470], [4890, -1390], [4955, -1300], [4985, -1215], [5010, -1060], [5040, -990], [5080, -995]];

const pares = (a) => { const r = []; for (let i = 0; i + 1 < a.length; i += 2) r.push([a[i], a[i + 1]]); return r; };
/** Trozo de orilla entre dos puntos, por el lado que pasa cerca de un tercero. */
export function orla(mapa, a, b, por) {
  let mejor = null; const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  for (const pol of mapa.mar) for (const an of pol) {
    let l = pares(an); if (d(l[0], l.at(-1)) < 0.1) l = l.slice(0, -1); const cerca = (q) => l.reduce((m, p, i) => (d(p, q) < d(l[m], q) ? i : m), 0), i = cerca(a), j = cerca(b), e = d(l[i], a) + d(l[j], b);
    if (!mejor || e < mejor.e) mejor = { e, l, i, j };
  }
  const { l, i, j } = mejor, va = (s) => { const r = []; for (let k = i, n = 0; n <= l.length; k = (k + s + l.length) % l.length, n++) { r.push(l[k]); if (k === j) break; } return r; }, x = va(1), y = va(-1), c = (r) => Math.min(...r.map((p) => d(p, por)));
  return c(x) <= c(y) ? x : y;
}
/** Suelo firme de cada etapa: la orilla real y, por tierra, unas esquinas. */
export const SUELOS = [
  { de: 'puerta', a: [3655, -560], b: [3790, -740], por: [3140, -745], cierra: [[3880, -690], [3866, -800], [3812, -903], [3568, -1206], [3500, -1216], [3430, -1190], [3280, -1086], [3132, -906], [3102, -780], [3102, -664], [3140, -606], [3230, -505], [3330, -466], [3655, -480]] },
  { de: 'sur', a: [3690, -2240], b: [3437, -2930], por: [4280, -2560], cierra: [[3330, -2890], [3375, -2560], [3480, -2380], [3530, -2215]] },
  { de: 'levante', a: [3868, -905], b: [4990, -1228], por: [4600, -2255], cierra: [[4990, -960], [4900, -905], [4545, -1075], [4460, -1040], [4340, -862], [3990, -765], [3880, -775], [3816, -900]] },
  { de: 'xita', a: [4990, -1752], b: [5010, -1726], por: [5410, -3000], cierra: [] },
  { de: 'felipe', a: [3236, -3430], b: [3320, -4290], por: [4570, -4030], cierra: [[3180, -4180], [3110, -3560], [3110, -3410]] },
];
export const agua = (mapa) => (x, y) => { if (x >= 6999) return true; let r = false; for (const pol of mapa.mar) for (const a of pol) for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) if (a[i + 1] > y !== a[j + 1] > y && x < ((a[j] - a[i]) * (y - a[i + 1])) / (a[j + 1] - a[i + 1]) + a[i]) r = !r; return r; };
