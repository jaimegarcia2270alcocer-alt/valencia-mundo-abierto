// La lista de viajes para quien dibuja la ría: qué barco está, qué lleva, a dónde va, cuándo salió y cuándo vuelve. Solo lee la partida; no guarda nada.
import { CIUDADES, lejos } from './mundo.js';
import { fecha } from './partida.js';

/** Días de cada tramo: cargando en el muelle, bajando la ría, en la mar y subiendo la ría. */
export const TRAMOS = { puerto: 9, sale: 3, entra: 3 };
const mar = (k) => lejos(k) * 40 + 8;
/** Casco según el año y la distancia. */
export const tipoDe = (anyo, k) => (lejos(k) === 1 ? (anyo < 1885 ? 'goleta' : 'vapor') : anyo < 1890 ? 'fragata' : 'vaporOceano');
/** Todos los viajes de los barcos de la villa en este momento.
 *  { id, k, ciudad, tipo, carga, fase: 'puerto'|'sale'|'mar'|'entra', avance: 0..1 dentro de la fase, salida, llegada, propio } (salida y llegada en días de partida) */
export function viajes(P) {
  const l = [], anyo = fecha(P.dia).a; for (const r of P.mundo?.rutas ?? []) { const M = mar(r.k), V = TRAMOS.puerto + TRAMOS.sale + M + TRAMOS.entra, C = CIUDADES[r.k];
    for (let i = 0; i < r.n; i++) { const d = P.dia - r.dia + Math.floor((i * V) / r.n), t = ((d % V) + V) % V, ini = P.dia - t, f = t < TRAMOS.puerto ? 'puerto' : t < TRAMOS.puerto + TRAMOS.sale ? 'sale' : t < V - TRAMOS.entra ? 'mar' : 'entra', a = { puerto: 0, sale: TRAMOS.puerto, mar: TRAMOS.puerto + TRAMOS.sale, entra: V - TRAMOS.entra }[f], largo = f === 'mar' ? M : TRAMOS[f];
      l.push({ id: `${r.k}${i}`, k: r.k, ciudad: C.nombre, tipo: tipoDe(anyo, r.k), carga: f === 'entra' || (f === 'mar' && t - a > M / 2) ? C.trae : r.ida, fase: f, avance: (t - a) / largo, salida: ini + TRAMOS.puerto, llegada: ini + V, propio: 1 }); } }
  for (const b of P.barcos) l.push({ id: `m${b.id}`, k: null, ciudad: null, tipo: b.v ? 'vapor' : 'goleta', carga: 'mineral', fase: { viene: 'entra', carga: 'puerto', va: 'sale' }[b.f], avance: null, salida: null, llegada: null, propio: 0, barco: b }); // los que vienen a por mineral ya tienen su sitio en P.barcos
  return l;
}
