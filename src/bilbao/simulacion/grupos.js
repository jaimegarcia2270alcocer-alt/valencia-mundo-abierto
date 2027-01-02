// Quién empuja y quién vota en la villa. Una ley se propone, se negocia cuatro meses y la vota el pleno.
// Los grupos recogen corrientes que existieron. Su peso, su genio y lo que opinan de cada ley son del juego.
import { aviso, azar, cuantas, hecho, poblacion } from './partida.js';
import { anyo, digno, escala, caro, redondo } from './economia.js';
import { LEYES, leyDe, leyesDe, minimo, puesta } from './acuerdos.js';
const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), pc = (v) => Math.round(v * 100);
const por = (P, l) => { const a = anyo(P); for (let i = 1; i < l.length; i++) if (a <= l[i][0]) { const [x, y] = l[i - 1], [X, Y] = l[i]; return Math.max(0, y + ((Y - y) * (a - x)) / (X - x)); } return l.at(-1)[1]; };
/** voto: su parte del pleno (0: empuja desde fuera). mira: de qué depende su humor. da: qué mueve si está contento o enfadado. */
export const GRUPOS = {
  liberal: { n: 'Liberales', s: 'Liberales', c: '#3f78ad', a: 1876, voto: (P) => por(P, [[1876, 48], [1890, 42], [1905, 30], [1920, 22], [1931, 28], [1936, 24]]), que: 'Comercio, luz de gas y discursos largos.', da: { comercio: 0.02 }, mira: (P) => [['Confianza de quien invierte', (P.inv.clima - 50) * 0.3], ['Recelo de Madrid', (40 - P.sospecha) * 0.2]] },
  tradi: { n: 'Tradicionalistas', s: 'Tradición', c: '#a5453b', a: 1876, voto: (P) => por(P, [[1876, 34], [1890, 28], [1905, 20], [1936, 13]]), que: 'Quieren que todo vuelva a ser como antes. No se ponen de acuerdo en cuándo.', da: { animo: 2 }, mira: (P) => [['Iglesias en la villa', lim(cuantas(P, 'iglesia') * 5, 0, 15) - 4], ['Tabernas', -lim(cuantas(P, 'taberna') * 1.2, 0, 10)], ['Recelo de Madrid', (P.sospecha - 40) * 0.1]] },
  patron: { n: 'Mineros y fabricantes', s: 'Patronos', c: '#6b7680', a: 1876, voto: (P) => por(P, [[1876, 18], [1890, 30], [1905, 24], [1920, 16], [1936, 10]]), que: 'Votan con la mano derecha. Con la izquierda sujetan el reloj.', da: { clima: 4 }, mira: (P) => [[`Jornal: ${P.tasas.jornal.toLocaleString('es-ES')} pesetas`, (digno(P) - P.tasas.jornal) * 12], ['Tasa del mineral', (0.5 - P.tasas.arbitrio) * 30], ['Tensión en el trabajo', (34 - P.tension) * 0.25]], real: 'En los años noventa, Víctor Chávarri reunió a los fabricantes para pedir aranceles en la Liga Vizcaína de Productores.' },
  obrero: { n: 'Obreros y socialistas', s: 'Obreros', c: '#c8453b', a: 1886, voto: (P) => por(P, [[1891, 0], [1891.5, 6], [1905, 16], [1920, 26], [1931, 32], [1936, 30]]), que: 'Hablan de pie. Así se acaba antes y se oye desde fuera.', da: { tension: -6 }, mira: (P) => [[`Jornal frente a la compra: ${pc(P.tasas.jornal / digno(P))} %`, (P.tasas.jornal / digno(P) - 1) * 50], ['Tensión en la calle', (34 - P.tension) * 0.2], ['Salud de la villa', (P.salud - 55) * 0.25]], real: 'La Agrupación Socialista de Bilbao es de 1886. Tuvo su primer concejal en 1891 y en 1920 un alcalde, Rufino Laiseca.' },
  nacion: { n: 'Nacionalistas vascos', s: 'Nacional.', c: '#4f8a4a', a: 1895.6, voto: (P) => por(P, [[1899, 0], [1899.5, 7], [1907, 20], [1918, 26], [1931, 29], [1936, 30]]), que: 'Traen coro, bandera y el acta ya redactada.', da: { influencia: 0.08, animo: 1 }, mira: (P) => [['Peso de la villa en Madrid', lim((P.infl - 40) * 0.2, -8, 12)], ['Dinero que se queda aquí', ((P.inv.quedan ?? 0.1) - 0.25) * 40], ['Recelo de Madrid', -Math.max(0, P.sospecha - 50) * 0.15]], real: 'El partido se fundó en Bilbao el 31 de julio de 1895.' },
  muelle: { n: 'Cargueras y gente de la ría', s: 'La ría', c: '#2f8f94', a: 1878, voto: () => 0, que: 'No votan. Si se sientan, no se mueve una caja.', da: { puerto: 0.03 }, mira: (P) => [['Barcos en la ría', lim(P.barcos.length * 1.5, 0, 10) - 3], ['Salud de la villa', (P.salud - 52) * 0.2]], real: 'Cargueras y sirgueras hicieron durante siglos el trabajo que hoy hace una grúa.' },
  iglesia: { n: 'La parroquia', s: 'Parroquia', c: '#8b7a55', a: 1876, voto: () => 0, que: 'No votan. Lo comentan el domingo delante de todos.', da: { animo: 2 }, mira: (P) => [['Iglesias en la villa', lim(cuantas(P, 'iglesia') * 6, 0, 16) - 5], ['Barracones', -lim(cuantas(P, 'barracon'), 0, 10)]] },
  vecinos: { n: 'Los barrios', s: 'Barrios', c: '#b07a35', a: 1880, voto: () => 0, que: 'No votan. Traen firmas, y a veces una sartén.', da: { animo: 2.5 }, mira: (P) => [['Ánimo', (P.animo - 54) * 0.25], ['Consumos', (1 - P.tasas.consumos) * 9], ['Salud', (P.salud - 52) * 0.2]] },
  banca: { n: 'Banqueros y navieros', s: 'Banca', c: '#a98c3a', a: 1892, voto: () => 0, que: 'No votan. Han invitado a comer a quien vota.', da: { clima: 3, quedan: 0.02 }, mira: (P) => [['Confianza de quien invierte', (P.inv.clima - 50) * 0.35], ['Bancos abiertos', lim(cuantas(P, 'banco') * 4, 0, 14) - 4]] },
};
export const ABRE = 1882;
export const abiertoG = (P) => !!P.gr;
export const gruposDe = (P) => Object.keys(GRUPOS).filter((k) => anyo(P) >= GRUPOS[k].a);
export const trato = (P, k) => P.gr?.t[k] ?? 50;
export const gusto = (id, k, v) => leyDe(id).g[k]?.[v] ?? 0;
/** De dónde sale su humor. Empieza en 50. */
export const motivosG = (P, k) => [...GRUPOS[k].mira(P).map(([t, v]) => [t, lim(v, -18, 18)]), ...leyesDe(P).filter((n) => gusto(n.id, k, puesta(P, n.id))).map((n) => [`${n.n}: ${n.op[puesta(P, n.id)][0].toLowerCase()}`, gusto(n.id, k, puesta(P, n.id)) * 4.5])];
export const metaG = (P, k) => lim(motivosG(P, k).reduce((s, [, v]) => s + v, 50), 4, 96);
/** Lo que los grupos suman a una cosa de la villa. */
export const bonoGrupos = (P, q) => { let s = 0; for (const k in P.gr?.t ?? {}) if (GRUPOS[k].da[q]) s += ((P.gr.t[k] - 50) / 50) * GRUPOS[k].da[q]; return s; };
/** Cómo quedaría una votación: porcentaje de síes y qué dice cada grupo. */
export function recuento(P, id, v, x = {}) {
  const r = []; let si = 0, todos = 0, fuera = 0; const ya = puesta(P, id);
  for (const k of gruposDe(P)) { const w = GRUPOS[k].voto(P), g = gusto(id, k, v) - gusto(id, k, ya), h = (trato(P, k) - 50) / 30, s = g * 0.9 + h + (x[k] ?? 0) + (P.animo - 50) / 70, yes = lim(0.5 + s * 0.3, 0, 1); if (w) { si += yes * w; todos += w; } else fuera += lim(g * 0.9 + (x[k] ?? 0), -2, 2) * 1.4; r.push({ k, w, g, h, x: x[k] ?? 0, yes }); }
  for (const o of r) o.w = (o.w / todos) * 100; return { si: lim((si / todos) * 100 + fuera), fuera, r: r.sort((a, b) => b.w - a.w) };
}
export const PLAZO = 120;
const meses = (d) => Math.max(1, Math.ceil(d / 30));
export function noPropone(P, id, v) {
  const q = P.gr, n = leyDe(id); if (!q || !n) return 'Todavía no hay pleno.'; if (q.ley) return 'Ya hay otra ley en trámite.'; if (!leyesDe(P).includes(n) || !n.op[v]) return 'Todavía no toca.'; if (puesta(P, id) === v) return 'Es la que hay.'; if (v < minimo(P, id)) return 'Una ley de Madrid no deja volver a eso.';
  return (q.no?.[id] ?? 0) > P.dia ? `La acaban de tumbar. Se podrá volver a proponer dentro de ${meses(q.no[id] - P.dia)} meses.` : '';
}
export function proponer(P, id, v) { const no = noPropone(P, id, v); if (no) return no; P.gr.ley = { id, v, m: P.dia, hasta: P.dia + PLAZO, x: {} }; return ''; }
export function retirar(P) { const q = P.gr; if (!q?.ley) return 'No hay ninguna ley en trámite.'; for (const k in q.ley.x) q.t[k] = lim(trato(P, k) - 4); q.ley = null; return ''; }
/** Una comida de sociedad: cuesta dinero y solo sirve una vez por ley. */
export const costeComida = (P) => redondo(260 * caro(P) * escala(P) ** 0.8);
export function hablar(P, k) { const y = P.gr?.ley; if (!y) return 'No hay ninguna ley en trámite.'; if (!gruposDe(P).includes(k)) return 'Ese grupo todavía no existe.'; if (y.x[k]) return 'Ya han comido. Otra vez sería cenar.'; const c = costeComida(P); if (P.din < c) return 'No llega el dinero.'; P.din -= c; y.x[k] = 1.1; return ''; }
/** Lo que más querría cambiar un grupo ahora mismo. */
export function quiere(P, k) { let m = null; for (const n of leyesDe(P)) for (let v = minimo(P, n.id); v < 3; v++) { const d = gusto(n.id, k, v) - gusto(n.id, k, puesta(P, n.id)); if (d > 0 && (!m || d > m.d)) m = { id: n.id, v, d }; } return m; }
export function prometer(P, k) { const q = P.gr, y = q?.ley; if (!y) return 'No hay ninguna ley en trámite.'; if (q.pide?.jura) return 'Ya hay una promesa a medias. Dos no se las cree nadie.'; const m = gruposDe(P).includes(k) && quiere(P, k); if (!m || m.id === y.id) return 'No piden nada que se les pueda prometer.'; q.pide = { g: k, id: m.id, v: m.v, desde: P.dia, hasta: P.dia + 720, jura: 1 }; y.x[k] = (y.x[k] ?? 0) + 1.8; return ''; }
export const TITULO = (id, v) => `${leyDe(id).n}: ${leyDe(id).op[v][0].toLowerCase()}`;

