// Quién empuja y quién vota. Cada mitad tiene sus grupos: unos tienen voto y otros solo calle. Una ley se propone, se negocia unos meses y se vota.
// Los partidos y organizaciones existieron. El peso de cada uno es del juego, inspirado en quién ganaba entonces; lo que opinan de las normas, también.
import { NORMAS, noNorma, normasDe, ponNorma, puesta } from './normas.js';
import { cuando as c, fecha } from './tiempo.js';

const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const por = (P, l) => { const { a } = fecha(P.mes); return l.find(([hasta]) => a < hasta)[1]; }, pc = (v) => Math.round(v * 100), F = 9999;
/** voto: peso en la votación (0: no vota, empuja desde fuera). mira: de qué depende su humor, [motivo, puntos]. da: qué mueve cuando está contento o enfadado. */
export const GRUPOS = {
  spd: { n: 'Socialdemócratas', s: 'SPD', c: '#c8453b', l: [0, 2], voto: (P) => (P.unida ? 31 : por(P, [[1950, 62], [1955, 46], [1963, 55], [1971, 60], [1975, 50], [1981, 43], [F, 35]])), que: 'Casas, trabajo y una reunión para hablar de las dos cosas.', da: { ani: 2 }, mira: (P, l) => [[`Sin trabajo: ${pc(l.paro ?? 0)} %`, (0.1 - (l.paro ?? 0)) * 90], ['Casas de verdad', ((l.s.tec ?? 0) - 0.7) * 22]] },
  cdu: { n: 'Democristianos', s: 'CDU', c: '#4d545c', l: [0, 2], voto: (P) => (P.unida ? 40 : por(P, [[1950, 20], [1955, 27], [1963, 36], [1971, 31], [1975, 38], [1981, 44], [F, 47]])), que: 'Orden, tiendas y la foto con los americanos.', da: { conf: 4 }, mira: (P, l) => [['Confianza de los inversores', (l.conf - 50) * 0.3], [P.unida ? 'Trato con quien paga' : 'Trato con Washington', (l.pat - 50) * 0.2]] },
  fdp: { n: 'Liberales', s: 'FDP', c: '#d9b02c', l: [0], voto: (P) => por(P, [[1950, 17], [1955, 20], [1963, 6], [1981, 8], [F, 6]]), que: 'Menos impuestos. Lo demás es negociable, y los impuestos también.', da: { inv: 0.08 }, mira: (P, l) => [[`Impuestos al ${Math.round(l.tasa)} %`, (20 - l.tasa) * 1.5], ['Se pierde por el camino', (10 - (l.pufo ?? 0)) * 0.5]] },
  al: { n: 'Lista Alternativa', s: 'AL', c: '#5d9a48', l: [0], a: c(1981, 5), voto: () => 9, que: 'Bicicletas, asambleas y jerséis con pancarta.', da: { lib: 4 }, mira: (P, l) => [['Libertad', (l.lib - 62) * 0.5], ['Escuela, médico y parque', ((l.s.ser ?? 0) - 0.6) * 20]], real: 'Entró en la Cámara de Berlín Oeste en mayo de 1981, con el 7,2 % de los votos.' },
  sind: { n: 'Sindicatos', s: 'DGB', c: '#b06a3a', l: [0], voto: () => 0, que: 'No votan. Paran las obras, que se oye más.', da: { brig: 0.08 }, mira: (P, l) => [['Jornada de las cuadrillas', [8, 0, -14][l.turno]], [`Sin trabajo: ${pc(l.paro ?? 0)} %`, (0.1 - (l.paro ?? 0)) * 70]] },
  calle: { n: 'Estudiantes y barrios', s: 'Calle', c: '#7c6bb0', l: [0], a: c(1949), voto: () => 0, que: 'No votan. Ocupan: primero la calle, después la portada.', da: { lib: 4 }, mira: (P, l) => [['Libertad', (l.lib - 62) * 0.5], ['Nivel de vida', (l.nivel - 45) * 0.15]] },
  partido: { n: 'El Partido', s: 'SED', c: '#b8322c', l: [1], voto: () => 40, que: 'Dirige. Cuando algo sale mal, dirigía otro.', da: { pat: 0.1 }, mira: (P, l) => [['Trato con Moscú', (l.pat - 50) * 0.4], ['Plan cumplido', lim(((l.cumple ?? 1) - 1) * 20, -14, 8)]] },
  plan: { n: 'Comisión del Plan', s: 'Plan', c: '#7b8791', l: [1], voto: () => 20, que: 'Cuenta todo lo que se hace. También lo que no se hace, en otra columna.', da: { brig: 0.05 }, mira: (P, l) => [['Jornada de las cuadrillas', [-10, 0, 9][l.turno]], ['Plan cumplido', lim(((l.cumple ?? 1) - 1) * 24, -14, 10)]] },
  fdgb: { n: 'Sindicato único', s: 'FDGB', c: '#b06a3a', l: [1], voto: () => 15, que: 'Defiende a los trabajadores de sí mismos. Gestiona las vacaciones.', da: { ani: 2 }, mira: (P, l) => [['Comida', ((l.s.com ?? 1) - 0.9) * 60], ['Jornada de las cuadrillas', [7, 0, -11][l.turno]]] },
  seg: { n: 'Seguridad del Estado', s: 'MfS', c: '#556b4f', l: [1], a: c(1950, 2, 8), voto: () => 15, que: 'Ya sabe qué va a votar usted.', da: { miedo: 4 }, mira: (P, l) => [['Oficinas y oídos', (l.vig - 2) * 3], ['Gente que habla de más', (50 - l.lib) * 0.3]] },
  joven: { n: 'Juventud organizada', s: 'FDJ', c: '#3f78ad', l: [1], a: c(1946, 3), voto: () => 10, que: 'Camisa azul, antorcha y una lista de canciones aprobadas.', da: { ani: 1.5 }, mira: (P, l) => [['Algo que comprar', lim((l.bie ?? 0) - 0.5, -0.5, 1) * 14], ['Libertad', (l.lib - 42) * 0.3]] },
  iglesia: { n: 'Las iglesias', s: 'Iglesias', c: '#8b7a55', l: [1], voto: () => 0, que: 'No votan. Tienen local, calefacción y visitas.', da: { lib: 4 }, mira: (P, l) => [['Miedo', (24 - l.miedo) * 0.5], ['Libertad', (l.lib - 42) * 0.3]] },
  verdes: { n: 'Verdes y Alianza 90', s: 'Verdes', c: '#5d9a48', l: [2], voto: () => 11, que: 'Los de las bicicletas y los de las velas, en el mismo grupo y en mesas distintas.', da: { lib: 4 }, mira: (P, l) => [['Alquileres', (32 - l.alq) * 0.4], ['Libertad', (l.lib - 68) * 0.5]] },
  pds: { n: 'Partido del Socialismo Democrático', s: 'PDS', c: '#9a2f55', l: [2], voto: () => 18, que: 'El de antes, con otras siglas y sentado al fondo.', da: { ani: 2 }, mira: (P, l) => [['Cómo se vive en el Este', (l.mitad[1].nivel - l.mitad[0].nivel) * 0.6 + 3], [`Sin trabajo en el Este: ${pc(l.mitad[1].paro)} %`, (0.14 - l.mitad[1].paro) * 70]] },
  duenos: { n: 'Propietarios', s: 'Dueños', c: '#a98c3a', l: [2], voto: () => 0, que: 'No votan. Traen los planos, las llaves y un abogado.', da: { conf: 4 }, mira: (P, l) => [['Confianza de los inversores', (l.conf - 50) * 0.3], ['Casas con dos dueños', -Math.min(10, (l.reclama ?? 0) * 0.04)]] },
  noche: { n: 'La noche', s: 'Noche', c: '#6a4fa3', l: [2], voto: () => 0, que: 'No votan: a esa hora se acuestan.', da: { ani: 1.5 }, mira: (P, l) => [['Libertad', (l.lib - 66) * 0.5], ['Sitio barato', (34 - l.alq) * 0.3]] },
};
export const camara = (l) => (l.k === 1 ? 'La mesa del Partido' : l.k === 2 ? 'El parlamento de la ciudad' : 'La Cámara de Diputados');
const G = (l) => (l.gr ??= { t: {}, ley: null, pide: null, sig: 0, m: -1, hist: [] });
/** Los grupos abren cuando ya hay ciudad que discutir. */
export const ABRE = c(1948);
export const gruposDe = (P, l) => Object.keys(GRUPOS).filter((k) => GRUPOS[k].l.includes(l.k) && P.mes >= (GRUPOS[k].a ?? 0));
export const trato = (l, k) => l.gr?.t[k] ?? 50;
const DE = Object.fromEntries(NORMAS.map((n) => [n.id, n])), gusto = (id, k, v) => DE[id].g?.[k]?.[v] ?? 0;
export const normaDe = (id) => DE[id];
/** De dónde sale su humor. Empieza en 50. */
export const motivosGrupo = (P, l, k) => [...GRUPOS[k].mira(P, l).map(([t, v]) => [t, lim(v, -18, 18)]), ...normasDe(P, l).filter((n) => gusto(n.id, k, puesta(l, n.id))).map((n) => [`${n.n}: ${n.op[puesta(l, n.id)][0].toLowerCase()}`, gusto(n.id, k, puesta(l, n.id)) * 6])];
export const metaGrupo = (P, l, k) => lim(motivosGrupo(P, l, k).reduce((s, [, v]) => s + v, 50), 4, 96);
/** Lo que los grupos suman a una cosa de la ciudad. */
export const deGrupos = (l, q) => { let s = 0; for (const k in l.gr?.t ?? {}) if (GRUPOS[k].da[q]) s += ((l.gr.t[k] - 50) / 50) * GRUPOS[k].da[q]; return s; };

