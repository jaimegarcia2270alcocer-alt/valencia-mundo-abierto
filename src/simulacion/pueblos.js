// Los pueblos que ya estaban: de la huerta norte a la Albufera. Cada casa tiene su sitio, y ahí no se construye.
import { curva, VIAS } from './vias.js';

const suerte = (a, b) => { let h = (Math.imul(a + 11, 374761393) + Math.imul(b + 7, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Los que viven del lago y de la playa: tienen voz propia en la Albufera. */
export const DEL_LAGO = ['El Palmar', 'El Saler', 'El Perellonet', 'Pinedo'];

const lejosDe = (lineas, x, y) => { let m = Infinity; for (const l of lineas) for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], dx = l[i][0] - a, dy = l[i][1] - b, u = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(a + dx * u - x, b + dy * u - y)); } return m; };

/** Casas de un pueblo: filas pegadas a calles estrechas alrededor de la iglesia. libre(x, y): si ahí hay tierra firme. */
export function casasDe(mapa, n, libre) {
  const [nombre, cx, cy, cuantas, radio] = mapa.pueblos[n], g = (suerte(n, 1) - 0.5) * 0.9, c = Math.cos(g), s = Math.sin(g), l = [], lago = DEL_LAGO.includes(nombre) && nombre !== 'Pinedo';
  const lineas = [...mapa.calles, ...(mapa.lejos ?? [])].map((q) => q[2]).filter((q) => lejosDe([q], cx, cy) < radio + 60), vias = Object.values(VIAS).map((v) => curva(v)).filter((v) => lejosDe([v], cx, cy) < radio + 60);
  const cabe = (u, v, a, b) => { for (const [i, j] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1]]) { const x = cx + (u + (i * a) / 2) * c - (v + (j * b) / 2) * s, y = cy + (u + (i * a) / 2) * s + (v + (j * b) / 2) * c; if (!libre(x, y) || lejosDe(lineas, x, y) < 9 || lejosDe(vias, x, y) < 12) return false; } return true; };
  const pon = (u, v, a, b, r, tipo, k) => l.push({ x: cx + u * c - v * s, y: cy + u * s + v * c, r: g + r, a, b, tipo, k });
  let ig = null; for (let R = 0; R < radio && !ig; R += 12) for (let i = 0; i < 8 && !ig; i++) { const u = Math.cos(i * 0.785) * R, v = Math.sin(i * 0.785) * R; if (cabe(u, v, 34, 18)) { ig = [u, v]; pon(u, v, 30, 14, 0, 'iglesia', suerte(n, 2)); } }
  const sitios = []; // manzanas de dos filas espalda con espalda y calle de 7 m en medio
  for (let j = -Math.ceil(radio / 37); j <= radio / 37; j++) for (const lado of [-1, 1]) for (let i = -Math.ceil(radio / 11.4); i <= radio / 11.4; i++) { if (i % 7 === 0) continue; const u = i * 11.4, v = j * 37 + lado * 9; if (Math.hypot(u, v) < radio && !(ig && Math.abs(u - ig[0]) < 28 && Math.abs(v - ig[1]) < 23)) sitios.push([Math.hypot(u, v) * (0.75 + suerte(i + 60, j * 2 + lado + n * 31) * 0.5), u, v, lado, i, j]); }
  for (const [, u, v, lado, i, j] of sitios.sort((a, b) => a[0] - b[0])) {
    if (l.length > cuantas) break; const k = suerte(i * 7 + n, j * 5 + lado); if (!cabe(u, v, 11, 13)) continue;
    pon(u, v, 10.8, 12.4, lado > 0 ? 0 : Math.PI, lago && k < (nombre === 'El Palmar' ? 0.42 : 0.12) ? 'barraca' : 'casa', k);
  }
  return l;
}
/** Todas las casas de todos los pueblos, ya colocadas. */
export function casasPueblos(mapa, libre) { return (mapa.pueblos ?? []).map((_, n) => casasDe(mapa, n, libre)); }
