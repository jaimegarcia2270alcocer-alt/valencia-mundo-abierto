// Las reglas de Bilbao. Un paso es un día; los meses tienen treinta para que las cuentas salgan. No sabe nada de dibujos.
import { cuentaAstillero, diaAstillero, obrerosAstillero } from './astilleros.js';
import { INICIO } from './datos.js';
import { EDIFICIOS as E, OBRAS as O, como, pieza } from './catalogo.js';
import { BARRIOS } from './plano.js';
import { ENCARGOS, VIEJOS } from './encargos.js';
import { FIJOS, mirarSucesos, SUCESOS } from './sucesos.js';
import { editar } from './prensa.js';
import { recorta, recorteDeFuera, recorteDeObra } from './recortes.js';
import { voz } from './vecinos.js';
import { anyo, capital, auge, caro, cerrarPib, digno, efecto, escala, ley, mercado, nivel, peso as parteDe, redondo, tensar } from './economia.js';
import { COMARCAS, cupo, mesPais } from './pais.js';
import { mesPrivado } from './privado.js';
import { mesRecado } from './recados.js';
import { ayudaMar, CIUDADES, conAzar, libres, mesMundo, nuevoMundo, rinde } from './mundo.js';
import { CARTA, PELEA, TRAMPA, aqui, mesEmpresarios } from './empresarios.js';
import { mesPersonajes } from './personajes.js';
import { DECISIONES, custodia, mesOro, mirarOro } from './oro.js';
import { mesConcejo, nominas, SISA } from './concejo.js';
import { costeNormas } from './ordenanzas.js';
import { costeCajas, mesTrabajo, PARO } from './trabajo.js';
import { mesCorreo } from './correo.js';
import { costeOrden, mesOrden, SUCESOS_O } from './orden.js';
import { costeTec, mesTecnica } from './tecnica.js';
import { mesRiada, RIADA } from './riada.js';
import { dineroL, mesTransporte } from './transporte.js';
import { bonoLeyes, costeLeyes } from './acuerdos.js';
import { animoUrgencias, mesUrgencias } from './urgencias.js';
import { bonoGrupos, mesGrupos } from './grupos.js';
import { CAPITULO, mesHistorias } from './historias.js';
import { bonoEstatus, costeEstatus, mesEstatus, mueve, nace, vezCupo } from './estatus.js';

export const MES = 30, ANYO = 360, lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const fecha = (d) => { const n = INICIO.anyo * 12 + INICIO.mes - 1 + Math.floor(d / MES); return { a: Math.floor(n / 12), m: (n % 12) + 1, d: (Math.floor(d) % MES) + 1 }; };
/** Día de la partida en que cae una fecha. */
export const cuando = (a, m = 1, d = 1) => ((a - INICIO.anyo) * 12 + m - INICIO.mes) * MES + d - 1;
/** Último día con historia escrita, y el final de la primera parte. */
export const FIN = cuando(INICIO.cierre.anyo, INICIO.cierre.mes, 13), FIN_A = cuando(INICIO.primera.anyo, INICIO.primera.mes, 13), FIN_C = cuando(INICIO.tercera.anyo, INICIO.tercera.mes, 14), FIN_D = cuando(INICIO.cuarta.anyo, INICIO.cuarta.mes, 19), DEUSTO = cuando(1925, 1, 1);
export const VERSION = 2;
export const letra = (n) => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' });

/** Azar con semilla; el número en curso se guarda con la partida. */
export const azar = (P) => { P.az = (Math.imul(P.az, 1664525) + 1013904223) >>> 0; let t = P.az ^ (P.az >>> 15); t = Math.imul(t, 0x2c1b3c6d); t ^= t >>> 12; return (t >>> 0) / 4294967296; };

conAzar(azar);
/** Lo que se añadió en la versión 2: economía, país, familia y encargos por nombre. */
const nuevo = () => ({ modo: 1, hechosE: {}, tension: 26, pib: { t: 0, s: {}, cap: 0 }, pibs: [], inv: { clima: 50, bolsa: 0, ing: 0, bel: 0, fra: 0, loc: 0, mes: 0, quedan: 0.1 }, obraPrivada: 1, peticion: null, recado: null, flota: { n: 0, otros: 0 }, infl: 0, dip: 0, credito: 0, leyes: {}, comarcas: Object.fromEntries(Object.keys(COMARCAS).map((k) => [k, { n: 0, q: 0, rel: 45 }])), fam: { gen: 1, rasgo: '', nombre: '' }, gastado: 0, salido: 0, vistos: {}, mundo: nuevoMundo() });
export function crear(L, { semilla = 1, modo = 1 } = {}) {
  const P = { v: VERSION, semilla, az: (semilla * 7919 + 17) >>> 0 || 1, dia: 0, din: INICIO.dinero, animo: 58, salud: 60, sospecha: 22, tasas: { arbitrio: 0.5, consumos: 1, jornal: 2.5 }, casas: {}, minas: {}, muelles: {}, hornos: {}, lineas: {}, calles: ['casco0'], barrios: ['casco'], abre: ['casa'],
    gente: { casco: 0, obrera: 0, rica: 0 }, stock: { mina: 0, muelle: 0 }, barcos: [], sig: 1, export: 0, barcosIdos: 0, m: {}, enc: 0, decision: null, ultimo: 0, hechos: [], ed: [], avisos: [], cambios: [], cuentas: null, serie: [], efectos: [], ...nuevo(), modo };
  P.L = L; return P;
}
export const guardar = (P) => { const { L, avisos, cambios, ...q } = P; void L; void avisos; void cambios; return JSON.stringify(q); };
/** Abre una partida guardada. Las de la primera versión se ponen al día: conservan todo y no se les echa encima la historia que ya pasó. */
export function cargar(t, L) {
  const q = JSON.parse(t); if (!q?.casas || !Array.isArray(q.calles) || !(q.v >= 1 && q.v <= VERSION)) throw new Error('La partida es de otra versión.'); const P = Object.assign(q.v < 2 ? nuevo() : {}, q, { L, avisos: [], cambios: [] });
  if (q.v < 2) {
    P.v = VERSION; for (const id of VIEJOS.slice(0, q.enc)) { P.hechosE[id] = P.dia; desbloquea(P, ...(ENCARGOS.find((e) => e.id === id).abre ?? [])); } P.enc = Object.keys(P.hechosE).length; P.m.nuevo = 0;
    for (const s of FIJOS) if (!P.m[s.id] && cuando(...s.fijo) < P.dia - MES) P.m[s.id] = cuando(...s.fijo); if (P.decision && !busca(P.decision.id)) P.decision = null;
    P.stock.mina ??= 0; for (let i = 0; i < 24; i++) cerrarPib({ ...P, pib: P.pib, pibs: [], dia: 1, salido: P.baja ?? 0, fundido: Object.values(P.hornos).filter((h) => h.n).length * O.horno.come }, estado(P)); const k = P.pib.s.mina * 0.6; Object.assign(P.inv, { ing: k * 0.5, fra: k * 0.2, bel: k * 0.1, loc: k * 0.2 });
  } if (P.abre?.includes('hospital') && !P.abre.includes('bombas')) P.abre.push('bombas'); return P;
}

