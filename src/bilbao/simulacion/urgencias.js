// Bomberos, médicos y guardias: cada aviso sale en una casa, lo atiende quien antes llega por calle y de lo que tarda depende cómo acaba.
import { BARRIOS, FONDO } from './plano.js';
import { anyo, caro, redondo } from './economia.js';
import { aviso, hecho } from './partida.js';
import { EDIFICIOS as E } from './catalogo.js';
/** Azar propio: sale de la partida y del día, así no mueve el azar de la historia y se repite igual al cargar. */
function sorteo(P, t) { let h = 2166136261 ^ Math.round((P.semilla ?? 1) * 977); for (const c of `${t}|${P.dia}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; }
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** quien: edificio del que salen. bien: minutos para llegar a tiempo. */
export const CLASES = { fuego: { nombre: 'Bomberos', quien: 'bombas', aviso: 'incendios', bien: 12 }, salud: { nombre: 'Médicos', quien: 'hospital', aviso: 'enfermos', bien: 14 }, robo: { nombre: 'Guardias', quien: 'ayuntamiento', aviso: 'robos', bien: 12 } };
/** Con qué van, según el año. v: metros por segundo; sale: minutos en salir. Las fechas son aproximadas. */
export const MEDIOS = {
  fuego: [[0, 'Bomba de mano, tirada a brazo', 2.3, 5], [1892, 'Bomba de vapor con caballos', 4.6, 4], [1914, 'Coche bomba de motor', 7.5, 2], [1950, 'Camión con escala', 11, 1.5]],
  salud: [[0, 'Camilla a hombros', 1.6, 4], [1888, 'Coche de caballos con cama', 4.2, 4], [1918, 'Ambulancia de motor', 7.5, 2.5], [1950, 'Ambulancia con sirena', 11, 2]],
  robo: [[0, 'Dos guardias a pie', 1.9, 3], [1926, 'Coche negro', 7.5, 2.5], [1950, 'Coche con radio', 11, 1.5]],
};
export const medio = (P, k) => MEDIOS[k].findLast((m) => m[0] <= anyo(P));
const FUERA = 60;

/** Las calles abiertas como red: cruces, tramos y solares. La usan también los coches que se ven. */
export function red(P) {
  const clave = P.calles.length, ya = P.L.redUr; if (ya?.clave === clave && ya.de === P.calles) return ya;
  const nodos = new Map(), tramos = new Map(), parcelas = new Map(), nodo = (id, [x, y], b) => { nodos.set(id, { id, x, y, b, tramos: [] }); return id; }, une = (id, a, b) => { const A = nodos.get(a), B = nodos.get(b); tramos.set(id, { id, a, b, tipo: 0, flujo: [0, 0, 0], largo: Math.max(0.1, Math.hypot(A.x - B.x, A.y - B.y)) }); A.tramos.push(id); B.tramos.push(id); };
  for (const b in BARRIOS) { const l = P.L.calles.filter((c) => c.b === b && !c.cose && P.calles.includes(c.id)).sort((p, q) => p.v - q.v); l.forEach((c, i) => { const g = Math.hypot(c.z[0] - c.a[0], c.z[1] - c.a[1]) / 4, ux = (c.z[0] - c.a[0]) / g, uy = (c.z[1] - c.a[1]) / g; /* cuatro metros más allá: el centro de la calle que cose el barrio */ nodo(`${c.id}a`, [c.a[0] - ux, c.a[1] - uy], b); nodo(`${c.id}z`, [c.z[0] + ux, c.z[1] + uy], b); une(c.id, `${c.id}a`, `${c.id}z`); if (i) for (const e of 'az') une(`${l[i - 1].id}-${c.id}${e}`, `${l[i - 1].id}${e}`, `${c.id}${e}`); }); }
  for (const p of P.L.solares.values()) if (tramos.has(p.calle)) parcelas.set(p.id, { id: p.id, x: p.x, y: p.y, r: p.r, t: p.calle, b: p.b, s: p });
  void FONDO; return (P.L.redUr = { clave, de: P.calles, nodos, tramos, parcelas });
}
/** Metros por calle desde un cruce a todos los de su barrio. */
function rutas(R, n) { const dist = new Map([[n, 0]]), desde = new Map(), cola = [n]; while (cola.length) { cola.sort((a, b) => dist.get(a) - dist.get(b)); const q = cola.shift(); for (const i of R.nodos.get(q).tramos) { const t = R.tramos.get(i), o = t.a === q ? t.b : t.a, d = dist.get(q) + t.largo; if (!(dist.get(o) <= d)) { dist.set(o, d); desde.set(o, i); cola.push(o); } } } return { dist, desde }; }
const viva = (c) => c && !(c.q > 0);
export const bases = (P, k) => { const R = red(P); return Object.entries(P.casas).filter(([id, c]) => c.k === CLASES[k].quien && viva(c) && R.parcelas.has(+id)).map(([id]) => R.parcelas.get(+id)); };
/** Por dónde entra en otro barrio quien viene de fuera: el cruce más cercano a su base. */
function entrada(R, b, p) { let m = Infinity, r = null; for (const n of R.nodos.values()) if (n.b === b) { const d = Math.hypot(n.x - p.x, n.y - p.y); if (d < m) { m = d; r = n.id; } } return { n: r, d: m * 1.35 }; }
/** Lo que tarda el más rápido en llegar a un solar, de dónde sale y por qué cruces pasa. */
export function tarda(P, k, id, B = bases(P, k)) {
  const R = red(P), p = R.parcelas.get(+id), [, , v, sale] = medio(P, k); if (!p || !B.length) return null; const t = R.tramos.get(p.t), C = (P.L.rutasUr ??= new Map()); if (C.de !== R) { C.clear(); C.de = R; } let mejor = null;
  for (const b of B) { const q = b.b === p.b ? { n: R.tramos.get(b.t).a, d: 0 } : entrada(R, p.b, b), r = C.get(q.n) ?? C.set(q.n, rutas(R, q.n)).get(q.n), a = r.dist.get(t.a) ?? Infinity, z = r.dist.get(t.b) ?? Infinity, d = q.d + Math.min(a, z); if (!mejor || d < mejor.d) mejor = { d, b, n: a <= z ? t.a : t.b, o: q.n, r }; }
  return { min: sale + mejor.d / v / 60, ...mejor };
}
export function camino(P, k, p) { const d = tarda(P, k, p.id); if (!d) return null; const R = red(P), l = [d.n]; for (let n = d.n; n !== d.o;) { const t = R.tramos.get(d.r.desde.get(n)); if (!t) return null; n = t.a === n ? t.b : t.a; l.push(n); } return { l: l.reverse(), b: d.b }; }
const casasDe = (P) => Object.entries(P.casas).filter(([, c]) => viva(c) && E[c.k].cabe);
/** Cómo está cada barrio: minutos de media y parte de las casas a las que se llega a tiempo. */
export function cobertura(P, k) { const B = bases(P, k), R = red(P), r = {}; let n = 0, si = 0; for (const [id] of casasDe(P)) { const p = R.parcelas.get(+id); if (!p) continue; const m = Math.min(FUERA, tarda(P, k, id, B)?.min ?? FUERA), q = (r[p.b] ??= { n: 0, min: 0, si: 0, id }); q.n++; q.min += m; n++; if (m <= CLASES[k].bien) { q.si++; si++; } } for (const q of Object.values(r)) { q.min /= q.n; q.si /= q.n; } return { total: n ? si / n : 1, barrios: r, bases: B.length }; }
export const nuevas = () => ({ n: 0, l: [], f: -9999, c: Object.fromEntries(Object.keys(CLASES).map((k) => [k, { media: null, bien: null, casos: 0 }])) });
export const abiertoU = (P) => !!P.ur;
const ritmo = { fuego: (pob) => Math.min(0.45, 0.05 + pob / 45000), salud: (pob) => Math.min(1.8, 0.25 + pob / 8000), robo: (pob, P) => (P.orden?.g ? Math.min(1.2, 0.1 + P.orden.robo / 60) : 0) };
const pesa = { fuego: (c) => (c.k === 'barracon' || c.k === 'taller' ? 3 : 1), salud: (c) => (E[c.k].cabe ? 1 : 0), robo: (c) => (['mercado', 'banco', 'naviera', 'villa'].includes(c.k) ? 5 : 1) };
/** Un mes de avisos. */
export function mesUrgencias(P, s) {
  if (!P.ur) { if (s.pob < 250 || !P.abre.includes('bombas')) return; P.ur = nuevas(); P.ur.f = P.dia + 90; }
  const U = P.ur, R = red(P); U.l = U.l.filter((u) => P.dia - u.t < 120);
  for (const k in CLASES) {
    const n = Math.floor(ritmo[k](s.pob, P) + sorteo(P, k)); if (!n) continue; const L = Object.entries(P.casas).filter(([id, c]) => viva(c) && R.parcelas.has(+id) && c.k !== 'bombas' && c.k !== 'fuente' && pesa[k](c)); if (!L.length) continue; const W = L.reduce((t, [, c]) => t + pesa[k](c), 0), B = bases(P, k);
    for (let i = 0; i < n; i++) { let z = sorteo(P, `${k}-${i}`) * W; const [id, c] = L.find(([, q]) => (z -= pesa[k](q)) <= 0) ?? L.at(-1); atender(P, k, +id, c, B, s); }
  }
}
function atender(P, k, id, c, B, s) {
  const U = P.ur, C = U.c[k], d = tarda(P, k, id, B), min = Math.min(FUERA, d?.min ?? FUERA), m = Math.round(min), bien = min <= CLASES[k].bien, w = C.casos ? 0.12 : 1, sol = P.L.solares.get(id), calle = P.L.calles.find((q) => q.id === sol.calle)?.nombre ?? BARRIOS[sol.b].nombre, t = (d ? 30 : 0);
  C.casos++; C.media = (C.media ?? min) + (min - (C.media ?? min)) * w; C.bien = (C.bien ?? +bien) + (+bien - (C.bien ?? +bien)) * w; U.l.push({ id: ++U.n, k, p: id, t: P.dia, min: m, de: d?.b.id ?? 0 }); void t;
  if (k !== 'fuego' || P.dia < U.f) return; U.f = P.dia + 420; const casa = E[c.k].nombre.toLowerCase(), lugar = `${calle}, ${BARRIOS[sol.b].nombre}`, coste = redondo((d ? (bien ? 0 : 260) : 620) * caro(P) * Math.max(1, E[c.k].p / 2500) ** 0.5), ir = `solar:${id}`;
  P.din -= coste; if (!d) { P.animo = Math.max(0, P.animo - 3); aviso(P, `Arde un tejado en ${calle} y lo apagan los vecinos con cubos. Nadie herido. Rehacerlo cuesta ${coste} pesetas. Falta una casa de bombas.`, 'mal', ir); }
  else if (!bien) { P.animo = Math.max(0, P.animo - 1.5); aviso(P, `Fuego en ${calle}. La bomba ha tardado ${m} minutos. Nadie herido. Rehacer el tejado cuesta ${coste} pesetas. Está lejos.`, 'mal', ir); }
  else { P.animo = Math.min(100, P.animo + 1); aviso(P, `Fuego en ${calle}, apagado en seco: la bomba ha llegado en ${m} minutos.`, 'bien', ir); }
  hecho(P, d ? `Fuego en ${lugar}. La bomba llega en ${m} minutos` : `Fuego en ${lugar}. Lo apagan los vecinos`, 1, [sol.x, sol.y], 'inventado', d ? (bien ? 'Se ha salvado todo menos la sopa.' : 'Salieron enseguida. Lo demás lo puso el camino.') : 'Cadena de cubos desde la ría. Los cubos siguen sin aparecer.'); void casa; void s;
}
/** Lo que opinan los vecinos de cómo llegan: de −4 a +4. */
export function animoUrgencias(P) { let v = 0; for (const [k, w] of [['salud', 5], ['fuego', 4]]) { const C = P.ur?.c[k]; if (C?.casos > 2) v += (C.bien - 0.55) * w; } return lim(v, -4, 4); }
