// Líneas que traza la villa entre barrios: ómnibus de mulas, tranvías, autobuses y trolebuses. Cuánta gente sube depende de quién vive en cada punta, del precio y de los coches que haya.
import { aviso, hay, hecho, linea } from './partida.js';
import { BARRIOS } from './plano.js';
import { anyo, caro, redondo } from './economia.js';
import { cuantos } from './ordenanzas.js';
export const TIPOS = {
  mula: { n: 'Ómnibus de mulas', x: 'Barato. Las mulas deciden el horario.', desde: 1876, hasta: 1930, cabe: 2600, mes: 46, via: 3, si: () => true },
  tranvia: { n: 'Tranvía eléctrico', x: 'Lleva a mucha gente. Hay que poner raíles y cable.', desde: 1896, hasta: 1964, cabe: 9000, mes: 118, via: 15, si: (P) => linea(P, 'tranvia') > 0, falta: 'Hace falta el primer tranvía: está en «Construir», en «Puentes y vías».' },
  bus: { n: 'Autobús', x: 'Va por donde quiere y huele a futuro.', desde: 1924, cabe: 6500, mes: 104, via: 4, si: () => true },
  trole: { n: 'Trolebús', x: 'Un autobús con miedo a soltarse.', desde: 1940, cabe: 8000, mes: 96, via: 9, si: () => true },
};
export const abiertoV = (P) => P.barrios.length > 2 && hay(P, 'escuela') && P.enc > 7;
export const topeL = (P) => Math.min(8, 1 + P.barrios.length);
export const lejos = (a, b) => Math.hypot(BARRIOS[a].x - BARRIOS[b].x, BARRIOS[a].y - BARRIOS[b].y);
const LISTA = (P) => P.tra?.l ?? [];
export const precioL = (P, a, b, t) => redondo((900 + lejos(a, b) * TIPOS[t].via) * caro(P));
/** Lo que pasa en una línea en un mes: quien quiere subir, quien cabe, lo que se cobra y lo que se gasta. */
export function cuentaL(P, q) {
  const T = TIPOS[q.t], g = cuantos(P, q.a).n + cuantos(P, q.b).n, quieren = g * 7.5 * Math.max(0.15, 1.45 - q.p / (14 * Math.max(1, caro(P) * 0.75))) * (q.n / (q.n + 0.8)) / (1 + lejos(q.a, q.b) / 6000), caben = q.n * T.cabe, van = Math.min(quieren, caben);
  return { quieren: Math.round(quieren), caben, van: Math.round(van), lleno: caben ? quieren / caben : 0, entra: (van * q.p) / 100, gasta: q.n * T.mes * caro(P) };
}
export const dineroL = (P) => LISTA(P).reduce((t, q) => { const c = cuentaL(P, q); return t + c.entra - c.gasta; }, 0);
export function impideL(P, a, b, t) {
  const T = TIPOS[t]; if (!BARRIOS[a] || !BARRIOS[b] || a === b) return 'Una línea necesita dos barrios distintos.'; if (!P.barrios.includes(a) || !P.barrios.includes(b)) return 'Ese barrio no está abierto.'; if (!T || anyo(P) < T.desde || (T.hasta && anyo(P) > T.hasta)) return 'De eso no se vende ahora.'; if (!T.si(P)) return T.falta;
  if (LISTA(P).some((q) => (q.a === a && q.b === b) || (q.a === b && q.b === a))) return 'Esa línea ya existe. Se puede cambiar abajo.'; if (LISTA(P).length >= topeL(P)) return 'No hay cocheras para más líneas. Quite una.'; return precioL(P, a, b, t) > P.din ? 'No llega el dinero.' : '';
}
export function abrirL(P, a, b, t) { const no = impideL(P, a, b, t); if (no) return no; const v = precioL(P, a, b, t); P.din -= v; P.gastado = (P.gastado ?? 0) + v * 0.5; const R = (P.tra ??= { l: [], sig: 1 }); R.l.push({ id: R.sig++, a, b, t, n: 1, p: 10 }); hecho(P, `Línea nueva: ${TIPOS[t].n.toLowerCase()} de ${BARRIOS[a].nombre} a ${BARRIOS[b].nombre}`, 2, null, 'inventado', 'Los de una punta ya pueden criticar en persona a los de la otra.'); return ''; }
export function tocaL(P, id, que) {
  const i = LISTA(P).findIndex((q) => q.id === +id), q = LISTA(P)[i]; if (!q) return 'Esa línea ya no pasa.'; if (que === 'quita') { P.tra.l.splice(i, 1); P.animo -= 1; hecho(P, `Se cierra la línea de ${BARRIOS[q.a].nombre} a ${BARRIOS[q.b].nombre}`, 1); return ''; }
  if (que === 'mas') { const v = redondo(TIPOS[q.t].mes * 9 * caro(P)); if (P.din < v) return 'No llega el dinero.'; if (q.n >= 12) return 'Doce coches seguidos ya son un tren.'; P.din -= v; q.n++; } else if (que === 'menos') { if (q.n < 2) return 'Con cero coches se espera mucho.'; q.n--; } else if (que === 'sube') { if (q.p >= 40) return 'Por ese dinero se compran zapatos.'; q.p += 5; } else if (que === 'baja') { if (!q.p) return 'Ya es gratis.'; q.p -= 5; } return '';
}
/** Barrios unidos por líneas con coches, y lo apretados que van. */
export const red = (P) => { const S = new Set(); let ll = 0, n = 0; for (const q of LISTA(P)) { S.add(q.a).add(q.b); ll += Math.max(0, cuentaL(P, q).lleno - 1); n++; } return { unidos: S.size, parte: P.barrios.length ? S.size / P.barrios.length : 0, apreton: n ? Math.min(1, ll / n) : 0 }; };
const cache = new WeakMap(), deHoy = (P) => { const c = cache.get(P), f = JSON.stringify(P.tra.l); if (c && c.dia === P.dia && c.f === f) return c.r; const r = red(P); cache.set(P, { dia: P.dia, f, r }); return r; };
export function bonoTransporte(P, k) { if (!P.tra?.l.length || (k !== 'comercio' && k !== 'animo')) return 0; const r = deHoy(P); return k === 'comercio' ? r.parte * 0.045 : r.parte * 5 - r.apreton * 6; }
export function mesTransporte(P) { for (const q of LISTA(P)) { const T = TIPOS[q.t]; if (T.hasta && anyo(P) > T.hasta) { q.t = 'bus'; aviso(P, `Se jubila el último ${T.n.toLowerCase()} de ${BARRIOS[q.a].nombre}. La línea sigue con autobuses.`, 'otro'); } } }
