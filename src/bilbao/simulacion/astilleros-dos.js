// Los otros dos astilleros de la ría: Euskalduna, en Olabeaga, y La Naval, en Sestao. Dónde están, desde cuándo y qué tienen en la grada.
// Solo cuentas a partir de la fecha: no guardan nada en la partida. Las fechas reales y sus fuentes, en docs/BILBAO.md.
import { cuando } from './partida.js';

/** Hechos con fecha. portu: 3-9-1902, primer barco de Euskalduna. alfonso: quilla 27-4-1916, botadura 14-9-1920. */
export const FECHAS = { euskalduna: cuando(1900, 3, 27), portu: cuando(1902, 9, 3), solar: cuando(1915, 7), naval: cuando(1916, 4, 27), alfonso: cuando(1920, 9, 14), carola: cuando(1957), cierre: cuando(1988, 6, 23) };
/** Las gradas: x, y es lo alto, r hacia dónde baja, l lo que mide hasta el agua, w el ancho, h la altura arriba. */
export const GRADA_E = { x: 1035, y: -1035, r: Math.atan2(27, -50), l: 57, w: 12, h: 5.9 }, GRADA_N = { x: -104, y: 471, r: 1.107, l: 94, w: 19, h: 6.2 };
/** Grúas de mástil de La Naval: [a lo largo de la grada, lado], a 13,4 m del eje. */
export const MASTILES_N = [[14, -1], [42, -1], [70, -1], [50, 1], [78, 1]];
/** El dique de Olabeaga por dentro, y desde dónde se le abre la boca. */
export const DIQUE_E = { x0: 898, x1: 950, y0: -1037, y1: -1026, boca: 868 };
/** 0 nada, 1 en obras, 2 trabajando, 3 cerrado: quedan el dique, la casa de bombas y la grúa. */
export const estadoE = (d) => (d < FECHAS.euskalduna ? 0 : d < FECHAS.euskalduna + 420 ? 1 : d < FECHAS.cierre ? 2 : 3);
export const estadoN = (d) => (d < FECHAS.solar ? 0 : d < FECHAS.naval ? 1 : 2);
const tanda = (d, a, dura, hueco, t) => { const n = Math.floor((d - a) / (dura + hueco)), av = (d - a - n * (dura + hueco)) / dura; return av >= 1 ? null : { id: `${t(n)}${n}`, tipo: t(n), av }; };
/** Lo que hay en cada grada: { id, tipo, av de 0 a 1, casa, talla } o null si está vacía. */
export function enGradaE(d) {
  if (estadoE(d) !== 2) return null; const F = FECHAS; if (d < F.portu) return d < F.portu - 200 ? null : { id: 'portu', tipo: 'ganguil', casa: 'junta', av: (d - F.portu + 200) / 200, nombre: 'Portu' };
  const a = 1902 + (d - F.portu) / 360, q = tanda(d, F.portu + 40, 380, 40, (n) => (n % 3 === 2 && a < 1930 ? 'pasaje' : a < 1950 ? 'vapor' : 'pesquero')); return q && { ...q, casa: ['arriaran', 'olaveaga'][Math.floor((d - F.portu) / 420) % 2] };
}
export function enGradaN(d) {
  const F = FECHAS; if (d < F.naval) return null; if (d < F.alfonso) return { id: 'alfonso', tipo: 'trasatlantico', casa: 'arriaran', talla: .8, av: (d - F.naval) / (F.alfonso - F.naval), nombre: 'Alfonso XIII' };
  const a = 1920 + (d - F.alfonso) / 360, q = tanda(d, F.alfonso + 60, 540, 50, () => (a < 1950 ? 'carguero20' : 'carguero50')); return q && { ...q, casa: ['olaveaga', 'arriaran'][Math.floor((d - F.alfonso) / 590) % 2] };
}
/** Lo que ocupan, en círculos [x, y, radio]: para no plantar árboles ni poner piedras encima. */
export function suelo(d = Infinity) {
  const l = [], fila = (G, a, b, v, r) => { const c = Math.cos(G.r), s = Math.sin(G.r); for (let u = a; u <= b; u += r) l.push([G.x + u * c - v * s, G.y + u * s + v * c, r]); };
  if (d >= FECHAS.euskalduna) { fila(GRADA_E, -8, 70, 0, 13); for (let x = 850; x <= 958; x += 10) l.push([x, -1048, 11], [x, x > 890 ? -1032 : -1042, 10]); }
  if (d >= FECHAS.solar) { fila(GRADA_N, 3, 104, 0, 13); fila(GRADA_N, 2, 38, -24, 13); fila(GRADA_N, 44, 70, 29, 12); } return l;
}