/** Cómo está una ley, propuesta o solo pensada: porcentaje de síes y lo que dice cada grupo. */
export function recuento(P, l, id, v, x = {}) {
  const r = []; let si = 0, todos = 0, fuera = 0;
  for (const k of gruposDe(P, l)) {
    const w = GRUPOS[k].voto(P, l), g = gusto(id, k, v) - gusto(id, k, puesta(l, id)), h = (trato(l, k) - 50) / 30, s = g * 0.9 + h + (x[k] ?? 0) + (l.ani - 50) / 70, yes = lim(0.5 + s * 0.3);
    if (w) { si += yes * w; todos += w; } else fuera += lim(g * 0.9 + (x[k] ?? 0), -2, 2) * 1.6; r.push({ k, w, g, h, x: x[k] ?? 0, yes });
  }
  const q = lim((si / todos) * 100 + fuera, 0, 100); for (const o of r) o.w = (o.w / todos) * 100; return { si: q, fuera, r: r.sort((a, b) => b.w - a.w) };
}
export const tramita = (P, l) => l.gr?.ley ?? null;
export const PLAZO = [3, 4, 3];
export function noPropone(P, l, id, v) { const g = l.gr?.ley; if (g) return 'Ya hay otra ley en trámite.'; if (!normasDe(P, l).some((n) => n.id === id)) return 'Todavía no toca.'; return puesta(l, id) === v ? 'Es la que hay.' : (l.gr?.no?.[id] ?? 0) > P.mes ? `La acaban de tumbar. Se podrá volver a proponer dentro de ${Math.ceil(l.gr.no[id] - P.mes)} meses.` : noNorma(P, l, id); }
export function proponer(P, l, id, v) { const no = noPropone(P, l, id, v); if (no) return no; const q = G(l); q.ley = { id, v, m: P.mes, hasta: P.mes + PLAZO[l.k], x: {} }; return ''; }
export function retirar(P, l) { const q = G(l); if (!q.ley) return 'No hay ninguna ley en trámite.'; for (const k in q.ley.x) q.t[k] = lim(trato(l, k) - 4, 0, 100); q.ley = null; return ''; }
/** Hablar con un grupo cuesta un hilo y solo se hace una vez por ley. */
export function hablar(P, l, k) { const y = G(l).ley; if (!y) return 'No hay ninguna ley en trámite.'; if (y.x[k]) return 'Ya ha tomado café con ellos.'; if (l.hilos < 1) return 'Faltan hilos de los que tirar.'; l.hilos -= 1; y.x[k] = 1.1; return ''; }
/** Lo que más querría cambiar un grupo ahora mismo. */
export function quiere(P, l, k) { let m = null; for (const n of normasDe(P, l)) for (const v of [0, 1, 2]) { const d = gusto(n.id, k, v) - gusto(n.id, k, puesta(l, n.id)); if (d > 0 && (!m || d > m.d)) m = { id: n.id, v, d }; } return m; }
/** Prometer a un grupo lo que pide, a cambio de sus votos de hoy. */
export function prometer(P, l, k) { const q = G(l), y = q.ley; if (!y) return 'No hay ninguna ley en trámite.'; if (q.pide?.jura) return 'Ya hay una promesa a medias. Dos no se las cree nadie.'; const m = quiere(P, l, k); if (!m || m.id === y.id) return 'No piden nada que se les pueda prometer.'; q.pide = { g: k, id: m.id, v: m.v, hasta: P.mes + 24, desde: P.mes, jura: 1 }; y.x[k] = (y.x[k] ?? 0) + 1.8; return ''; }

