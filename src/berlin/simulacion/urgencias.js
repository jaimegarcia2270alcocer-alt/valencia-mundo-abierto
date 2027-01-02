// Ambulancias, bomberos y policía de tu mitad: cada aviso sale en un solar, lo atiende quien antes llega por calle y de lo que tarda depende cómo acaba. La raya no se cruza ni con sirena.
/** Azar propio: sale de la partida y del mes, así no mueve el azar de la historia y se repite igual al cargar. */
function sorteo(P, t) { let h = 2166136261 ^ Math.round(P.semilla * 977); for (const c of `${t}|${P.mes.toFixed(2)}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; }

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** quien: edificios de los que salen. bien: minutos para llegar a tiempo. */
export const CLASES = {
  fuego: { nombre: 'Bomberos', aviso: 'incendios', quien: ['bomberos'], bien: 5 },
  salud: { nombre: 'Ambulancias', aviso: 'enfermos', quien: ['hospital'], bien: 5 },
  robo: { nombre: 'Policía', aviso: 'robos', quien: ['guardia'], bien: 5 },
};
const FUERA = 30, VEL = [7, 11, 15, 18, 20]; // metros por segundo con la sirena puesta, según el ancho de la calle
const CASAS = new Set(['altbau', 'casita', 'social', 'privada', 'pisos', 'palacio', 'panel', 'loft', 'barracon']), FAB = new Set(['tejar', 'obrador', 'industria', 'veb', 'taller', 'vacia']), TIENDAS = new Set(['comercio', 'tienda', 'mercado', 'oficinas', 'cine', 'club']);
export const nuevas = () => ({ n: 0, l: [], c: Object.fromEntries(Object.keys(CLASES).map((k) => [k, { media: null, bien: null, casos: 0 }])) });
const de = (P) => (P.ur ??= nuevas()), viva = (p) => p.k && !p.obra && !p.rf && p.d < 1, mia = (P, p) => !!P.unida || p.l === P.lado;
const sirena = (t) => (t.tipo === undefined ? Infinity : t.largo / (VEL[t.tipo] ?? 12) + 3);

/** Minutos desde cada base hasta cada cruce. Se rehace cuando cambian las calles o las bases. */
function llegadas(P, k) {
  const bases = [...P.red.parcelas.values()].filter((p) => CLASES[k].quien.includes(p.k) && viva(p) && mia(P, p) && P.red.tramos.has(p.t)), clave = `${P.red.cambio},${P.red.siguiente},${!!P.unida},${bases.map((b) => b.id)}`, ya = (P.cacheUr ??= {})[k]; if (ya?.clave === clave) return ya;
  const suyo = new Map(); if (!P.unida) for (const p of P.red.parcelas.values()) if (p.l !== P.lado) suyo.set(p.t, 1); else if (!suyo.has(p.t)) suyo.set(p.t, 0);
  const coste = (t) => (suyo.get(t.id) ? Infinity : sirena(t)), mejor = new Map();
  for (const b of bases) { const r = P.red.rutas(P.red.tramos.get(b.t).a, coste, 900); for (const [n, s] of r.dist) if (!(mejor.get(n)?.s <= s)) mejor.set(n, { s, b, r }); }
  return (P.cacheUr[k] = { clave, bases, mejor });
}
export const minutos = (s) => 1.5 + s / 15;
export function tarda(P, k, p) { const t = P.red.tramos.get(p.t), m = llegadas(P, k).mejor, a = t && m.get(t.a), b = t && m.get(t.b), q = a && b ? (a.s <= b.s ? a : b) : a ?? b; return q ? { min: minutos(q.s), b: q.b, r: q.r, n: q === a ? t.a : t.b } : null; }
/** Cruces por los que pasa, de la base al sitio. */
export function camino(P, k, p) { const d = tarda(P, k, p); if (!d) return null; const l = [d.n], o = P.red.tramos.get(d.b.t).a; for (let n = d.n; n !== o;) { const t = d.r.desde.get(n); if (!t) return null; n = t.a === n ? t.b : t.a; l.push(n); } return { l: l.reverse(), b: d.b }; }
const vividas = (P) => [...P.red.parcelas.values()].filter((p) => CASAS.has(p.k) && viva(p) && mia(P, p));
/** Parte de las casas a las que se llega a tiempo. */
export function cubierto(P, k) { const L = vividas(P); return L.length ? L.filter((p) => (tarda(P, k, p)?.min ?? FUERA) <= CLASES[k].bien).length / L.length : 1; }
/** Dónde iría mejor la próxima: el sitio con más casas sin cubrir. */
export function peor(P, k) { const L = vividas(P).filter((p) => (tarda(P, k, p)?.min ?? FUERA) > CLASES[k].bien), paso = Math.max(1, Math.floor(L.length / 40)); let m = 0, r = null; for (let i = 0; i < L.length; i += paso) { let s = 0; for (const p of L) if (Math.hypot(p.x - L[i].x, p.y - L[i].y) < 450) s++; if (s > m) { m = s; r = L[i]; } } return r && { x: r.x, y: r.y, b: r.b, casas: m }; }
export const bases = (P, k) => llegadas(P, k).bases.length;
/** Hasta que se construye la primera base no se cuentan los avisos: nadie coge el teléfono. */
export const activa = (P, k) => llegadas(P, k).bases.length > 0 || de(P).c[k].casos > 0;

const ritmo = { fuego: (P, l) => Math.min(0.55, 0.15 + l.pob / 2.5e6), salud: (P, l) => Math.min(1.6, 0.4 + l.pob / 6e5), robo: (P, l) => Math.min(1.1, 0.2 + (l.ord?.v ?? 25) / 70) };
const pesa = { fuego: (p) => (FAB.has(p.k) ? 4 : p.k === 'barracon' || p.k === 'altbau' ? 2 : TIENDAS.has(p.k) ? 2 : CASAS.has(p.k) ? 1 : 0), salud: (p) => (CASAS.has(p.k) ? 2 : FAB.has(p.k) ? 1 : 0), robo: (p) => (TIENDAS.has(p.k) ? 6 : CASAS.has(p.k) ? 1 : 0) };
const QUE = (p) => (FAB.has(p.k) ? 'una fábrica' : TIENDAS.has(p.k) ? 'una tienda' : p.k === 'barracon' ? 'un barracón' : 'una cocina');

export function vivirUrgencias(P, l, dt, { cuenta }) {
  const U = de(P); U.l = U.l.filter((u) => P.mes - u.t < 4);
  for (const k in CLASES) {
    if (!activa(P, k)) continue; const n = Math.floor(ritmo[k](P, l) * dt + sorteo(P, k)); if (!n) continue;
    const L = [], W = []; let s = 0; for (const p of P.red.parcelas.values()) { const w = viva(p) && mia(P, p) ? pesa[k](p) : 0; if (w) { L.push(p); W.push((s += w)); } } if (!L.length) continue;
    for (let i = 0; i < n; i++) { const z = sorteo(P, `${k}-${i}`) * s, p = L[W.findIndex((w) => w >= z)] ?? L.at(-1); atender(P, l, k, p, cuenta); }
  }
}
function atender(P, l, k, p, cuenta) {
  const U = de(P), C = U.c[k], d = tarda(P, k, p), min = d ? Math.min(FUERA, d.min) : FUERA, bien = min <= CLASES[k].bien, c = C.casos ? 0.1 : 1, calle = P.red.tramos.get(p.t)?.nombre || P.mapa.barrios[p.b]?.[0] || 'las afueras', m = Math.round(min);
  C.casos++; C.media = (C.media ?? min) + (min - (C.media ?? min)) * c; C.bien = (C.bien ?? +bien) + (+bien - (C.bien ?? +bien)) * c; U.l.push({ id: ++U.n, k, p: p.id, t: P.mes, min: m, de: d?.b.id ?? 0 });
  if (k === 'robo') { if (l.ord) l.ord.v = lim(l.ord.v + (bien ? -0.5 : 0.4), 0, 100); return; }
  if (k !== 'fuego' || P.mes - (U.f ?? -99) < 14) return; U.f = P.mes;
  if (!d) { l.mat = Math.max(0, l.mat - 3); cuenta(`Arde ${QUE(p)} en ${calle} y lo apagan los vecinos`, 'Cadena de cubos desde la bomba. Ha costado tres montones de ladrillo arreglarlo. Los cubos siguen sin aparecer.'); }
  else if (!bien) { l.mat = Math.max(0, l.mat - 2); cuenta(`Arde ${QUE(p)} en ${calle}: ${m} minutos en llegar`, 'El camión salió enseguida. Lo demás lo pusieron las calles. Ha costado dos montones de ladrillo.'); }
  else cuenta(`Susto en ${calle}: ${QUE(p)}, y los bomberos en ${m} minutos`, 'Se ha salvado todo menos la sopa.');
}
/** Lo que opinan los vecinos de cómo llegan. */
export function animoUrgencias(P) { let v = 0; for (const [k, w] of [['salud', 5], ['fuego', 3]]) { const C = P.ur?.c[k]; if (C?.casos > 3) v += (C.bien - 0.6) * w; } return v; }
