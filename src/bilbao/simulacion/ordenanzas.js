// Normas de cada barrio: pocas, con cuerpo y con alguien que sale perdiendo. Cada una cuenta según la gente que vive allí.
import { hay } from './partida.js';
import { como } from './catalogo.js';
import { BARRIOS } from './plano.js';
import { anyo, caro } from './economia.js';
/** ef: efecto si toda la villa viviera en ese barrio. mes: pesetas por vecino. desde: año. en: barrios donde tiene sentido. */
export const NORMAS = {
  faroles: { n: 'Faroles toda la noche', x: 'Se ve por dónde se pisa. A veces se preferiría no verlo.', ef: { animo: 7, comercio: 0.03 }, mes: 0.13 },
  basura: { n: 'Carro de basura y riego', x: 'Pasa cada mañana. El gallo ha pedido el traslado.', ef: { salud: 9 }, mes: 0.14 },
  renta: { n: 'Tope al alquiler', x: 'Los inquilinos respiran. Los caseros, por la boca.', ef: { tension: -11, clima: -9 }, mes: 0 },
  cerdos: { n: 'Nada de cerdos en el portal', x: 'Más limpio y menos conversación.', ef: { salud: 6, animo: -4 }, mes: 0, hasta: 1905 },
  humos: { n: 'Chimeneas más altas', x: 'El humo se va más lejos, que es donde vive otro.', ef: { salud: 9, hierro: -0.05 }, mes: 0.02, en: ['desierto', 'portugalete', 'mina'] },
  orquesta: { n: 'Música los domingos', x: 'Una banda y dos coros. Nunca a la vez, por seguridad.', ef: { animo: 8 }, mes: 0.12 },
  taberna: { n: 'Las tabernas cierran a las once', x: 'El lunes viene más gente a trabajar, y más seria.', ef: { mina: 0.05, hierro: 0.03, animo: -7 }, mes: 0 },
  mercadillo: { n: 'Puestos en la calle', x: 'Se vende de todo. Una parte es de alguien.', ef: { comercio: 0.06, salud: -3 }, mes: 0 },
  arbolado: { n: 'Árboles y bancos', x: 'Un árbol cada diez pasos y un jubilado cada árbol.', ef: { animo: 6, salud: 3 }, mes: 0.1, desde: 1888 },
  retrete: { n: 'Inspección de viviendas', x: 'Un señor mira debajo de la cama y apunta.', ef: { salud: 11, clima: -4 }, mes: 0.09, desde: 1894 },
  luz: { n: 'Luz eléctrica en la calle', x: 'Las polillas han hecho consejo.', ef: { animo: 6, comercio: 0.06 }, mes: 0.2, desde: 1896 },
};
export const TOPE_N = 2;
export const abiertoN = (P) => hay(P, 'escuela');
/** Gente que cabe en un barrio, y qué parte es de la villa. */
export function cuantos(P, b) { let n = 0, t = 0, casas = 0, bien = 0; for (const [id, c] of Object.entries(P.casas)) { if (c.q > 0) continue; const e = como(c), cabe = e.cabe ?? 0, aqui = P.L.solares.get(+id)?.b === b; t += cabe; if (aqui) { n += cabe; casas++; if (c.m) bien++; } } return { n, parte: t ? n / t : 0, casas, bien }; }
export const puestas = (P, b) => P.normas?.[b] ?? [];
export const posibles = (P, b) => Object.keys(NORMAS).filter((k) => { const q = NORMAS[k], a = anyo(P); return (!q.en || q.en.includes(b)) && a >= (q.desde ?? 0) && (a < (q.hasta ?? 9999) || puestas(P, b).includes(k)); });
export function norma(P, b, k) { if (!BARRIOS[b] || !NORMAS[k] || !P.barrios.includes(b)) return 'Ese barrio no está abierto.'; const l = (P.normas ??= {})[b] ??= [], i = l.indexOf(k); if (i >= 0) { l.splice(i, 1); return ''; } if (l.length >= TOPE_N) return 'Dos normas por barrio. Con tres, la gente deja de leerlas. Quite una.'; l.push(k); return ''; }
const cache = new WeakMap();
const partes = (P) => { const c = cache.get(P); if (c && c.dia === P.dia && c.n === Object.keys(P.casas).length) return c.p; const p = Object.fromEntries(P.barrios.map((b) => [b, cuantos(P, b)])); cache.set(P, { dia: P.dia, n: Object.keys(P.casas).length, p }); return p; };
export function bonoNormas(P, k) { if (!P.normas) return 0; let t = 0; for (const [b, l] of Object.entries(P.normas)) for (const n of l) if (NORMAS[n]?.ef[k]) t += NORMAS[n].ef[k] * (partes(P)[b]?.parte ?? 0); return t; }
export const costeNormas = (P) => { if (!P.normas) return 0; let t = 0; for (const [b, l] of Object.entries(P.normas)) for (const n of l) t += (NORMAS[n]?.mes ?? 0) * (partes(P)[b]?.n ?? 0); return t * caro(P); };