export const aviso = (P, t, c = '', ir) => { P.avisos.push(ir ? { t, c, ir } : { t, c }); if (P.avisos.length > 30) P.avisos.shift(); };
export const hecho = (P, t, peso = 1, sitio = null, tipo = 'inventado', pq = '') => P.hechos.push({ dia: P.dia, t, peso, sitio, tipo, n: P.hechos.length, ...(pq ? { pq } : {}) });
/** Guarda un recorte ya redactado y lo une al último hecho. */
const archiva = (P, r) => { if (!r) return; (P.recortes ??= []).push(r); P.hechos.at(-1).r = r.id; };
export const hay = (P, k) => P.abre.includes(k);
export const desbloquea = (P, ...l) => { for (const k of l) if (BARRIOS[k]) { if (!P.barrios.includes(k)) { P.barrios.push(k); P.calles.push(`${k}0`); P.cambios.push('calles'); } } else if (!hay(P, k)) P.abre.push(k); };
export const casas = (P, k = null) => Object.entries(P.casas).filter(([, c]) => !k || c.k === k);
const hechas = (P, k) => casas(P, k).filter(([, c]) => c.q <= 0).length;
export const cuantas = hechas;
export const mejoradas = (P, k = null) => casas(P, k).filter(([, c]) => c.m).length;
export const poblacion = (P) => P.gente.casco + P.gente.obrera + P.gente.rica;
export const linea = (P, k) => P.lineas[k]?.n ?? 0;

export const caroDe = caro;
const LINEAS_CON_GENTE = ['aceria', 'astillero', 'aero', 'refineria', 'metro', 'guggen', 'depura'];
/** Lo que se abre con los años desde 1936, sin encargo de por medio. */
export const MODERNO = [[1941, 'parque'], [1947, 'bloque'], [1952, 'pisos'], [1950, 'rekalde'], [1958, 'aero'], [1961, 'otxarkoaga'], [1963, 'torre'], [1966, 'oficinas'], [1968, 'refineria'], [1970, 'salve'], [1972, 'universidad'], [1979, 'depura'], [1985, 'tecno'], [1988, 'metro'], [1991, 'guggen']];
const moderno = (P) => { const a = fecha(P.dia).a; for (const [y, k] of MODERNO) if (a >= y && !(BARRIOS[k] ? P.barrios.includes(k) : hay(P, k))) { desbloquea(P, k); P.m.nuevo = [...(P.m.nuevo || []), k]; if (P.dia > cuando(1937)) aviso(P, BARRIOS[k] ? `Barrio nuevo: ${BARRIOS[k].nombre}. Ya se pueden abrir calles allí.` : `Ya se puede levantar: ${pieza(k).nombre.toLowerCase()}.`, 'bien'); } };
/** Cómo está todo ahora mismo. Se calcula, no se guarda. */
export function estado(P) {
  const cabe = { casco: 0, obrera: 0, rica: 0 }, sirve = {}, M = mercado(P); let agua = 40, lleva = 0, peones = 0, mes = 0, renta = 0, vejez = 0, viejas = 0, viv = 0, camas = 0, sanas = 0;
  for (const c of Object.values(P.casas)) { if (c.q > 0) continue; const e = como(c); if (e.cabe) { cabe[e.clase] += e.cabe; viv++; if (c.viejo) viejas++; if (c.k === 'barracon' && !c.m) camas += e.cabe; if (e.sana) sanas++; } agua += e.agua ?? 0; lleva += e.lleva ?? 0; peones += e.peones ?? 0; if (!c.priv) mes += e.mes ?? 0; renta += (e.renta ?? 0) * (c.priv ? c.parte ?? 0 : 1); vejez += e.vejez ?? 0; if (e.sirve) { const q = c.k === 'universidad' ? 'escuela' : c.k; sirve[q] = (sirve[q] ?? 0) + e.sirve; } }
  const pob = poblacion(P), listas = (l) => Object.values(l).filter((q) => q.n > 0), cortas = listas(P.minas).reduce((s, q) => s + q.n, 0); peones += cortas * O.corta.peones; for (const q of listas(P.muelles)) peones += O.cargadero.peones[q.n - 1]; for (const k of ['tren', 'aereo']) if (P.lineas[k]?.n) { lleva += O[k].lleva; peones += O[k].peones; }
  const hornos = listas(P.hornos).length; peones += hornos * O.horno.peones; for (const k of LINEAS_CON_GENTE) peones += linea(P, k) * O[k].peones; peones += obrerosAstillero(P); const brazos = P.gente.obrera * 0.46 * (1 + nivel(P, 'margen') * 0.03 + nivel(P, 'encartaciones') * 0.02), plantilla = peones ? Math.min(1, brazos / peones) : 0, paro = brazos ? Math.max(0, 1 - peones / brazos) : 0;
  const { arbitrio: a, jornal: j, consumos } = P.tasas, interes = lim(1.16 - 0.46 * a ** 1.6 - (j - digno(P)) * 0.16 + (M.mineral - 10) * 0.025, 0.15, 1.2), cub = (k) => (pob ? Math.min(1, (sirve[k] ?? 0) / pob) : 0);
  const humo = lim(hornos * 20 + linea(P, 'aceria') * 9 + linea(P, 'refineria') * 22 + cortas * 1.6 + (P.lineas.tren?.n ? 4 : 0) + listas(P.muelles).length * 1.5 + hechas(P, 'taller') * 1.2 - lim((anyo(P) - 1975) * 0.5, 0, 14));
  return { cabe, agua: pob ? Math.min(1, agua / pob) : 1, aguaTotal: agua, lleva, peones, brazos, plantilla, paro, mes, renta, vejez: lim(Math.min(vejez, 44) + (viv ? (viejas / viv) * 45 : 0)), viejas, viv, cortas, hornos, interes, humo, barracones: cabe.obrera ? camas / cabe.obrera : 0, sanas: viv ? sanas / viv : 0, cub, consumos, pob };
}
/** Los vecinos que Madrid espera encontrar en una villa tan antigua. */
export const esperado = (P) => (P.dia < 4950 ? 30 + 2300 * (P.dia / 4950) ** 1.35 : 2330 + (Math.min(P.dia, FIN_D) - 4950) * 0.24);
/** De dónde sale cada cosa, línea a línea. Lo suman las metas y lo enseñan los globos. */
const EXTRA = (P, k) => [['Leyes de la villa', bonoLeyes(P, k)], ['Grupos contentos o enfadados', bonoGrupos(P, k)], ['El sitio de Bilbao en el mundo', bonoEstatus(P, k)], ['Lo demás: concejo, barrios y sucesos', efecto(P, k) - bonoLeyes(P, k) - bonoGrupos(P, k) - bonoEstatus(P, k)]];
export const motivosAnimo = (P, s = estado(P)) => [['Agua', (s.agua - 0.7) * 34], ['Consumos', -(P.tasas.consumos - 1) * 13], ['Jornal', (P.tasas.jornal - digno(P)) * 18 * (s.pob ? P.gente.obrera / s.pob : 0)], ['Tabernas', s.cub('taberna') * 6], ['Mercados', s.cub('mercado') * 7], ['Iglesias', s.cub('iglesia') * 5], ['Escuelas', s.cub('escuela') * 7], ['Teatro', s.cub('teatro') * 5], ['San Mamés', linea(P, 'estadio') ? 5 : 0], ['Parques', s.cub('parque') * 7], ['Museo, metro y ría limpia', (linea(P, 'guggen') ? 3 : 0) + (linea(P, 'metro') ? 3 : 0) + linea(P, 'depura') * 3], ['Puente del Arenal', linea(P, 'arenal') ? 2 : 0], ['Cartas y barcos de fuera', ayudaMar(P).animo], ['Barracones', -s.barracones * 16], ['Gente sin trabajo', -s.paro * 14], ['Humo', -s.humo * 0.15], ['Cómo llegan bomberos y médicos', animoUrgencias(P)], ['Se acostumbran a lo bueno', -lim((s.pob / 1000 - 2) * 1.6, 0, 14) - lim((anyo(P) - 1955) * 0.25, 0, 12)], ...EXTRA(P, 'animo')];
export const motivosSalud = (P, s = estado(P)) => [['Agua', (s.agua - 0.5) * 36], ['Lavaderos', s.cub('lavadero') * 11], ['Hospitales', s.cub('hospital') * 18], ['Casas sanas', s.sanas * 16], ['Parques', s.cub('parque') * 5], ['Ría depurada', linea(P, 'depura') * 7], ['Vacunas y antibióticos', P.dia > FIN_D ? lim((anyo(P) - 1945) * 0.5, 0, 10) : 0], ['Coches', -lim((anyo(P) - 1958) * 0.5, 0, 12) * (linea(P, 'metro') ? 0.5 : 1)], ['Vecinos muy mayores', -lim((anyo(P) - 1978) * 0.4, 0, 14)], ['Barracones', -s.barracones * 18], ['Humo', -s.humo * 0.28], ...EXTRA(P, 'salud')];
export const motivosRecelo = (P, s = estado(P)) => { const exp = esperado(P); return [['Vecinos que faltan para ser una villa antigua', 62 * Math.max(-0.35, (exp - s.pob) / exp)], ['Mineral que baja', Math.min(18, (P.baja ?? 0) / 900)], ['Fachadas viejas e iglesias', -s.vejez * 0.42], ...EXTRA(P, 'sospecha')]; };
const junta = (base, l) => lim(l.reduce((t, [, v]) => t + v, base));
export const metas = (P, s = estado(P)) => ({ animo: junta(50, motivosAnimo(P, s)), salud: junta(48, motivosSalud(P, s)), sospecha: junta(46, motivosRecelo(P, s)) });

