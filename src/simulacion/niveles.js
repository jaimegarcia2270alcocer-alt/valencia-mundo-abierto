// Calles a distinta altura: puentes, pasos elevados y túneles. Cada calle tiene un nivel y cada cruce también; las rampas salen solas.
export const ALTO = 7, RAMPA = 48, LIBRE = 5; // metros por nivel, metros de rampa por nivel y altura que hace falta para pasar por debajo
export const NIVELES = [[0, 'A pie de calle', 'cruza con todo'], [1, 'Elevada', 'pasa por encima'], [2, 'Muy elevada', 'por encima de otra elevada'], [-1, 'Túnel', 'pasa por debajo de todo']];
export const PRECIO_NIVEL = (n) => (n > 0 ? 1 + 3 * n : n < 0 ? 8 : 1), CUIDADO_NIVEL = (n) => (n > 0 ? 2 : n < 0 ? 3 : 1);

/** Alturas de una calle: pares [metros desde el principio, altura]. */
export function perfil(na, nivel, nb, largo) {
  let a = Math.abs(nivel - na) * RAMPA, b = Math.abs(nivel - nb) * RAMPA;
  if (a + b > largo) { const k = largo / (a + b); a *= k; b *= k; }
  const l = [[0, na * ALTO]]; if (a) l.push([a, nivel * ALTO]); if (b) { if (largo - b > a + 0.01) l.push([largo - b, nivel * ALTO]); l.push([largo, nb * ALTO]); } else l.push([largo, nivel * ALTO]);
  return l;
}
export function alturaEn(p, s) {
  if (!p) return 0;
  for (let i = 1; i < p.length; i++) if (s <= p[i][0]) { const [s0, h0] = p[i - 1], [s1, h1] = p[i]; return s1 - s0 < 0.01 ? h1 : h0 + ((h1 - h0) * Math.max(0, s - s0)) / (s1 - s0); }
  return p.at(-1)[1];
}
/** El nivel en el que está ese punto, o null si es rampa. */
export function nivelEn(p, s) { const h = alturaEn(p, s) / ALTO, n = Math.round(h); return Math.abs(h - n) < 0.02 && Math.abs(alturaEn(p, s + 4) / ALTO - n) < 0.1 && Math.abs(alturaEn(p, Math.max(0, s - 4)) / ALTO - n) < 0.1 ? n : null; }

/** Trozos que ocupan suelo: todo menos lo que va hondo. */
export function huella(p, largo) {
  if (!p) return [[0, largo]];
  const l = []; let a = null;
  for (let s = 0, n = Math.ceil(largo / 2); s <= n; s++) { const d = (s / n) * largo, fuera = alturaEn(p, d) > -LIBRE; if (fuera && a === null) a = d; if (a !== null && (!fuera || s === n)) { l.push([a, d]); a = null; } }
  return l;
}
/** Por qué no cabe la rampa, o nada. */
export function pegaRampa(na, nivel, nb, largo) { const n = Math.abs(nivel - na) + Math.abs(nivel - nb); return n && largo < n * 30 ? `Para subir y bajar hacen falta al menos ${n * 30} m` : ''; }
