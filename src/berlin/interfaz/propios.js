// Qué dibujo lleva cada cosa según el lado y el año: cosas de Berlín, y solo desde que existen.
import { cuando } from '../simulacion/tiempo.js';
import { icono } from './util.js';

// Cada lista va de lo más nuevo a lo más viejo: [desde, icono]. Fechas y fuentes, en docs/BERLIN.md.
const PROPIOS = {
  economia: [[[1949, 9, 'salchicha'], [1945, 1, 'mercado']], [[1945, 1, 'plan']]],
  ciudad: [[[1945, 1, 'oso']], [[1958, 1, 'placa'], [1945, 1, 'barrio']]],
  despacho: [[[1949, 1, 'schoneberg'], [1945, 1, 'despacho']], [[1955, 11, 'rojo'], [1945, 1, 'despacho']]],
  negocios: [[[1945, 1, 'caja']], [[1945, 1, 'engranaje']]],
  gente: [[[1945, 1, 'cafetera']], [[1958, 8, 'trabant'], [1945, 1, 'cartilla']]],
  mundo: [[[1948, 6, 'rosina'], [1945, 1, 'mundo']], [[1969, 10, 'torretv'], [1945, 1, 'mundo']]],
  calle: [[[1967, 10, 'ubahn'], [1945, 1, 'tranviab']], [[1961, 11, 'semaforo'], [1945, 1, 'tranviab']]],
  escudo: [[[1949, 1, 'schoneberg'], [1945, 1, 'puerta']], [[1955, 11, 'rojo'], [1945, 1, 'puerta']]],
};
export function propio(P, k) {
  if (k === 'enfrente') return P.unida ? 'aguja' : P.muro === 1 ? 'muro' : 'maleta'; if (P.unida) return { ciudad: 'oso', escudo: 'quadriga', calle: 'ubahn', mundo: 'mundo', despacho: 'despacho', economia: 'mercado', negocios: 'caja', gente: 'gente' }[k];
  return PROPIOS[k][P.lado].find(([a, m]) => P.mes >= cuando(a, m) - 0.01)?.[2] ?? PROPIOS[k][P.lado].at(-1)[2];
}
/** El escudo de la ciudad: chapa con el color del lado y el ayuntamiento de cada momento. */
export const escudo = (k, dibujo = ['schoneberg', 'rojo', 'quadriga'][k]) => `<span class="emblema e${k}"><svg viewBox="0 0 80 96" aria-hidden="true"><defs><linearGradient id="e${k}" x2="0" y2="1"><stop stop-color="${['#5b7d9c', '#a34a3a', '#8a8f6a'][k]}"/><stop offset="1" stop-color="${['#22394f', '#571d18', '#40452f'][k]}"/></linearGradient></defs><path d="M4 4h72v52c0 18-16 28-36 36C20 84 4 74 4 56z" fill="url(#e${k})" stroke="#d9c691" stroke-width="3"/><path d="M8 8h64v48c0 15-14 24-32 31C22 80 8 71 8 56z" fill="none" stroke="#0006" stroke-width="2"/></svg>${icono(dibujo)}</span>`;