// ---- levantar ----
export const cuadrillas = (P) => 3 + casas(P, 'ayuntamiento').reduce((t, [, c]) => t + (c.q <= 0 ? (c.m ? 4 : 2) : 0), 0) + Math.floor(P.calles.length / 9);
/** Lo lleno que está un barrio: cuanto menos sitio queda, más pide el dueño del solar. */
const suelo = (P, b) => { let n = 0, u = 0; for (const p of P.L.solares.values()) if (p.b === b && P.calles.includes(p.calle)) { n++; if (P.casas[p.id]) u++; } return n > 12 ? 1 + Math.max(0, u / n - 0.5) * 0.7 : 1; };
const lista = (k) => (O[k].sitio === 'linea' ? 'lineas' : O[k].sitio);
/** Las obras de todos pueden ir donde hay una villa o una casa grande: se paga al dueño y se tira. */
export const expropia = (P, k, id) => { const c = P.casas[id], e = E[k]; return !!(c && e && c.q <= 0 && e.t === E[c.k].t && E[c.k].cabe && (e.cabe ? e.nueva && !E[c.k].nueva : e.t === 1)); };
/** Lo que cuesta. En cuesta arriba, la zanja se cobra; con los años, todo. */
export function precio(P, k, sitio) {
  const C = caro(P) * (1 - Math.min(0.2, efecto(P, 'obras'))); if (k === 'calle') return redondo((900 + 350 * (P.calles.length - 1)) * C); const e = E[k]; if (!e) { const o = O[k], q = (P[lista(k)] ?? {})[sitio] ?? { n: 0 }; return redondo(o.p[Math.min(o.p.length - 1, q.n)] * C); }
  const p = P.L.solares.get(+sitio); const ya = p && expropia(P, k, p.id) ? E[P.casas[p.id].k].p * (P.casas[p.id].m ? 2.4 : 1.4) * C : 0; return Math.round((ya + e.p * C * (1 + (p ? Math.max(0, p.alto - p.bajo - 1.5) * 0.045 : 0)) * (p ? suelo(P, p.b) : 1)) / 10) * 10;
}
/** Por qué no se puede, o nada si se puede. */
export function impide(P, k, sitio) {
  if (k === 'calle') { const c = P.L.calles.find((q) => q.id === sitio); if (!c || c.cose) return 'Ahí no va ninguna calle.'; if (!P.barrios.includes(c.b) || (c.nueva && !hay(P, 'ensanche'))) return 'Ese barrio todavía no toca.'; if (P.calles.includes(c.id)) return 'Esa calle ya está abierta.'; return precio(P, k) > P.din ? 'No hay dinero para tanto adoquín.' : ''; }
  if (!hay(P, k)) return 'Todavía no se puede.'; const e = E[k];
  if (e) { const p = P.L.solares.get(+sitio); if (!p) return 'Eso no es un solar.'; if (!P.calles.includes(p.calle)) return 'No hay calle. Primero, la calle.'; const ya = P.casas[p.id]; if (ya && !expropia(P, k, p.id)) return 'Ahí ya hay algo.'; if (e.en && !e.en.includes(p.b)) return `Eso va en ${e.en.map((b) => BARRIOS[b].nombre).join(' o ')}.`; if (e.t !== p.t) return e.t ? 'Necesita un solar grande.' : 'Ese solar es grande: guárdelo para algo serio.'; if (e.uno && casas(P, k).length) return 'Con uno basta.'; if (e.max && casas(P, k).filter(([, c]) => !c.priv).length >= e.max) return `La villa no puede llevar más de ${e.max}.`; }
  else { const o = O[k], q = P[lista(k)][sitio]; if (o.sitio !== 'linea' && !P.L[o.sitio].some((s) => s.id === sitio)) return 'Ahí no va.'; if (o.sitio === 'linea' && sitio !== k) return 'Ahí no va.'; if (q?.q > 0) return 'Ya hay obra.'; if (q?.priv) return 'Es de una compañía. Ya la ampliarán ellos.'; if ((q?.n ?? 0) >= o.p.length) return 'No da más de sí.'; if (k === 'cargadero' && q?.n && !hay(P, 'cargadero2')) return 'De momento, de madera.'; if (k === 'aceria' && !Object.values(P.hornos).some((h) => h.n)) return 'Sin alto horno, la acería no tiene qué comer.'; }
  return precio(P, k, sitio) > P.din ? 'No llega el dinero.' : '';
}
const gasta = (P, v) => { P.din -= v; P.gastado = (P.gastado ?? 0) + v; };
export function construir(P, k, sitio) {
  const no = impide(P, k, sitio); if (no) return no; gasta(P, precio(P, k, sitio)); P.cambios.push(sitio);
  if (k === 'calle') { P.calles.push(sitio); P.cambios.push('calles'); const c = P.L.calles.find((q) => q.id === sitio); hecho(P, `Ya hay calle: ${c.nombre}`, 1, [(c.a[0] + c.z[0]) / 2, (c.a[1] + c.z[1]) / 2]); return ''; }
  const ya = P.casas[+sitio]; if (E[k] && ya) { delete P.casas[+sitio]; const q = E[ya.k].clase; P.gente[q] = Math.min(P.gente[q], estado(P).cabe[q]); P.animo = lim(P.animo - 1); }
  planta(P, k, sitio); return '';
}
/** Pone la obra sin cobrar a la villa: la usan las compañías. */
export function planta(P, k, sitio, mas = {}) { if (E[k]) P.casas[+sitio] = { k, q: E[k].d, viejo: 0, ...mas }; else { const o = O[k], l = P[lista(k)], a = l[sitio] ?? { n: 0 }; l[sitio] = { ...a, k, n: a.n, q: o.d[a.n], de: o.d[a.n], ...mas }; } P.cambios.push(E[k] ? +sitio : sitio); }
export const PATINA = 160;
/** Desconchones, musgo y una fecha antigua en el dintel. */
export function envejecer(P, id) { const c = P.casas[id]; if (!c || c.q > 0 || !E[c.k].cabe) return 'Eso no se puede envejecer.'; if (c.viejo) return 'Más vieja ya no puede ser.'; if (P.din < PATINA) return 'Ni para musgo.'; P.din -= PATINA; c.viejo = 1; P.cambios.push(id); return ''; }
export const precioMejora = (P, id) => redondo((E[P.casas[id]?.k]?.mejora?.p ?? 0) * caro(P));
export function impideMejora(P, id) { const c = P.casas[id], m = c && E[c.k].mejora; if (!m) return 'Eso no se puede mejorar.'; if (!hay(P, 'mejoras')) return 'Todavía no hay oficio para eso.'; if (c.q > 0 || c.mq > 0) return 'Ya hay obra.'; if (c.m) return 'Ya está mejorado.'; return precioMejora(P, id) > P.din ? 'No llega el dinero.' : ''; }
/** Mejora un edificio sin cerrarlo: sigue sirviendo mientras dura la obra. */
export function mejorar(P, id) { const no = impideMejora(P, id); if (no) return no; gasta(P, precioMejora(P, id)); P.casas[id].mq = E[P.casas[id].k].mejora.d; P.cambios.push(+id); return ''; }
export function derribar(P, id) { const c = P.casas[id]; if (!c) return 'Ahí no hay nada.'; const e = E[c.k]; delete P.casas[id]; P.cambios.push(id); if (c.due && aqui(P, c.due)) P.jefes[c.due].humor = lim(P.jefes[c.due].humor - 25); if (c.priv && P.inv) P.inv.clima = lim(P.inv.clima - 5); if (e.cabe && c.q <= 0) { P.gente[e.clase] = Math.min(P.gente[e.clase], estado(P).cabe[e.clase]); P.animo = lim(P.animo - 3); } return ''; }

