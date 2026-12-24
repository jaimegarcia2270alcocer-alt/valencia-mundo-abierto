// Lo que crece alrededor de los astilleros: vías, montones, tapias, naves y casas de obreros. Inventado en su sitio exacto, propio de la época.
// Es decorado: no da ni quita nada en la partida, y por eso no se guarda.
import { cuando } from './partida.js';

/** k: qué es. x, y: el centro. r: hacia dónde mira. l y w: largo y ancho. de y a: cuándo llega y cuándo se va. */
const Y = (a, m = 1) => cuando(a, m), G = Math.PI / 180;
export const FABRIL = { sestao: [
  // el apartadero entre La Naval y el astillero de la villa
  { k: 'via', de: Y(1905), a: Y(1990), p: [[112, 386], [60, 386], [8, 386], [-10, 389], [-21, 398], [-25, 412], [-25, 440], [-25, 486]], vagones: [[16, 3, 0], [150, 3, 1], [196, 2, 0]] },
  { k: 'via', de: Y(1916), a: Y(1990), p: [[-25, 420], [-28, 436], [-36, 450], [-40, 464], [-40, 484]], vagones: [[34, 2, 1]] },
  { k: 'monton', de: Y(1905), x: -40, y: 404, l: 13, c: 0 }, { k: 'monton', de: Y(1905), x: -42, y: 421, l: 10, c: 1 }, { k: 'monton', de: Y(1916), x: -52, y: 434, l: 9, c: 0 },
  { k: 'tapia', de: Y(1916), p: [[-53, 400], [-62, 422], [-63, 436]] }, { k: 'tapia', de: Y(1905), p: [[116, 378], [66, 378]] }, { k: 'tapia', de: Y(1905), p: [[52, 378], [2, 378], [-20, 384]] },
  // la fundición y las casas que miran al astillero de la villa
  { k: 'nave', de: Y(1906), x: 92, y: 360, r: 0, l: 40, w: 18, h: 7.4, n: 3, humo: 1 }, { k: 'monton', de: Y(1906), x: 61, y: 362, l: 10, c: 1 },
  { k: 'casas', de: Y(1907), x: 16, y: 360, r: 0, l: 54, w: 9 }, { k: 'casas', de: Y(1912), x: 16, y: 339, r: 0, l: 54, w: 9 },
  // las casas de La Naval, detrás de la grada
  { k: 'casas', de: Y(1917), x: -170, y: 545, r: 124 * G, l: 48, w: 9 }, { k: 'casas', de: Y(1918), x: -151, y: 558, r: 124 * G, l: 48, w: 9 }, { k: 'tapia', de: Y(1916), p: [[-141, 508], [-128, 521], [-128, 546]] },
], olabeaga: [
  { k: 'tapia', de: Y(1901), p: [[846, -1060], [880, -1061], [912, -1064], [944, -1066]] }, { k: 'monton', de: Y(1901), x: 972, y: -1047, l: 10, c: 0, a: Y(1988, 7) }, { k: 'monton', de: Y(1903), x: 988, y: -1044, l: 9, c: 1, a: Y(1988, 7) },
  { k: 'casas', de: Y(1904), x: 1006, y: -1064, r: 0, l: 48, w: 9 }, { k: 'casas', de: Y(1908), x: 1000, y: -1100, r: 0, l: 48, w: 9 }, { k: 'casas', de: Y(1912), x: 1000, y: -1121, r: 0, l: 48, w: 9 },
  { k: 'nave', de: Y(1903), x: 1068, y: -1050, r: 0, l: 26, w: 15, h: 6.4, n: 2, humo: 1 }, { k: 'monton', de: Y(1903), x: 1092, y: -1056, l: 8, c: 0 },
] };
/** Puntos de una línea quebrada, uno cada paso metros: [x, y, rumbo]. */
export function tramos(p, paso) { const l = []; let falta = 0; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(b[1] - a[1], b[0] - a[0]); let s = falta; for (; s < d; s += paso) l.push([a[0] + ((b[0] - a[0]) * s) / d, a[1] + ((b[1] - a[1]) * s) / d, r]); falta = s - d; } return l; }
const viva = (q, d) => d === undefined || (d >= q.de && d < (q.a ?? Infinity));
export const hay = (zona, d) => FABRIL[zona].filter((q) => viva(q, d));
/** Círculos de suelo que ocupa todo: [x, y, r, pieza]. Sin fecha, los de siempre. */
export function huella(d) {
  const l = []; for (const z of Object.keys(FABRIL)) for (const q of hay(z, d)) if (q.p) for (const [x, y] of tramos(q.p, 6)) l.push([x, y, q.k === 'via' ? 3 : 2, q]); else if (q.k === 'monton') l.push([q.x, q.y, q.l * .55, q]);
  else { const c = Math.cos(q.r), s = Math.sin(q.r), r = q.w / 2 + 1; for (let u = -q.l / 2 + r * .7; u <= q.l / 2 - r * .7 + .1; u += r) l.push([q.x + u * c, q.y + u * s, r, q]); } return l;
}