/** Un mes de política. */
export function mesGrupos(P) {
  if (!P.gr) {
    if (anyo(P) < ABRE || P.enc < 7 || poblacion(P) < 300) return;
    P.gr = { t: {}, v: {}, ley: null, pide: null, sig: P.dia + 240, hist: [] }; for (const n of LEYES) { const v = Math.max(n.v, minimo(P, n.id)); if (v !== n.v) P.gr.v[n.id] = v; } if (P.m.diez && !P.gr.v.jornada) P.gr.v.jornada = 1;
    aviso(P, 'Ya hay concejales bastantes para votar leyes. Están en «Concejo», en «Leyes».', 'ley'); hecho(P, cuantas(P, 'ayuntamiento') ? 'El pleno se reúne por primera vez con orden del día. El orden dura hasta el segundo punto' : 'El pleno se reúne por primera vez, en la taberna, con orden del día. El orden dura hasta la segunda ronda', 2);
  }
  const q = P.gr, K = gruposDe(P); for (const k of K) q.t[k] = q.t[k] === undefined ? metaG(P, k) * 0.5 + 25 : lim(q.t[k] + (metaG(P, k) - q.t[k]) * 0.05);
  if (P.m.diez && !q.diez) { q.diez = 1; if (!puesta(P, 'jornada')) q.v.jornada = 1; }
  for (const n of LEYES) { const v = minimo(P, n.id); if (v > puesta(P, n.id)) { q.v[n.id] = v; if (q.ley?.id === n.id) q.ley = null; if (anyo(P) >= n.a) { aviso(P, `Ley de Madrid. ${TITULO(n.id, v)}. Ya no se vota: se cumple.`, 'otro'); hecho(P, `Llega una ley de Madrid. ${TITULO(n.id, v)}`, 3, null, 'real', n.real ?? ''); } } else if (v && !q.ya?.[`${n.id}${v}`] && n.madrid && anyo(P) > n.a + 1) { (q.ya ??= {})[`${n.id}${v}`] = 1; if (q.hist.some((h) => h.id === n.id && h.pasa)) { P.infl = lim(P.infl + 3, 0, 120); hecho(P, `Madrid aprueba una ley que aquí ya se cumplía. ${TITULO(n.id, v)}`, 2, null, 'basado', n.real ?? ''); aviso(P, `${TITULO(n.id, v)}. Madrid lo acaba de mandar y aquí ya estaba. Influencia +3.`, 'bien'); } } }
  if (q.ley && P.dia >= q.ley.hasta) votar(P, q);
  const d = q.pide; if (d && P.dia >= d.hasta) { q.t[d.g] = lim(trato(P, d.g) - (d.jura ? 20 : 7)); q.pide = null; q.sig = P.dia + 240; aviso(P, d.jura ? `${GRUPOS[d.g].n}: se les prometió «${TITULO(d.id, d.v)}» y ha vencido el plazo. Trato −20.` : `${GRUPOS[d.g].n}: se han cansado de esperar «${TITULO(d.id, d.v)}». Trato −7.`, 'mal'); }
  if (!q.pide && P.dia >= q.sig) { const o = K.map((k) => ({ k, m: quiere(P, k), s: trato(P, k) + azar(P) * 40 })).filter((z) => z.m && z.m.d > 1 && q.ley?.id !== z.m.id && !((q.no?.[z.m.id] ?? 0) > P.dia)).sort((a, b) => a.s - b.s)[0]; q.sig = P.dia + 480 + Math.floor(azar(P) * 300); if (o) { q.pide = { g: o.k, id: o.m.id, v: o.m.v, desde: P.dia, hasta: P.dia + 600 }; aviso(P, `${GRUPOS[o.k].n}: piden una ley, «${TITULO(o.m.id, o.m.v)}». Si no sale en veinte meses, se enfadarán.`, 'ley'); } }
}
function votar(P, q) {
  const { id, v, x } = q.ley, R = recuento(P, id, v, x), si = Math.round(R.si), pasa = R.si >= 50, antes = puesta(P, id), T = TITULO(id, v); q.ley = null;
  if (pasa) { for (const o of R.r) q.t[o.k] = lim(trato(P, o.k) + o.g * 5); q.v[id] = v; const d = q.pide; if (d?.id === id && d.v === v) { q.t[d.g] = lim(trato(P, d.g) + (d.jura ? 6 : 10)); q.pide = null; } } else (q.no ??= {})[id] = P.dia + 270;
  q.hist.unshift({ id, v, antes, m: P.dia, si, pasa }); q.hist.length = Math.min(q.hist.length, 14); P.m.leyes = (P.m.leyes ?? 0) + (pasa ? 1 : 0);
  const t = pasa ? `Sale por ${si} a ${100 - si}. ${['Los que votaron que no piden que conste, y que conste también que llovía.', 'Se levanta la sesión. Alguien se ha llevado el tintero.', 'El secretario lo ha escrito con buena letra, por si dura.'][P.dia % 3]}` : `Se queda en ${si} a ${100 - si}. ${['El ponente ha recogido los papeles despacio, por si alguien cambiaba de idea.', 'Se ha discutido hasta la cena. La cena ha salido por unanimidad.'][P.dia % 2]}`;
  hecho(P, pasa ? `${T}. ${t}` : `No sale: ${leyDe(id).n.toLowerCase()}. ${t}`, 3); aviso(P, `${pasa ? T : `«${T}» no sale`}. ${t}`, pasa ? 'bien' : 'mal');
}
/** Lo que está en marcha y acaba solo: [clase, título, detalle, parte hecha, días que faltan, adónde ir]. */
export function pendiente(P) { const q = P.gr, r = []; if (q?.ley) r.push({ c: 'ley', t: leyDe(q.ley.id).n, d: `Se vota: ${leyDe(q.ley.id).op[q.ley.v][0].toLowerCase()}`, van: (P.dia - q.ley.m) / PLAZO, queda: q.ley.hasta - P.dia, ir: 'hoja:leyes' }); return r; }