// ---- barcos propios ----
export const topeFlota = (P) => casas(P, 'naviera').filter(([, c]) => c.q <= 0 && !c.priv).length * 3;
export const precioBarco = (P) => redondo(36000 * mercado(P).flete ** 0.9 * caro(P) * (1 - linea(P, 'astillero') * 0.12));
export function comprarBarco(P) { if (P.flota.n >= topeFlota(P)) return 'Falta una casa naviera que lo lleve.'; const p = precioBarco(P); if (p > P.din) return 'No llega el dinero.'; gasta(P, p); P.flota.n++; return ''; }
export function venderBarco(P) { if (!P.flota.n) return 'No hay barco que vender.'; if (libres(P) < 1) return 'Todos están en ruta. Retire uno antes.'; P.flota.n--; P.din += precioBarco(P) * 0.72; return ''; }

// ---- cada día ----
export function pasarDia(P) {
  if (P.decision) return; P.dia++; obras(P); mineral(P); if (P.ria?.ast || P.lineas.astillero?.n) diaAstillero(P, estado(P)); if (P.dia % MES === 0) mes(P); encargo(P); let f = P.decision ? null : FIJOS.find((s) => !P.m[s.id] && P.dia >= cuando(...s.fijo)); while (f?.fijo[0] > 1936 && f.si && !f.si(P)) { P.m[f.id] = P.dia; f = FIJOS.find((s) => !P.m[s.id] && P.dia >= cuando(...s.fijo)); } if (f) { P.m[f.id] = P.dia; P.decision = { id: f.id }; }
}
function obras(P) {
  let n = cuadrillas(P); for (const [id, c] of casas(P)) if ((c.q > 0 || c.mq > 0) && n > 0) { if (!c.priv) n--; if (c.mq > 0) { if (--c.mq <= 0) { delete c.mq; c.m = 1; P.cambios.push(+id); aviso(P, `${E[c.k].nombre}: ${E[c.k].mejora.n.toLowerCase()}. Hecho.`, 'bien'); } } else if (--c.q <= 0) { P.cambios.push(+id); acabada(P, c.k, P.L.solares.get(+id), 1, c); } }
  for (const l of ['minas', 'muelles', 'hornos', 'lineas']) for (const [id, q] of Object.entries(P[l])) if (q.q > 0 && --q.q <= 0) { q.n++; P.cambios.push(id); acabada(P, q.k, sitioDe(P, id), q.n, q); }
}
/** Dónde está una obra, para mandar allí la cámara y la foto. */
export function sitioDe(P, id) { for (const l of ['minas', 'muelles', 'hornos']) { const s = P.L[l].find((w) => w.id === id); if (s) return s; } const S = P.L.sitios?.[id]; if (S) return S.a ? { x: (S.a[0] + S.z[0]) / 2, y: (S.a[1] + S.z[1]) / 2 } : S; if (id === 'hierro') return { x: P.L.hierro.a[0], y: P.L.hierro.a[1] }; if (id === 'tranvia') { const R = P.L.rutas.tranvia, m = R[Math.floor(R.length * 0.1)]; return { x: m[0], y: m[1] }; } return { x: P.L.tolva[0], y: P.L.tolva[1] }; }
const PRIMERA = { iglesia: 'Se inaugura la iglesia, con goteras de origen', fuente: 'Hay agua: se acabó ir a la ría con cubo y con miedo', taberna: 'Abre la primera taberna; cierra la segunda conversación', mercado: 'El mercado abre con bacalao y con prisa', ayuntamiento: 'La villa tiene casas consistoriales, y el balcón aguanta', bombas: 'La villa tiene bomberos. El primer fuego ha sido el de la cena de inauguración', escuela: 'La escuela abre: los niños protestan por escrito', hospital: 'Abre el hospital', cuadra: 'Los bueyes toman posesión del camino', corta: 'Se abre la primera mina en Triano', cargadero: 'Luchana ya tiene cargadero', tren: 'El tren baja del monte lleno de mineral', aereo: 'El mineral baja volando y nadie sabe mirar a otra parte', hierro: 'El Muelle de Hierro doma la barra', horno: 'Se enciende el primer alto horno', villa: 'Primera villa en Las Arenas, con vistas al trabajo de los demás', lavadero: 'Abre el lavadero: las noticias salen limpias',
  taller: 'Abre el primer taller mecánico: ya se puede romper algo aquí mismo', banco: 'La villa tiene banco y el banco tiene columnas', naviera: 'Primera casa naviera: tres barcos y un mapa', ensanche: 'La primera casa del Ensanche estrena portal, portero y corriente de aire', estacion: 'La estación abre a su hora, por ser el primer día', teatro: 'El teatro levanta el telón y nadie quiere ser el primero en toser', alhondiga: 'La Alhóndiga guarda ya el vino de toda la villa', arenal: 'El puente del Arenal une las dos orillas, que se miran de otra manera', puented: 'El puente de Deusto se abre, se cierra y saluda', puentev: 'El Puente Vizcaya cruza la ría sin tocarla', tranvia: 'El tranvía eléctrico sale sin caballos y vuelve sin ellos', aceria: 'La acería echa a andar y las ventanas de Sestao, a temblar', astillero: 'El astillero bota su primer barco, y flota', estadio: 'San Mamés abre las puertas y se llena de entrenadores',
  parque: 'Abre el parque: tres bancos, dos patos y un cartel de prohibido', bloque: 'El primer bloque de pisos ya tiene ropa tendida', pisos: 'Donde cabían veinte caben sesenta y seis, y un toldo verde', torre: 'La torre tiene catorce pisos y el ascensor se para en trece', oficinas: 'La torre de oficinas abre y nadie encuentra la entrada', universidad: 'La universidad abre y ya hay una asamblea', tecno: 'El parque tecnológico tiene césped, y el césped tiene contraseña', aero: 'Despega el primer avión. Aterriza, que era lo difícil', refineria: 'Se enciende la antorcha de la refinería y nadie vuelve a ver las estrellas', salve: 'El puente de La Salve cruza la ría por arriba, sin pedir permiso', depura: 'La ría pasa por el filtro. El filtro pide un aumento', metro: 'El metro llega a su hora y la gente no sabe de qué hablar', guggen: 'El museo de titanio abre. Nadie está seguro de por dónde' };
