// Urgencias: incendios, enfermos y robos. Cada aviso sale en un sitio, lo atiende el servicio que antes llega por calle y el tiempo que tarda decide cómo acaba.
import { SERVICIOS } from './economia.js';
import { ZONA } from './red.js';
import { suerte } from './reparto.js';
import { noticia } from './prensa.js';
import { carga, tiempo } from './trafico.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
/** quien: servicios que salen. bien: minutos para llegar a tiempo. abre: lo que tiene que estar abierto para que empiece a pasar. */
export const CLASES = {
  fuego: { nombre: 'Bomberos', aviso: 'incendios', quien: ['bomberos'], bien: 8, icono: 'incendio' },
  salud: { nombre: 'Ambulancias', aviso: 'enfermos', quien: ['socorro', 'ambulatorio', 'hospital', 'universitario'], bien: 6, icono: 'ambulancia' },
  robo: { nombre: 'Policía', aviso: 'robos', quien: ['comisaria'], bien: 7, icono: 'patrulla' },
};
const CALMA = 24; // meses sin urgencias al empezar: primero se aprende lo demás
const FUERA = 30; // minutos que se cuentan cuando no llega nadie
export const nuevasUrgencias = () => ({ n: 0, l: [], c: Object.fromEntries(Object.keys(CLASES).map((k) => [k, { media: null, bien: null, casos: 0 }])) });

const viva = (p) => p.n && !p.dano && !p.obra;
/** Por dónde va una sirena: los coches se apartan, así que el atasco le cuesta la mitad. */
export const conSirena = (t) => (t.tipo ? Math.min(tiempo(t), t.largo / 7 + 4 + 12 * limitar(carga(t) - 0.6, 0, 1.6)) : Infinity);

/** Minutos desde cada base hasta cada cruce. Se rehace cuando cambian las calles, las bases o el tráfico de la semana. */
export function llegadas(P, clase) {
  const bases = [...P.red.parcelas.values()].filter((p) => viva(p) && CLASES[clase].quien.includes(p.sv) && P.red.tramos.has(p.t)), clave = `${P.semana},${P.red.cambio},${P.red.siguiente},${bases.map((b) => b.id).join()}`;
  const ya = (P.cacheUrge ??= {})[clase]; if (ya?.clave === clave) return ya;
  const mejor = new Map();
  for (const b of bases) { const t = P.red.tramos.get(b.t), r = P.red.rutas(t.a, conSirena); for (const [n, s] of r.dist) if (!mejor.has(n) || s < mejor.get(n).s) mejor.set(n, { s, b, r }); }
  return (P.cacheUrge[clase] = { clave, bases, mejor });
}
/** Lo que se tarda en llegar a un sitio, en minutos de juego: salir cuesta uno y la ciudad del juego es más pequeña que la de verdad. */
export const minutos = (s) => 1 + s / 22;
export function tarda(P, clase, p) { const t = P.red.tramos.get(p.t), L = llegadas(P, clase), a = t && L.mejor.get(t.a), b = t && L.mejor.get(t.b), m = a && b ? (a.s <= b.s ? a : b) : a ?? b; return m ? { min: minutos(m.s), b: m.b, r: m.r, n: m === a ? t.a : t.b } : null; }
export const minutosCruce = (P, clase, n) => { const m = llegadas(P, clase).mejor.get(n); return m ? minutos(m.s) : FUERA; };
/** Cruces por los que pasa, de la base al sitio. */
export function camino(P, clase, p) {
  const d = tarda(P, clase, p); if (!d) return null; const l = [d.n], o = P.red.tramos.get(d.b.t).a;
  for (let n = d.n; n !== o;) { const t = d.r.desde.get(n); if (!t) return null; n = t.a === n ? t.b : t.a; l.push(n); } return { l: l.reverse(), b: d.b };
}
/** Parte de las casas a las que se llega a tiempo. */
export function cubierto(P, clase) {
  let si = 0, todos = 0; for (const p of P.red.parcelas.values()) { if (p.z !== ZONA.VIVIENDA || !p.n) continue; const g = Math.max(1, p.o); todos += g; const d = tarda(P, clase, p); if (d && d.min <= CLASES[clase].bien) si += g; }
  return todos ? si / todos : 1;
}

export const activa = (P, k) => P.luna() > CALMA && CLASES[k].quien.some((s) => P.abierto(s));
/** Cuántos avisos tocan en una semana. */
const ritmo = { fuego: (P) => Math.min(0.5, P.pob / 42000 + [...P.red.parcelas.values()].filter((p) => p.z === ZONA.TALLER && p.n).length / 900), salud: (P) => Math.min(3, P.pob / 5200), robo: (P) => Math.min(2, (P.pob / 9000) * (0.2 + P.orden.crimen / 22)) };
const donde = { fuego: (p) => (p.z === ZONA.TALLER ? 5 : p.z === ZONA.COMERCIO ? 2 : p.z === ZONA.VIVIENDA ? 1 : 0), salud: (p) => (p.z === ZONA.VIVIENDA ? p.o : p.z === ZONA.TALLER ? 12 : 0), robo: (p) => (p.z === ZONA.COMERCIO ? 6 : p.z === ZONA.OFICINA ? 4 : p.z === ZONA.VIVIENDA ? (p.e === 3 ? 4 : 1) : 0) };

