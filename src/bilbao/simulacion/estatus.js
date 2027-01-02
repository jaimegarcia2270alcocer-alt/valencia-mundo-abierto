// El sitio de Bilbao en el mundo desde 1936: qué es la villa, con quién se lleva y qué le da o le quita. Todo este archivo es historia inventada: en la realidad Bilbao fue bombardeada, cayó y vivió la dictadura.
import { aviso, azar, hecho } from './partida.js';
import { anyo, caro, escala, peso, redondo } from './economia.js';
import { respaldo } from './oro.js';
/** Empieza en minúscula, sin tocar los nombres propios. */
export const baja = (t) => t[0].toLowerCase() + t.slice(1);
const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const VECES = { madrid: { n: 'Madrid', x: 'Si se enfada, se cierran la frontera y el mercado español.' }, paris: { n: 'París', x: 'Abre el mercado francés y, con los años, el europeo.' }, londres: { n: 'Londres', x: 'Barcos, seguros y bancos.' } };
export const ESTATUS = {
  neutral: { n: 'Villa neutral', x: 'Ni de unos ni de otros. Vale mientras dure la guerra de los demás.', ef: { clima: 3, puerto: 0.03 }, va: { madrid: 42, paris: 48, londres: 50 } },
  autonoma: { n: 'Autónoma dentro de España', x: 'Se paga el cupo, se vende en toda España y un delegado lee los periódicos antes que nadie.', ef: { comercio: 0.06, hierro: 0.05, animo: -5, sospecha: -6 }, luego: { desde: 1977.5, ef: { comercio: 0.06, hierro: 0.03, animo: 3, sospecha: -8 } }, va: { madrid: 62, paris: 44, londres: 46 }, cupo: 1.3 },
  libre: { n: 'Por libre', x: 'Aduana propia, pasaporte propio y todas las facturas propias.', ef: { comercio: -0.05, puerto: 0.1, animo: 5, sospecha: -12, clima: 2 }, luego: { desde: 1960, ef: { comercio: 0.05, puerto: 0.1, animo: 4, sospecha: -14, clima: 4 } }, va: { madrid: 30, paris: 50, londres: 58 }, cupo: 0, propio: 0.0062 },
  francia: { n: 'Con Francia', x: 'Un departamento con ría. Las leyes llegan en francés y a la hora de comer.', ef: { comercio: 0.03, hierro: 0.07, animo: -3, sospecha: -14 }, va: { madrid: 34, paris: 66, londres: 50 }, cupo: 0, propio: 0.0085 },
  asociada: { n: 'Estado asociado a España', x: 'Cada uno en su casa, con la puerta de en medio abierta y un acta que dice quién la cierra.', ef: { comercio: 0.07, puerto: 0.05, animo: 4, sospecha: -12, clima: 3 }, va: { madrid: 55, paris: 52, londres: 52 }, cupo: 0.55 },
};
export const est = (P) => P.est;
export const nace = (P) => (P.est ??= { k: 'neutral', d: P.dia, madrid: Math.round(lim(58 - P.sospecha * 0.3 + P.infl * 0.15)), paris: 46, londres: Math.round(lim(40 + (P.mundo.c.londres?.conf ?? 30) * 0.25)), trat: {}, g: {}, hist: [] });
const suyo = (P) => { const E = ESTATUS[P.est.k]; return E.luego && anyo(P) >= E.luego.desde ? E.luego.ef : E.ef; };
export const TRATADOS = { madrid: { n: 'Arreglo de aduanas con Madrid', p: 62, ef: { comercio: 0.04 } }, paris: { n: 'Carbón y acero con París', p: 62, ef: { hierro: 0.05, comercio: 0.02 } }, londres: { n: 'Seguros y fletes con Londres', p: 62, ef: { puerto: 0.06 } } };
/** Lo que el estatus, los tratados y las malas caras mueven cada cosa. */
export function motivosEst(P, k) {
  const e = P.est; if (!e) return []; const l = [[ESTATUS[e.k].n, suyo(P)[k] ?? 0]]; for (const v of Object.keys(e.trat)) l.push([TRATADOS[v].n, TRATADOS[v].ef[k] ?? 0]);
  if (k === 'comercio') { l.push(['Frontera cerrada por Madrid', e.madrid < 20 ? -0.12 : 0]); if (e.paris > 70) l.push(['París compra aquí', 0.03]); if (e.europa) l.push(['Mercado europeo', 0.06]); } if (k === 'puerto' && e.londres < 20) l.push(['Londres no asegura los barcos', -0.1]); if (k === 'clima') l.push(['Moneda propia', e.moneda ? (respaldo(P) > 0.03 ? 4 : -7) : 0]);
  return l.filter(([, v]) => v);
}
export const bonoEstatus = (P, k) => (P.est ? motivosEst(P, k).reduce((t, [, v]) => t + v, 0) : 0);
export const vezCupo = (P) => (P.est ? ESTATUS[P.est.k].cupo ?? 1 : 1);
/** Aduanas, pasaportes y embajadas, o lo que se queda París. */
export const costeEstatus = (P) => (P.est ? ((P.pib.t / 12) * (ESTATUS[P.est.k].propio ?? 0)) + Object.keys(P.est.trat).length * 60 * caro(P) : 0);
export const mueve = (P, m) => { const e = nace(P); for (const [k, v] of Object.entries(m)) e[k] = lim(e[k] + v); };