function acabada(P, k, s, n, c) { if (!P.m[`1${k}`] && PRIMERA[k]) { P.m[`1${k}`] = P.dia; hecho(P, PRIMERA[k], O[k] || ['banco', 'teatro', 'estacion'].includes(k) ? 4 : 2, [s.x, s.y], 'inventado', c?.priv ? 'La ha pagado una compañía, no la villa: en los últimos años ha entrado capital y quería sitio.' : ''); archiva(P, recorteDeObra(P, k)); aviso(P, `${PRIMERA[k]}.`, 'bien'); } else if (O[k]) aviso(P, `${pieza(k).nombre}: obra terminada.`, 'bien'); void n; }
export const CABE_MUELLE = 14000;
function mineral(P) {
  const s = estado(P), S = P.stock, para = P.efectos.some((e) => e.k === 'huelga' && e.hasta > P.dia) ? 0 : 1, M = mercado(P), saca = (s.cortas * O.corta.t * M.veta * (1 + nivel(P, 'encartaciones') * 0.06) * s.plantilla * s.interes * para) / MES; P.saca = saca * MES; S.mina = Math.min(20000, S.mina + saca);
  const baja = Math.min(S.mina, (s.lleva * Math.max(0.25, s.plantilla) * para) / MES, CABE_MUELLE - S.muelle); S.mina -= baja; S.muelle += baja; P.baja = baja * MES;
  if (s.hornos) { const mios = Object.values(P.hornos).filter((h) => h.n && !h.priv).length, come = Math.min(S.muelle, (s.hornos * O.horno.come * para) / MES); S.muelle -= come; P.fundido = (P.fundido ?? 0) + come; P.fundidoMio = (P.fundidoMio ?? 0) + (come * mios) / s.hornos; }
  const total = P.L.largos.ria.at(-1), grande = !!P.lineas.hierro?.n;
  for (const [id, q] of Object.entries(P.muelles)) { if (!q.n) continue; const mios = P.barcos.filter((b) => b.c === id && b.f !== 'va'); if (mios.length < (q.n > 1 ? 3 : 2) && S.muelle > 250 + mios.length * 700 && !mios.some((b) => b.s < 260)) P.barcos.push({ id: P.sig++, c: id, f: 'viene', s: 0, q: 0, cap: (q.n > 1 ? 1100 : 420) * (grande ? 2 : 1) * (0.85 + azar(P) * 0.3), v: q.n > 1 ? 1 : 0 }); }
  for (const b of P.barcos) {
    const i = P.L.muelles.findIndex((q) => q.id === b.c), meta = total - Math.abs(i - 1) * 46;
    if (b.f === 'viene') { if (b.para > 0) { b.para--; continue; } const delante = P.barcos.some((o) => o !== b && o.c === b.c && (o.f === 'carga' || (o.f === 'viene' && o.s > b.s))), tope = delante ? meta - 420 - (P.barcos.filter((o) => o !== b && o.f === 'viene' && o.s > b.s).length % 5) * 90 : meta; b.s = Math.min(tope, b.s + 230);
      if (!grande && !b.pasa && b.s > total * 0.42) { b.pasa = 1; const m = fecha(P.dia).m, r = azar(P); if (r < (m > 10 || m < 4 ? 0.055 : 0.018)) { b.para = 18; P.m.varados = (P.m.varados ?? 0) + 1; if (P.m.varados < 4 || P.m.varados % 6 === 0) aviso(P, 'Un barco se ha quedado en la barra de Portugalete. Espera a la marea con cara de entenderla.', 'mal'); if (P.m.varados === 1) hecho(P, 'Un vapor encalla en la barra y pide perdón a la arena', 3, P.L.hierro.z, 'basado'); } }
      if (b.s >= meta - 1) b.f = 'carga';
    } else if (b.f === 'carga') { const t = Math.min(O.cargadero.t[P.muelles[b.c].n - 1], S.muelle, b.cap - b.q); S.muelle -= t; b.q += t; if (b.q >= b.cap - 1 || (t < 1 && b.q > b.cap * 0.6)) { b.f = 'va'; const d = b.q * P.tasas.arbitrio; P.din += d; P.mineral = (P.mineral ?? 0) + d; P.export += b.q; P.salido = (P.salido ?? 0) + b.q; P.barcosIdos++; if (P.barcosIdos === 1) { hecho(P, 'Sale el primer barco con mineral de Triano', 4, [P.L.muelles[1].x, P.L.muelles[1].y]); aviso(P, 'Sale el primer barco cargado. Se hunde lo justo.', 'bien'); } } }
    else b.s -= 260;
  }
  P.barcos = P.barcos.filter((b) => b.f !== 'va' || b.s > 0);
}
/** Con los años el vecino pide aceras, guardias y luz: la villa cuesta más por cabeza. */
const pide = (P) => 1 + Math.max(0, (Math.min(P.dia, FIN_D) - 3400) / 360) * 0.045;
const RENTAS = ['puentev', 'tranvia', 'aceria', 'astillero', 'estadio', 'aero', 'refineria', 'metro', 'guggen'];
/** Los cobros y pagos del mes, por líneas. */
export function cuentasDe(P, s) {
  const G = P.gente, M = mercado(P), C = caro(P), N = P.dia > FIN_D ? Math.min(1, Math.max(0, (anyo(P) - 1940) / 45)) : 0, U = P.dia > FIN_D ? Math.max(1, auge(P)) ** 0.8 : 1, t = P.pib, para = efecto(P, 'huelga') > 0 ? 0.3 : 1; let obras = 0; for (const k of RENTAS) { const q = P.lineas[k]; if (q?.n) obras += O[k].renta * q.n * (q.priv ? q.parte ?? 0 : 1) * (k === 'aceria' || k === 'astillero' ? M.acero * Math.max(0.3, s.plantilla) * para : 1); }
  const hac = 1 + efecto(P, 'hacienda'); return { consumos: hac * (G.casco + G.obrera * 0.7 + G.rica * 14) * P.tasas.consumos * 2.4 * (0.6 + 0.4 * C + Math.max(0, C - 1.8) * 0.5), mineral: P.mineral ?? 0, negocios: s.renta * U * Math.min(1, s.pob / 250), horno: ((P.fundidoMio ?? 0) / O.horno.come) * O.horno.renta * M.acero * U, obras: obras * U, industria: hac * ((t.s.hierro ?? 0) + (t.s.puerto ?? 0) + (t.s.comercio ?? 0) * (0.2 + N * 0.25)) / 12 * (0.014 + N * 0.024), barcos: libres(P) * 420 * M.flete * U, rutas: P.dineroMar ?? 0, astillero: cuentaAstillero(P), oro: custodia(P), interes: (P.credito * (0.045 + efecto(P, 'interes'))) / 12,
    gastos: -(s.mes + 60 + P.calles.length * 14 + s.pob * Math.min(1.5, s.pob / 2400) * (1 - 0.2 * Math.min(1, Math.max(0, (s.pob - 15000) / 20000))) * pide(P)) * C, sueldos: -nominas(P), normas: -costeNormas(P), leyes: -costeLeyes(P), cajas: -costeCajas(P), lineas: dineroL(P), orden: -costeOrden(P), tecnica: -costeTec(P), cupo: -cupo(P) * vezCupo(P), estatus: -costeEstatus(P) };
}
/** Lo que llega de fuera cada mes: respuestas, delegaciones, averías y noticias. */
function cuentaMundo(P) {
  for (const n of mesMundo(P, cuando)) { const c = CIUDADES[n.k ?? n.q?.k];
    if (n.que === 'carta') aviso(P, `Carta de ${c.nombre}.`, 'carta'); else if (n.que === 'viaje') { aviso(P, `Vuelve la delegación de ${c.nombre}. ${n.q.r}`, n.q.como === 'mal' ? 'mal' : 'bien'); hecho(P, `La delegación de ${c.nombre} ${{ bien: 'vuelve por la puerta grande', regular: 'vuelve, que ya es algo', mal: 'vuelve de noche y sin hacer ruido' }[n.q.como]}`, 3, null, 'inventado', n.q.r); }
    else if (n.que === 'averia') aviso(P, n.grave ? `${['boise', 'elko', 'bakersfield'].includes(n.k ?? n.q?.k) ? `Se pierde un barco con carga para ${c.nombre}, que no ha visto el mar en su vida.` : `Se pierde un barco en la ruta de ${c.nombre}.`} La tripulación está a salvo.${n.seguro ? ' El seguro paga y suspira.' : ' No había seguro.'}` : `Avería en la ruta de ${c.nombre}.${n.seguro ? ' Paga el seguro.' : ' Paga la villa.'}`, 'mal');
    else if (n.que === 'indiano') { aviso(P, `Vuelve un emigrante de ${c.nombre} con ${letra(n.v)} pesetas, un sombrero y un loro.`, 'bien'); hecho(P, `Un indiano vuelve de ${c.nombre} y quiere una casa con palmera`, 2, null, 'basado', 'La colonia de allí ha crecido, y alguno vuelve con lo ganado.'); }
    else { aviso(P, `${n.h.t}. ${n.si ? n.h.si : n.h.no}`, n.h.grave ? '' : n.si ? 'otro' : 'mal'); hecho(P, n.h.t, 4, null, n.h.tipo, `${n.h.x} ${n.si ? n.h.si : n.h.no}`.trim()); P.hechos.at(-1).mundo = n.h.id; archiva(P, recorteDeFuera(P, n.h, n.si)); }
  }
}
function mes(P) {
  P.brutoMar = P.mundo.rutas.reduce((t, r) => t + rinde(P, r).bruto, 0); cuentaMundo(P); const s = estado(P), G = P.gente, M = metas(P, s); for (const k of ['animo', 'salud', 'sospecha']) P[k] += (M[k] - P[k]) * (k === 'sospecha' ? 0.09 : 0.14);
  const gana = lim((P.animo - 22) / 50, 0, 1) * lim((P.salud - 15) / 45, 0, 1), falta = s.peones / 0.46 - G.obrera; for (const [k, tira] of [['casco', 1], ['obrera', s.peones ? lim(falta / 60, 0.1, 1) : 0.15], ['rica', G.obrera > 150 ? 0.7 : 0.25]]) { const l = s.cabe[k] - G[k]; G[k] = Math.max(0, l < 0 ? s.cabe[k] : G[k] + Math.min(l, Math.ceil(l * 0.42 * gana * tira))); if (P.animo < 26) G[k] = Math.floor(G[k] * 0.97); }
  const c = cuentasDe(P, s), sinMineral = Object.entries(c).reduce((t, [k, v]) => t + (k === 'mineral' ? 0 : v), 0); P.din += sinMineral; c.total = sinMineral + c.mineral; P.cuentas = c; mesOro(P); cerrarPib(P, s); P.mineral = P.fundido = P.fundidoMio = 0; tensar(P, s); capital(P, s); mesPrivado(P, s); mesPersonajes(P);
  const pasa = mesPais(P, (k, q) => { aviso(P, `${COMARCAS[k].nombre}: ${COMARCAS[k].pide[q.n - 1].toLowerCase()}. Terminado.`, 'bien'); hecho(P, `Bilbao acaba una obra en ${COMARCAS[k].nombre}: ${COMARCAS[k].pide[q.n - 1].toLowerCase()}`, 2, null, 'inventado', COMARCAS[k].da); }); if (pasa === 'voto') aviso(P, 'Elecciones. Un diputado amigo pierde el escaño y, por el mismo precio, la amistad.', 'mal');
  if (P.din < 0 && !(P.m.deuda > P.dia)) { P.m.deuda = P.dia + 90; const d = Math.max(9000, redondo(-P.din + c.total * -2)); P.din += d; P.sospecha = lim(P.sospecha + 6); P.inv.clima = lim(P.inv.clima - 4); aviso(P, `La caja está vacía. Un banquero de Santander presta ${letra(d)} pesetas y pregunta demasiado.`, 'mal'); P.m.deudas = (P.m.deudas ?? 0) + 1; }
  if (P.enc > 12 && P.din > 0 && P.din < -c.gastos * 3 && c.total < -c.gastos * 0.06 && !(P.m.justo > P.dia)) { P.m.justo = P.dia + 1440; aviso(P, `Se gasta casi todo lo que entra. ${P.tasas.consumos < 1.5 ? 'En «Cuentas» se pueden subir los consumos: protestarán, y habrá con qué.' : -c.sueldos - c.normas > -c.gastos * 0.08 ? 'Los sueldos del concejo y las normas de barrio pesan. Algo se puede quitar.' : 'Mejorar casas y abrir comercio da más que levantar otra calle.'}`, 'otro'); }
  if (P.m.concierto && !P.m.cajallena && P.din > 60000 + P.pib.t * 0.2) { P.m.cajallena = P.dia; aviso(P, 'Madrid ha visto lo llena que está la caja y sube el cupo. El dinero quieto hace mucho ruido.', 'mal'); }
  const e = activos(P)[0], cu = e?.senal && hay(P, e.senal) ? precio(P, e.senal, e.senal) : 0; // si uno se queda sin blanca a medio encargo, alguien adelanta dinero: una vez y con sonrisa
  if (cu && cu < 60000 && P.dia - (P.m.encDia ?? 0) > 240 && P.din < cu && P.m.adelanto !== e.id) { P.m.adelanto = e.id; const d = Math.round((cu * 0.7) / 100) * 100; P.din += d; P.sospecha = lim(P.sospecha + 3); aviso(P, `Una casa inglesa adelanta ${letra(d)} pesetas para esto: ${e.t}. Sonríe al firmar.`, 'bien'); }
  P.serie.push([P.dia, Math.round(s.pob), Math.round(P.din), Math.round(P.export), Math.round(P.animo), Math.round(P.salud), Math.round(P.tension), Math.round(P.sospecha), Math.round(P.inv.clima), Math.round(P.infl), Math.round(s.paro * 1000) / 10, Math.round(P.pib.t / 1000), Math.round((P.tasas.jornal / digno(P)) * 100)]); P.efectos = P.efectos.filter((q) => q.hasta > P.dia); mesRecado(P, s);
  if (s.pob > 25 && azar(P) < 0.26) aviso(P, `«${voz(P, s, azar(P))}»`, 'voz');
  editar(P); mesCorreo(P); mirarOro(P); mesTrabajo(P); mesConcejo(P); mesGrupos(P); mesUrgencias(P, estado(P)); mesEmpresarios(P); mesOrden(P, s); mesTecnica(P, s); mesTransporte(P); mesRiada(P); mesHistorias(P); mesEstatus(P); mirarSucesos(P);
  if (P.dia > FIN_D) { nace(P); const d = digno(P); if (P.m.digno) P.tasas.jornal = Math.round(lim(P.tasas.jornal * (d / P.m.digno), 1.75, JORNAL * auge(P) ** 0.5) * 1000) / 1000; P.m.digno = d; } // desde 1936 los jornales siguen a lo que se produce: lo firman los convenios
}