/** Una semana de avisos. */
export function avisarUrgencias(P) {
  const U = P.urgencias; U.l = U.l.filter((u) => P.semana - u.t < 3);
  for (const k in CLASES) {
    if (!activa(P, k)) continue; const q = ritmo[k](P), n = Math.floor(q + suerte(P, `urge-${k}-${P.semana}`)); if (!n) continue;
    const l = [], pesos = []; let s = 0; for (const p of P.red.parcelas.values()) { const w = viva(p) ? donde[k](p) : 0; if (w > 0) { l.push(p); pesos.push((s += w)); } } if (!l.length) continue;
    for (let i = 0; i < n; i++) { const z = suerte(P, `sitio-${k}-${P.semana}-${i}`) * s, p = l[pesos.findIndex((w) => w >= z)] ?? l.at(-1); atender(P, k, p); }
  }
}

function atender(P, k, p) {
  const U = P.urgencias, C = U.c[k], d = tarda(P, k, p), min = d ? d.min : FUERA, bien = min <= CLASES[k].bien, c = C.casos ? 0.12 : 1;
  C.casos++; C.media = (C.media ?? min) + (min - (C.media ?? min)) * c; C.bien = (C.bien ?? (bien ? 1 : 0)) + ((bien ? 1 : 0) - (C.bien ?? (bien ? 1 : 0))) * c;
  U.l.push({ id: ++U.n, k, p: p.id, t: P.semana, min: Math.round(min), de: d?.b.id ?? 0 });
  if (k === 'fuego') arder(P, p, min, !!d); else if (k === 'robo' && !bien) P.orden.crimen = limitar(P.orden.crimen + 0.12, 0, 100);
}

/** Cuanto más tardan, más se quema. Si no llega nadie, lo apagan los vecinos a cubos y pasa al de al lado. */
function arder(P, p, min, vienen) {
  const quema = (q, n) => { q.dano = n; q.fuego = 2; P.cambiadas.add(q.id); };
  if (min > CLASES.fuego.bien) quema(p, Math.round(limitar((min - 6) / 2, 2, 9)));
  if (min > 14 && p.n) { const q = [...P.red.parcelas.values()].filter((o) => o !== p && viva(o) && o.z !== ZONA.SERVICIO && o.z !== ZONA.HUERTA && Math.hypot(o.x - p.x, o.y - p.y) < 26)[0]; if (q) quema(q, 4); }
  const calle = P.red.tramos.get(p.t)?.nombre || 'una calle sin nombre', taller = p.z === ZONA.TALLER, que = taller ? 'un taller' : p.z === ZONA.COMERCIO ? 'una tienda' : 'una cocina', m = Math.round(min);
  if (!vienen) noticia(P, `Arde ${que} en ${calle} y ${taller ? 'lo' : 'la'} apagan los vecinos`, 'Cadena de cubos desde la fuente. Sobraba gente, faltaba agua y nadie encontró quién mandaba.', 'ciudad', 3, 'fuego-cubos', 18);
  else if (min > CLASES.fuego.bien) noticia(P, `Arde ${que} en ${calle}: ${m} minutos en llegar`, 'El camión salió enseguida. Lo demás lo puso la calle.', 'ciudad', 3, 'fuego-tarde', 14);
  else noticia(P, `Susto en ${calle}: ${que}, y los bomberos en ${m} minutos`, 'Se ha salvado todo menos el sofrito.', 'ciudad', 2, 'fuego-bien', 20);
}

/** Lo que opinan los vecinos de cómo llegan la ambulancia y los bomberos. */
export function animoUrgencias(P) {
  const C = P.urgencias.c; let v = 0; for (const [k, w] of [['salud', 6], ['fuego', 3]]) if (activa(P, k) && C[k].casos > 3) v += (C[k].bien - 0.6) * w; return v;
}
/** Dónde iría mejor la próxima base: el sitio con más gente a la que hoy no se llega a tiempo. */
export function peorSitio(P, clase) {
  const l = [...P.red.parcelas.values()].filter((p) => p.z === ZONA.VIVIENDA && p.n && (tarda(P, clase, p)?.min ?? FUERA) > CLASES[clase].bien); let mejor = null, m = 0;
  for (let i = 0; i < l.length; i += Math.max(1, Math.floor(l.length / 40))) { const c = l[i]; let s = 0; for (const p of l) if (Math.hypot(p.x - c.x, p.y - c.y) < 350) s += p.o; if (s > m) { m = s; mejor = c; } }
  return mejor && { x: mejor.x, y: mejor.y, gente: Math.round(m), calle: P.red.tramos.get(mejor.t)?.nombre || 'una calle sin nombre' };
}
export const basesDe = (clase, P) => CLASES[clase].quien.filter((s) => SERVICIOS[s] && P.abierto(s));