const azar = (P, n) => { const x = Math.sin(P.semilla * 12.9898 + Math.floor(P.mes) * 78.233 + n * 37.719) * 43758.5453; return x - Math.floor(x); };
const TITULO = (n, v) => `${n.n}: ${n.op[v][0].toLowerCase()}`;
/** Un mes de política. avisa(clase, texto) y cuenta(titulo, texto) hablan con quien juega y con el periódico. vale(e): cuánto le conviene a la máquina. */
export function vivirGrupos(P, l, dt, { avisa, cuenta, vale }) {
  if (P.mes < ABRE) return; const q = G(l), mio = (l.k === P.lado || l.k === 2) && !P.bots, K = gruposDe(P, l);
  for (const k of K) q.t[k] = q.t[k] === undefined ? metaGrupo(P, l, k) * 0.5 + 25 : lim(q.t[k] + (metaGrupo(P, l, k) - q.t[k]) * 0.05 * dt, 0, 100); for (const k in q.t) if (!K.includes(k)) delete q.t[k];
  if (q.ley && P.mes >= q.ley.hasta) votar(P, l, q, mio, avisa, cuenta);
  if (Math.floor(P.mes) === q.m) return; q.m = Math.floor(P.mes);
  const d = q.pide; if (d && P.mes >= d.hasta) { q.t[d.g] = lim(trato(l, d.g) - (d.jura ? 20 : 7), 0, 100); q.pide = null; q.sig = P.mes + 8; if (mio) avisa('mal', d.jura ? `${GRUPOS[d.g].n}: se les prometió «${TITULO(DE[d.id], d.v)}» y ha vencido el plazo. Tienen buena memoria y mal genio.` : `${GRUPOS[d.g].n}: se han cansado de esperar «${TITULO(DE[d.id], d.v)}».`); }
  if (!q.pide && P.mes >= Math.max(q.sig, ABRE + 8)) { const o = K.map((k) => ({ k, m: quiere(P, l, k) })).filter((z) => z.m && z.m.d > 1 && !noPide(P, l, z.m.id)).sort((a, b) => trato(l, a.k) + azar(P, a.k.length) * 40 - trato(l, b.k) - azar(P, b.k.length) * 40)[0]; q.sig = P.mes + 14 + Math.floor(azar(P, 3) * 9); if (o) { q.pide = { g: o.k, id: o.m.id, v: o.m.v, desde: P.mes, hasta: P.mes + 20 }; if (mio) avisa('grupo', `${GRUPOS[o.k].n}: piden una ley, «${TITULO(DE[o.m.id], o.m.v)}». Si no sale en veinte meses, se enfadarán.`); } }
  if (!mio && !q.ley && (Math.floor(P.mes) + l.k * 7) % 14 === 0) { let m = null; for (const n of normasDe(P, l)) for (const v of [0, 1, 2]) { if (noPropone(P, l, n.id, v)) continue; const si = recuento(P, l, n.id, v).si; if (si < 52) continue; const s = vale(n.op[v][2]) - vale(n.op[puesta(l, n.id)][2]) + (q.pide?.id === n.id && q.pide.v === v ? 3 : 0) + azar(P, n.id.length + v) * 3; if (s > 1.2 && (!m || s > m.s)) m = { s, id: n.id, v }; } if (m) proponer(P, l, m.id, m.v); }
}
const noPide = (P, l, id) => !!noNorma(P, l, id) || l.gr.ley?.id === id || (l.gr.no?.[id] ?? 0) > P.mes;
function votar(P, l, q, mio, avisa, cuenta) {
  const { id, v, x } = q.ley, n = DE[id], R = recuento(P, l, id, v, x), si = Math.round(R.si), pasa = R.si >= 50, antes = puesta(l, id), T = TITULO(n, v); q.ley = null;
  if (pasa) { for (const o of R.r) q.t[o.k] = lim(trato(l, o.k) + o.g * 5, 0, 100); ponNorma(P, l, id, v); if (q.pide?.id === id) { const d = q.pide; if (d.v === v) { q.t[d.g] = lim(trato(l, d.g) + (d.jura ? 6 : 10), 0, 100); q.pide = null; } } }
  else { (q.no ??= {})[id] = P.mes + 9; l.pat = lim(l.pat - 1, 0, 100); }
  q.hist.unshift({ id, v, antes, m: P.mes, si, pasa }); q.hist.length = Math.min(q.hist.length, 12);
  const t = l.k === 1 ? (pasa ? `Aprobado por unanimidad. A puerta cerrada lo quería el ${si} %; el resto también ha levantado el brazo, por no ser el resto.` : 'Se aplaza por unanimidad. La mesa ha estudiado la propuesta tan a fondo que ya no la encuentra.') : pasa ? `Sale adelante por ${si} a ${100 - si}. Los del ${100 - si} han pedido que conste que estaban.` : `Se queda en ${si} a ${100 - si}. El ponente ha recogido los papeles despacio, por si alguien cambiaba de idea.`;
  cuenta(pasa ? T : `No sale: ${n.n.toLowerCase()}`, t); if (mio) avisa(pasa ? 'bien' : 'mal', `${pasa ? T : `«${T}» no sale`}. ${t}`);
}