// ---- encargos ----
/** Los encargos a la vista: uno al principio; cuando la villa anda sola, dos; y si alguno se atasca más de año y medio, otro más, hasta cuatro. */
/** Desde 1936, lo que ya no viene a cuento deja de pedirse: lo de antes, a los cuatro años; lo nuevo, a los quince. */
const caduca = (P, e) => P.dia > FIN_D && P.enc > 7 && P.dia > ((e.desde?.[0] ?? 1876) < 1936 ? FIN_D + 1440 : cuando(...e.desde) + 5400);
export function activos(P) { let n = P.enc < 7 ? 1 : 2; const r = []; for (const e of ENCARGOS) { if (P.hechosE[e.id] || (e.desde && P.dia < cuando(...e.desde)) || caduca(P, e)) continue; r.push(e); if (P.enc >= 7 && P.dia - (P.vistos[e.id] ?? P.dia) > 540) n = Math.min(4, n + 1); if (r.length >= n) break; } return r; }
/** Cuando uno se cumple, se cobra y se abre lo siguiente. */
function encargo(P) { if (P.dia > DEUSTO && !P.barrios.includes('deusto')) desbloquea(P, 'deusto'); if (P.dia > DEUSTO + 2000 && !hay(P, 'puented')) desbloquea(P, 'puented'); if (P.dia > FIN_D) moderno(P); if (P.dia === FIN_A) desbloquea(P, 'ensanche', 'abando', 'portugalete', 'madrid'); for (const e of activos(P)) { P.vistos[e.id] ??= P.dia; if (e.va(P) < e.n) continue; P.hechosE[e.id] = P.dia; P.enc++; P.m.encDia = P.dia; const d = e.din ? redondo(e.din * (e.fijo ? 1 : 1)) : 0; P.din += d; if (e.infl) P.infl = lim(P.infl + e.infl); desbloquea(P, ...(e.abre ?? [])); aviso(P, `Encargo cumplido: ${e.t}.${d ? ` Entran ${letra(d)} pesetas.` : ''}`, 'bien'); P.m.nuevo = [...(P.m.nuevo || []), ...(e.abre ?? [])]; } }

