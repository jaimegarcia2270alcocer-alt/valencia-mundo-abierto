// El carácter de cada barrio: a qué se dedica y qué manías se le consienten. Rinde según lo que haya construido de verdad.
import { cuando } from './tiempo.js';

const c = cuando, lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** pide: los edificios que lo hacen rendir. e: lo que se nota si el barrio encaja y pesa lo suyo. din y com van por mes. */
export const CARACTERES = [
  { id: 'dormir', lado: 0, a: c(1947), n: 'Para dormir', pide: ['altbau', 'social', 'privada', 'pisos', 'casita', 'parque', 'escuela'], pn: 'casas, escuelas y parques', e: { ani: 3.5, conf: -2 }, t: 'Los coches van despacio y los niños no. A partir de las nueve se oye crecer el seto.' },
  { id: 'compras', lado: 0, a: c(1949), n: 'De compras', pide: ['comercio', 'mercado', 'oficinas', 'cine'], pn: 'tiendas, mercados y oficinas', e: { conf: 4, din: 0.35, ani: -1 }, t: 'Los escaparates se encienden antes que las casas. Los vecinos dicen que así leen gratis.' },
  { id: 'noche', lado: 0, a: c(1950), n: 'De noche', pide: ['cine', 'club', 'cultura', 'comercio'], pn: 'cines, tiendas y locales', e: { ani: 3, lib: 4, din: 0.15, conf: -2 }, t: 'Se despierta a las seis de la tarde y desayuna a las siete. La panadería ha cambiado de turno.' },
  { id: 'talleres', lado: 0, a: c(1948), n: 'De talleres', pide: ['industria', 'tejar', 'obrador', 'taller', 'cocheras'], pn: 'fábricas y talleres', e: { inv: 0.16, din: 0.25, ani: -2 }, t: 'Todo suena a martillo. El que duerme es que trabaja de noche.' },
  { id: 'visita', lado: 1, a: c(1950), n: 'Para la visita', pide: ['palacio', 'ministerio', 'parque', 'cine', 'tienda'], pn: 'palacios, cines y parques', e: { pat: 0.35, ani: -2 }, t: 'Pintado hasta donde alcanza la vista desde el coche. El coche no gira nunca a la izquierda.' },
  { id: 'fabrica', lado: 1, a: c(1948), n: 'De turno de noche', pide: ['veb', 'obrador', 'tejar', 'cocheras', 'guarderia'], pn: 'fábricas del pueblo y guarderías', e: { brig: 0.14, ani: -1.5 }, t: 'Tres turnos, tres desayunos y una sola cafetera, que tiene medalla.' },
  { id: 'pintores', lado: 1, a: c(1956), n: 'De pintores y poetas', pide: ['altbau', 'cultura', 'cine', 'comedor'], pn: 'casas viejas y locales de cultura', e: { ani: 3, lib: 5, pat: -0.25 }, t: 'Alquileres bajos, techos altos y goteras con opinión. Hay un poeta por portal y un señor que toma nota.' },
  { id: 'huertas', lado: 1, a: c(1947), n: 'De huertas', pide: ['huerto', 'casita', 'parque', 'escuela'], pn: 'huertos, casitas y parques', e: { ani: 2.5, com: 0.05, brig: -0.05 }, t: 'Cada casa tiene un manzano y cada manzano, un vecino que lo vigila.' },
];
export const caracter = (id) => CARACTERES.find((q) => q.id === id), PAUSA = 18, MINIMO = 8;
export const caracteresDe = (P, l) => (P.unida ? [] : CARACTERES.filter((q) => q.lado === l.k && P.mes >= q.a));
export const cuantos = (P) => (P.mes < c(1952) ? 1 : P.mes < c(1963) ? 2 : 3);
/** Lo que hay en pie en un barrio: { total, de: {tipo: cuántos} }. */
export function censo(P, l) { const B = {}; for (const p of P.red.parcelas.values()) if (p.l === l.k && p.k && !p.obra && p.d < 2) { const b = (B[p.b] ??= { total: 0, de: {} }); b.total++; b.de[p.k] = (b.de[p.k] ?? 0) + 1; } return B; }
/** De 0,25 a 1: cuánto encaja lo construido con lo que se pide. Con un tercio del barrio ya basta. */
export const encaja = (b, q) => (b ? lim(0.25 + (q.pide.reduce((s, k) => s + (b.de[k] ?? 0), 0) / Math.max(1, b.total)) * 2.2, 0.25, 1) : 0.25);
const peso = (b) => lim(0.4 + (b?.total ?? 0) / 90, 0.4, 1);
export function noCaracter(P, l, b, id) {
  const o = l.bar?.[b], q = caracter(id); if (id && (!q || !caracteresDe(P, l).includes(q))) return 'Todavía no toca.';
  if (o && o.m + PAUSA > P.mes) return `Los vecinos aún se están acostumbrando. Vuelva dentro de ${Math.ceil(o.m + PAUSA - P.mes)} meses.`;
  if (!id || o) return ''; if (Object.keys(l.bar ?? {}).length >= cuantos(P)) return `Solo hay papel para ${cuantos(P) === 1 ? 'un barrio' : `${cuantos(P)} barrios`}. ${P.mes < c(1963) ? 'Más adelante habrá más papel.' : 'Quite uno antes.'}`;
  return (censo(P, l)[b]?.total ?? 0) < MINIMO ? `Hacen falta ${MINIMO} edificios en pie. Con menos no es un barrio, es una esquina.` : '';
}
function suma(P, l) { const C = censo(P, l), r = {}; for (const [b, o] of Object.entries(l.bar)) { const q = caracter(o.id), f = encaja(C[b], q) * peso(C[b]); o.f = f; for (const [k, v] of Object.entries(q.e)) r[k] = (r[k] ?? 0) + (v < 0 ? v * 0.8 : v * f); } l.barE = r; }
export function ponCaracter(P, l, b, id) { const no = noCaracter(P, l, b, id); if (no) return no; l.bar ??= {}; if (!id) delete l.bar[b]; else l.bar[b] = { id, m: P.mes, f: 0 }; suma(P, l); return ''; }
export const deBarrio = (l, k) => l.barE?.[k] ?? 0;
export function vivirBarrios(P, l) {
  if (P.unida || l.barM === Math.floor(P.mes)) return; l.barM = Math.floor(P.mes); if (l.bar && Object.keys(l.bar).length) suma(P, l);
  if ((l.k === P.lado && !P.bots) || l.barM % 7 !== 3 || Object.keys(l.bar ?? {}).length >= cuantos(P)) return;
  const C = censo(P, l), Q = caracteresDe(P, l); let m = null; for (const [b, z] of Object.entries(C)) if (z.total >= MINIMO && !l.bar?.[b]) for (const q of Q) { const f = encaja(z, q) * peso(z) - (Object.values(l.bar ?? {}).some((o) => o.id === q.id) ? 0.55 : 0); if (!m || f > m.f) m = { f, b, id: q.id }; }
  if (m) ponCaracter(P, l, m.b, m.id);
}