// ---- lo que se puede hacer ----
export const GESTOS = {
  trigo: { v: 'madrid', n: 'Acero barato para Madrid', x: 'Nadie da las gracias, pero cargan deprisa.', p: 4200, da: 9 }, misa: { v: 'madrid', n: 'Invitar a un ministro a comer', x: 'Come, mira el reloj y firma algo.', p: 1800, inf: 6, da: 7 },
  liceo: { v: 'paris', n: 'Un liceo francés en Abando', x: 'Los niños aprenden a decir que no con elegancia.', p: 3600, da: 9 }, pintores: { v: 'paris', n: 'Exposición de pintores vascos en París', x: 'Cuelgan catorce cuadros. En todos llueve.', p: 2200, da: 6, otros: { londres: 2 } },
  regata: { v: 'londres', n: 'Regata en el Abra', x: 'Ganan ellos. Está hablado.', p: 2400, da: 7 }, muelle: { v: 'londres', n: 'Muelle reservado para barcos ingleses', x: 'Con té. El té lo ponen ellos.', p: 4400, da: 10, otros: { madrid: -2 } },
};
export const costeGesto = (P, k) => redondo(GESTOS[k].p * caro(P) * escala(P) ** 0.8);
export function impideGesto(P, k) { const g = GESTOS[k], e = P.est; if (!g || !e) return 'Todavía no toca.'; if ((e.g[k] ?? -999) + 540 > P.dia) return `Se puede repetir en ${Math.ceil((e.g[k] + 540 - P.dia) / 30)} meses.`; if ((g.inf ?? 0) > P.infl) return `Falta influencia (${Math.ceil(g.inf - P.infl)}).`; return costeGesto(P, k) > P.din ? 'No llega el dinero.' : ''; }
export function gesto(P, k) { const no = impideGesto(P, k); if (no) return no; const g = GESTOS[k]; P.din -= costeGesto(P, k); P.infl = lim(P.infl - (g.inf ?? 0), 0, 120); P.est.g[k] = P.dia; mueve(P, { [g.v]: g.da, ...(g.otros ?? {}) }); return ''; }
export function impideTratado(P, k) { const e = P.est; if (!e) return 'Todavía no toca.'; if (e.trat[k]) return 'Ya está firmado.'; return e[k] < TRATADOS[k].p ? `Hace falta que ${VECES[k].n} se fíe más: ${Math.round(e[k])} de ${TRATADOS[k].p}.` : P.infl < 12 ? `Falta influencia (${Math.ceil(12 - P.infl)}).` : ''; }
export function tratado(P, k) { const no = impideTratado(P, k); if (no) return no; P.infl -= 12; P.est.trat[k] = P.dia; hecho(P, `Firmado: ${baja(TRATADOS[k].n)}`, 4); return ''; }
/** Moneda propia: solo por libre o asociada, y con algo detrás. */
export function impideMoneda(P) { const e = P.est; if (!e) return 'Todavía no toca.'; if (e.moneda) return ''; if (!['libre', 'asociada'].includes(e.k)) return 'Solo si Bilbao va por libre o es estado asociado.'; return respaldo(P) < 0.03 ? `Hace falta oro detrás: hay un ${(respaldo(P) * 100).toFixed(1).replace('.', ',')} % de lo que se produce y se pide un 3 %.` : ''; }
export function moneda(P) { const no = impideMoneda(P); if (no) return no; const e = P.est; if (e.moneda) { e.moneda = 0; P.inv.clima = lim(P.inv.clima - 6); hecho(P, 'Bilbao retira su moneda', 4, null, 'inventado', 'Aquí la historia se separa.'); } else { e.moneda = P.dia; hecho(P, 'Bilbao estrena moneda: el txanpon', 5, null, 'inventado', 'Aquí la historia se separa. Txanpon es moneda en euskera; que exista una de Bilbao es del juego.'); } return ''; }