// ---- decisiones ----
const vale = (v, P) => (typeof v === 'function' ? v(P) : v), cuanto = (P, v, fijo) => (!v ? 0 : fijo || Math.abs(v) <= 120 ? v : redondo(v * escala(P)));
/** El suceso en curso con sus cifras de hoy: lo que cuesta, lo que da y a qué afecta cada respuesta. */
const busca = (id) => [CARTA, TRAMPA, PELEA, SISA, PARO, RIADA, CAPITULO, ...SUCESOS_O, ...DECISIONES].find((q) => q.id === id) ?? SUCESOS.find((q) => q.id === id);
export function suceso(P, s = P.decision && busca(P.decision.id)) {
  if (!s) return null; return { ...s, de: vale(s.de, P), titulo: vale(s.titulo, P), texto: vale(s.texto, P), porque: vale(s.porque, P) ?? '', op: vale(s.op, P).map((o) => {
    const e = vale(o.ef, P) ?? {}, cuesta = cuanto(P, vale(o.cuesta, P), o.fijo), din = cuanto(P, e.din, o.fijo), dura = e.dura ?? [], ch = [], mete = (k, v, m = 0) => v && ch.push({ k, v, ...(m ? { m } : {}) }); mete('din', din - cuesta); for (const k of ['animo', 'salud', 'sospecha', 'tension', 'clima', 'infl']) mete(k, k === 'infl' ? (e.infl ?? 0) - (o.infl ?? 0) : e[k]); mete('inv', e.inv ? redondo(P.pib.t * e.inv) : 0); for (const [k, v, m] of dura) mete(k, v, m); for (const [k, v] of Object.entries(e.rel ?? {})) mete(`rel:${k}`, v); for (const [k, v] of Object.entries(e.est ?? {})) mete(`est:${k}`, v); if (e.arbitrio) mete('arbitrio', e.arbitrio); if (e.jornal) mete('jornal', e.jornal);
    const no = cuesta > 0 && cuesta > P.din ? 'No llega el dinero.' : (o.infl ?? 0) > P.infl ? `Falta influencia (${Math.ceil(o.infl - P.infl)}). Se gana ayudando a comarcas y prestando al Estado.` : vale(o.no, P) || ''; return { t: vale(o.t, P), n: vale(o.n, P) || (ch.length ? '' : 'Todo sigue como estaba.'), d: vale(o.d, P), cuesta, din, chips: ch, no, ef: e, infl: o.infl ?? 0 };
  }) };
}
/** Cómo estaba la villa al cerrar una etapa: el número extraordinario cuenta aquel día, se lea cuando se lea. */
function cierra(P, n) { const w = parteDe(P); P.m[`fin${n}`] = P.dia; (P.cierres ??= {})[n] = { dia: P.dia, pob: poblacion(P), exp: P.export, ed: Object.keys(P.casas).length, parte: w.parte, rel: w.rel, animo: P.animo, rotas: P.m.rotas ?? 0, bien: P.m.cumplidas ?? 0, fama: P.oro?.fama ?? 0 }; }
export function elegir(P, i) {
  const s = suceso(P), o = s?.op[i]; if (!o) return null; if (o.no) return { no: o.no }; const rec = recorta(P, s, i, o); P.decision = null; P.ultimo = P.dia; const e = o.ef; P.din += o.din - o.cuesta; P.gastado = (P.gastado ?? 0) + o.cuesta * 0.5; if (e.est) mueve(P, e.est); if (e.hace) e.hace(P);
  for (const k of ['animo', 'salud', 'sospecha', 'tension']) if (e[k]) P[k] = lim(P[k] + e[k]); if (e.clima) P.inv.clima = lim(P.inv.clima + e.clima); P.infl = lim(P.infl + (e.infl ?? 0) - o.infl, 0, 120); if (e.inv) { const v = P.pib.t * e.inv; P.inv.bolsa = Math.max(0, P.inv.bolsa + v); P.inv.loc = Math.max(0, P.inv.loc + v); }
  for (const [k, v, meses] of e.dura ?? []) P.efectos.push({ k, v, hasta: P.dia + meses * MES }); for (const [k, v] of Object.entries(e.rel ?? {})) P.comarcas[k].rel = lim(P.comarcas[k].rel + v); if (e.jornal) P.tasas.jornal = Math.min(JORNAL * Math.max(1, auge(P)) ** 0.5, Math.round((P.tasas.jornal + e.jornal) * 100) / 100); if (e.arbitrio) P.tasas.arbitrio = lim(Math.round((P.tasas.arbitrio + e.arbitrio) * 100) / 100, 0.1, 1.5); if (e.abre) desbloquea(P, ...e.abre); if (e.marca) P.m[e.marca] = P.dia;
  hecho(P, o.d ?? s.titulo, s.peso ?? 3, null, s.tipo, s.porque); P.hechos.at(-1).s = s.titulo; archiva(P, rec); if (s.id === 'huelga') P.m.fin = 1; if (s.fin) cierra(P, s.fin); return { d: o.d, fin: s.fin };
}
const JORNAL = 9;
export function ajustar(P, k, d) { const T = { arbitrio: [0.1, 1.5], consumos: [0, 3], jornal: [1.75, P.dia > FIN_D ? JORNAL * auge(P) ** 0.5 : JORNAL] }[k]; if (T) P.tasas[k] = Math.round(lim(P.tasas[k] + d, ...T) * 100) / 100; }
void ley;