// ---- cambiar de sitio ----
/** Por qué votaría que sí la gente. Lo enseña la hoja y lo usa el recuento. */
export function motivosSi(P, k) {
  const e = P.est, w = peso(P); const l = [['Cómo se vive ahora', (P.animo - 55) * 0.3]]; if (k === 'libre') l.push(['Lo que produce la villa', lim((w.rel - 1.4) * 9, -10, 14)], ['Cómo respondería Madrid', -(50 - e.madrid) * 0.25], ['Londres y París responden', (e.londres + e.paris - 110) * 0.16], ['Oro guardado', Math.min(9, respaldo(P) * 120)]);
  if (k === 'autonoma') l.push(['Madrid nos trata', (e.madrid - 48) * 0.45], ['Vender en toda España', 7], ['Lo que se recuerda de la dictadura', anyo(P) < 1977.5 ? -12 : -4]); if (k === 'francia') l.push(['París nos trata', (e.paris - 55) * 0.5], ['El idioma de los formularios', -9]); if (k === 'asociada') l.push(['Madrid nos trata', (e.madrid - 46) * 0.3], ['Nadie gana del todo', 6]); l.push(['Costumbre de estar como estamos', -5]); return l;
}
export const si = (P, k) => lim(50 + motivosSi(P, k).reduce((t, [, v]) => t + v, 0), 4, 96);
export const costeConsulta = (P) => redondo(9000 * caro(P) * escala(P) ** 0.8);
export function impideConsulta(P, k) { const e = P.est; if (!e || anyo(P) < 1977.5) return 'Nadie deja votar una cosa así antes de 1977.'; if (e.con) return `Se vota dentro de ${Math.ceil((e.con.d - P.dia) / 30)} meses.`; if (k === e.k) return 'Es lo que somos ahora.'; if (P.dia - (e.voto ?? -9999) < 5400) return `La última consulta está reciente. En ${Math.ceil((e.voto + 5400 - P.dia) / 360)} años, otra.`; if (P.infl < 30) return `Falta influencia (${Math.ceil(30 - P.infl)}).`; return costeConsulta(P) > P.din ? 'No llega el dinero.' : ''; }
export function consulta(P, k) { const no = impideConsulta(P, k); if (no) return no; P.din -= costeConsulta(P); P.infl -= 30; P.est.con = { k, d: P.dia + 240 }; hecho(P, `Bilbao votará si quiere ser otra cosa: ${baja(ESTATUS[k].n)}`, 5, null, 'inventado', 'Aquí la historia se separa.'); return ''; }
export function pasaA(P, k) { const e = nace(P); if (e.k === k) return; e.hist.push([e.k, e.d, P.dia]); e.k = k; e.d = P.dia; if (!['libre', 'asociada'].includes(k)) e.moneda = 0; if (k === 'libre' || k === 'francia') { mueve(P, { madrid: anyo(P) < 1977 ? -16 : -8 }); delete e.trat.madrid; } }
export function mesEstatus(P) {
  const e = P.est; if (!e) return; for (const v of Object.keys(VECES)) { const meta = ESTATUS[e.k].va[v] + (e.trat[v] ? 6 : 0) + (v === 'madrid' ? Math.min(10, P.dip * 3) + (anyo(P) > 1977.5 ? 8 : 0) - Math.max(0, P.sospecha - 50) * 0.3 : 0); e[v] += (meta - e[v]) * 0.012; if (e.trat[v] && e[v] < 30) { delete e.trat[v]; aviso(P, `${VECES[v].n} rompe lo firmado: «${TRATADOS[v].n}».`, 'mal'); } }
  if (e.madrid < 20 && !(P.m.cierraM > P.dia)) { P.m.cierraM = P.dia + 1080; aviso(P, 'Madrid cierra la frontera en Orduña. El comercio pierde un 12 % hasta que se arregle.', 'mal', 'hoja:sitio'); }
  if (e.con && P.dia >= e.con.d) { const k = e.con.k, v = lim(si(P, k) + (azar(P) - 0.5) * 6, 3, 97); e.con = null; e.voto = P.dia; e.res = { k, v: Math.round(v * 10) / 10, d: P.dia }; const t = `${v.toFixed(1).replace('.', ',')} %`; if (v > 50) { pasaA(P, k); hecho(P, `Gana el sí con el ${t}: ${baja(ESTATUS[k].n)}`, 9, null, 'inventado', 'Aquí la historia se separa.'); aviso(P, `Gana el sí con el ${t}. Desde hoy, Bilbao es otra cosa: ${baja(ESTATUS[k].n)}.`, 'bien', 'hoja:sitio'); } else { P.animo = lim(P.animo - 3); hecho(P, `Gana el no: el sí se queda en el ${t}`, 6, null, 'inventado', 'Aquí la historia se separa.'); aviso(P, `Gana el no. El sí se queda en el ${t}. Mañana se madruga igual.`, 'otro', 'hoja:sitio'); } }
}
