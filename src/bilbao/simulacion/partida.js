// Las reglas de Bilbao. Un paso es un día; los meses tienen treinta para que las cuentas salgan. No sabe nada de dibujos.
import { INICIO } from './datos.js';
import { EDIFICIOS as E, OBRAS as O, pieza } from './catalogo.js';
import { BARRIOS } from './plano.js';
import { ENCARGOS } from './encargos.js';
import { mirarSucesos, SUCESOS } from './sucesos.js';
import { editar } from './prensa.js';
import { voz } from './vecinos.js';

export const MES = 30, ANYO = 360, lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const fecha = (d) => { const n = INICIO.anyo * 12 + INICIO.mes - 1 + Math.floor(d / MES); return { a: Math.floor(n / 12), m: (n % 12) + 1, d: (Math.floor(d) % MES) + 1 }; };
/** Día de la partida en que cae una fecha. */
export const cuando = (a, m = 1, d = 1) => ((a - INICIO.anyo) * 12 + m - INICIO.mes) * MES + d - 1;
export const FIN = cuando(INICIO.cierre.anyo, INICIO.cierre.mes, 13);
const VERSION = 1;

/** Azar con semilla; el número en curso se guarda con la partida. */
export const azar = (P) => { P.az = (Math.imul(P.az, 1664525) + 1013904223) >>> 0; let t = P.az ^ (P.az >>> 15); t = Math.imul(t, 0x2c1b3c6d); t ^= t >>> 12; return (t >>> 0) / 4294967296; };

export function crear(L, { semilla = 1 } = {}) {
  const P = { v: VERSION, semilla, az: (semilla * 7919 + 17) >>> 0 || 1, dia: 0, din: INICIO.dinero, animo: 58, salud: 60, sospecha: 22, tasas: { arbitrio: 0.5, consumos: 1, jornal: 2.5 }, casas: {}, minas: {}, muelles: {}, hornos: {}, lineas: {}, calles: ['casco0'], barrios: ['casco'], abre: ['casa'],
    gente: { casco: 0, obrera: 0, rica: 0 }, stock: { mina: 0, muelle: 0 }, barcos: [], sig: 1, export: 0, barcosIdos: 0, m: {}, enc: 0, decision: null, ultimo: 0, hechos: [], ed: [], avisos: [], cambios: [], cuentas: null, serie: [], efectos: [] };
  P.L = L; return P;
}
export const guardar = (P) => { const { L, avisos, cambios, ...q } = P; void L; void avisos; void cambios; return JSON.stringify(q); };
export function cargar(t, L) { const q = JSON.parse(t); if (q?.v !== VERSION || !q.casas || !Array.isArray(q.calles)) throw new Error('La partida es de otra versión.'); return Object.assign(q, { L, avisos: [], cambios: [] }); }

export const aviso = (P, t, c = '') => { P.avisos.push({ t, c }); if (P.avisos.length > 30) P.avisos.shift(); };
export const hecho = (P, t, peso = 1, sitio = null, tipo = 'inventado') => P.hechos.push({ dia: P.dia, t, peso, sitio, tipo, n: P.hechos.length });
export const hay = (P, k) => P.abre.includes(k);
export const desbloquea = (P, ...l) => { for (const k of l) if (BARRIOS[k]) { if (!P.barrios.includes(k)) { P.barrios.push(k); P.calles.push(`${k}0`); P.cambios.push('calles'); } } else if (!hay(P, k)) P.abre.push(k); };
export const casas = (P, k = null) => Object.entries(P.casas).filter(([, c]) => !k || c.k === k);
const hechas = (P, k) => casas(P, k).filter(([, c]) => c.q <= 0).length;
export const cuantas = hechas;
export const poblacion = (P) => P.gente.casco + P.gente.obrera + P.gente.rica;

/** Cómo está todo ahora mismo. Se calcula, no se guarda. */
export function estado(P) {
  const cabe = { casco: 0, obrera: 0, rica: 0 }, sirve = {}; let agua = 40, lleva = 0, peones = 0, mes = 0, renta = 0, vejez = 0, viejas = 0, viv = 0, camas = 0;
  for (const [, c] of casas(P)) { if (c.q > 0) continue; const e = E[c.k]; if (e.cabe) { cabe[e.clase] += e.cabe; viv++; if (c.viejo) viejas++; if (c.k === 'barracon') camas += e.cabe; } agua += e.agua ?? 0; lleva += e.lleva ?? 0; peones += e.peones ?? 0; mes += e.mes ?? 0; renta += e.renta ?? 0; vejez += e.vejez ?? 0; if (e.sirve) sirve[c.k] = (sirve[c.k] ?? 0) + e.sirve; }
  const pob = poblacion(P), listas = (l) => Object.values(l).filter((q) => q.n > 0), cortas = listas(P.minas).reduce((s, q) => s + q.n, 0); peones += cortas * O.corta.peones; for (const q of listas(P.muelles)) peones += O.cargadero.peones[q.n - 1]; for (const k of ['tren', 'aereo']) if (P.lineas[k]?.n) { lleva += O[k].lleva; peones += O[k].peones; }
  const hornos = listas(P.hornos).length; peones += hornos * O.horno.peones; const brazos = P.gente.obrera * 0.46, plantilla = peones ? Math.min(1, brazos / peones) : 0, paro = brazos ? Math.max(0, 1 - peones / brazos) : 0;
  const { arbitrio: a, jornal: j, consumos } = P.tasas, interes = lim(1.16 - 0.46 * a ** 1.6 - (j - 2.5) * 0.16, 0.15, 1.15), cub = (k) => (pob ? Math.min(1, (sirve[k] ?? 0) / pob) : 0);
  const humo = lim(hornos * 24 + cortas * 1.6 + (P.lineas.tren?.n ? 4 : 0) + listas(P.muelles).length * 1.5);
  return { cabe, agua: pob ? Math.min(1, agua / pob) : 1, aguaTotal: agua, lleva, peones, brazos, plantilla, paro, mes, renta, vejez: lim(Math.min(vejez, 44) + (viv ? (viejas / viv) * 45 : 0)), viejas, viv, cortas, hornos, interes, humo, barracones: cabe.obrera ? camas / cabe.obrera : 0, cub, consumos, pob };
}
/** Los vecinos que Madrid espera encontrar en una villa tan antigua. */
export const esperado = (P) => 30 + 2300 * (P.dia / (165 * MES)) ** 1.35;
export const metas = (P, s = estado(P)) => {
  const ef = (k) => P.efectos.filter((e) => e.k === k && e.hasta > P.dia).reduce((t, e) => t + e.v, 0), obr = s.pob ? P.gente.obrera / s.pob : 0, exp = esperado(P);
  return { animo: lim(50 + (s.agua - 0.7) * 34 - (P.tasas.consumos - 1) * 13 + (P.tasas.jornal - 2.5) * 20 * obr + s.cub('taberna') * 6 + s.cub('mercado') * 7 + s.cub('iglesia') * 5 + s.cub('escuela') * 7 - s.barracones * 16 - s.paro * 14 - s.humo * 0.16 + ef('animo')),
    salud: lim(48 + (s.agua - 0.5) * 36 + s.cub('lavadero') * 11 + s.cub('hospital') * 18 - s.barracones * 18 - s.humo * 0.3 + ef('salud')), sospecha: lim(46 + 62 * Math.max(-0.35, (exp - s.pob) / exp) + Math.min(18, (P.baja ?? 0) / 900) - s.vejez * 0.42 + ef('sospecha')) };
};

// ---- levantar ----
export const cuadrillas = (P) => 3 + (hechas(P, 'ayuntamiento') ? 2 : 0);
/** Lo que cuesta. En cuesta arriba, la zanja se cobra. */
export function precio(P, k, sitio) { if (k === 'calle') return 900 + 350 * (P.calles.length - 1); const e = E[k]; if (!e) { const o = O[k], q = (P[o.sitio === 'linea' ? 'lineas' : o.sitio] ?? {})[sitio] ?? { n: 0 }; return o.p[Math.min(o.p.length - 1, q.n)]; } const p = P.L.solares.get(+sitio); return Math.round((e.p * (1 + (p ? Math.max(0, p.alto - p.bajo - 1.5) * 0.045 : 0))) / 10) * 10; }
/** Por qué no se puede, o nada si se puede. */
export function impide(P, k, sitio) {
  if (k === 'calle') { const c = P.L.calles.find((q) => q.id === sitio); if (!c || c.cose) return 'Ahí no va ninguna calle.'; if (!P.barrios.includes(c.b)) return 'Ese barrio todavía no toca.'; if (P.calles.includes(c.id)) return 'Esa calle ya está abierta.'; return precio(P, k) > P.din ? 'No hay dinero para tanto adoquín.' : ''; }
  if (!hay(P, k)) return 'Todavía no se puede.'; const e = E[k];
  if (e) { const p = P.L.solares.get(+sitio); if (!p) return 'Eso no es un solar.'; if (!P.calles.includes(p.calle)) return 'No hay calle. Primero, la calle.'; if (P.casas[p.id]) return 'Ahí ya hay algo.'; if (e.en && !e.en.includes(p.b)) return `Eso va en ${e.en.map((b) => BARRIOS[b].nombre).join(' o ')}.`; if (e.t !== p.t) return e.t ? 'Necesita un solar grande.' : 'Ese solar es grande: guárdelo para algo serio.'; if (e.uno && casas(P, k).length) return 'Con uno basta.'; }
  else { const o = O[k], l = P[o.sitio === 'linea' ? 'lineas' : o.sitio], q = l[sitio]; if (o.sitio !== 'linea' && !P.L[o.sitio].some((s) => s.id === sitio)) return 'Ahí no va.'; if (o.sitio === 'linea' && sitio !== k) return 'Ahí no va.'; if (q?.q > 0) return 'Ya hay obra.'; if ((q?.n ?? 0) >= o.p.length) return 'No da más de sí.'; if (k === 'cargadero' && q?.n && !hay(P, 'cargadero2')) return 'De momento, de madera.'; }
  return precio(P, k, sitio) > P.din ? 'No llega el dinero.' : '';
}
export function construir(P, k, sitio) {
  const no = impide(P, k, sitio); if (no) return no; P.din -= precio(P, k, sitio); P.cambios.push(sitio);
  if (k === 'calle') { P.calles.push(sitio); P.cambios.push('calles'); const c = P.L.calles.find((q) => q.id === sitio); hecho(P, `Ya hay calle: ${c.nombre}`, 1, [(c.a[0] + c.z[0]) / 2, (c.a[1] + c.z[1]) / 2]); return ''; }
  if (E[k]) P.casas[+sitio] = { k, q: E[k].d, viejo: 0 }; else { const o = O[k], l = P[o.sitio === 'linea' ? 'lineas' : o.sitio], a = l[sitio] ?? { n: 0 }; l[sitio] = { k, n: a.n, q: o.d[a.n], de: o.d[a.n] }; } return '';
}
export const PATINA = 160;
/** Desconchones, musgo y una fecha antigua en el dintel. */
export function envejecer(P, id) { const c = P.casas[id]; if (!c || c.q > 0 || !E[c.k].cabe) return 'Eso no se puede envejecer.'; if (c.viejo) return 'Más vieja ya no puede ser.'; if (P.din < PATINA) return 'Ni para musgo.'; P.din -= PATINA; c.viejo = 1; P.cambios.push(id); return ''; }
export function derribar(P, id) { const c = P.casas[id]; if (!c) return 'Ahí no hay nada.'; const e = E[c.k]; delete P.casas[id]; P.cambios.push(id); if (e.cabe && c.q <= 0) { P.gente[e.clase] = Math.min(P.gente[e.clase], estado(P).cabe[e.clase]); P.animo = lim(P.animo - 3); } return ''; }

// ---- cada día ----
export function pasarDia(P) {
  if (P.decision) return; P.dia++; obras(P); mineral(P); if (P.dia % MES === 0) mes(P); encargo(P);
}
function obras(P) {
  let n = cuadrillas(P); for (const [id, c] of casas(P)) if (c.q > 0 && n > 0) { n--; if (--c.q <= 0) { P.cambios.push(+id); acabada(P, c.k, P.L.solares.get(+id)); } }
  for (const l of ['minas', 'muelles', 'hornos', 'lineas']) for (const [id, q] of Object.entries(P[l])) if (q.q > 0 && --q.q <= 0) { q.n++; P.cambios.push(id); const s = P.L[l]?.find?.((w) => w.id === id) ?? { x: P.L.tolva[0], y: P.L.tolva[1] }; acabada(P, q.k, id === 'hierro' ? { x: P.L.hierro.a[0], y: P.L.hierro.a[1] } : s, q.n); }
}
const PRIMERA = { iglesia: 'Se inaugura la iglesia, con goteras de origen', fuente: 'Hay agua: se acabó ir a la ría con cubo y con miedo', taberna: 'Abre la primera taberna; cierra la segunda conversación', mercado: 'El mercado abre con bacalao y con prisa', ayuntamiento: 'La villa tiene casas consistoriales, y el balcón aguanta', escuela: 'La escuela abre: los niños protestan por escrito', hospital: 'Abre el hospital', cuadra: 'Los bueyes toman posesión del camino', corta: 'Se abre la primera mina en Triano', cargadero: 'Luchana ya tiene cargadero', tren: 'El tren baja del monte lleno de mineral', aereo: 'El mineral baja volando y nadie sabe mirar a otra parte', hierro: 'El Muelle de Hierro doma la barra', horno: 'Se enciende el primer alto horno', villa: 'Primera villa en Las Arenas, con vistas al trabajo de los demás', lavadero: 'Abre el lavadero: las noticias salen limpias' };
function acabada(P, k, s) { if (!P.m[`1${k}`] && PRIMERA[k]) { P.m[`1${k}`] = 1; hecho(P, PRIMERA[k], O[k] ? 4 : 2, [s.x, s.y]); aviso(P, `${PRIMERA[k]}.`, 'bien'); } else if (O[k]) aviso(P, `${pieza(k).nombre}: obra terminada.`, 'bien'); }
export const CABE_MUELLE = 14000;
function mineral(P) {
  const s = estado(P), S = P.stock, para = P.efectos.some((e) => e.k === 'huelga' && e.hasta > P.dia) ? 0 : 1, saca = (s.cortas * O.corta.t * s.plantilla * s.interes * para) / MES; P.saca = saca * MES; S.mina = Math.min(20000, S.mina + saca);
  const baja = Math.min(S.mina, (s.lleva * Math.max(0.25, s.plantilla) * para) / MES, CABE_MUELLE - S.muelle); S.mina -= baja; S.muelle += baja; P.baja = baja * MES;
  if (s.hornos) { const come = Math.min(S.muelle, (s.hornos * O.horno.come * para) / MES); S.muelle -= come; P.fundido = (P.fundido ?? 0) + come; }
  const total = P.L.largos.ria.at(-1), grande = !!P.lineas.hierro?.n;
  for (const [id, q] of Object.entries(P.muelles)) { if (!q.n) continue; const mios = P.barcos.filter((b) => b.c === id && b.f !== 'va'); if (mios.length < (q.n > 1 ? 3 : 2) && S.muelle > 250 + mios.length * 700 && !mios.some((b) => b.s < 260)) P.barcos.push({ id: P.sig++, c: id, f: 'viene', s: 0, q: 0, cap: (q.n > 1 ? 1100 : 420) * (grande ? 2 : 1) * (0.85 + azar(P) * 0.3), v: q.n > 1 ? 1 : 0 }); }
  for (const b of P.barcos) {
    const i = P.L.muelles.findIndex((q) => q.id === b.c), meta = total - Math.abs(i - 1) * 46 - (i > 1 ? 0 : 0);
    if (b.f === 'viene') { if (b.para > 0) { b.para--; continue; } const delante = P.barcos.some((o) => o !== b && o.c === b.c && (o.f === 'carga' || (o.f === 'viene' && o.s > b.s))), tope = delante ? meta - 420 - (P.barcos.filter((o) => o !== b && o.f === 'viene' && o.s > b.s).length % 5) * 90 : meta; b.s = Math.min(tope, b.s + 230);
      if (!grande && !b.pasa && b.s > total * 0.42) { b.pasa = 1; const m = fecha(P.dia).m, r = azar(P); if (r < (m > 10 || m < 4 ? 0.055 : 0.018)) { b.para = 18; P.m.varados = (P.m.varados ?? 0) + 1; aviso(P, 'Un barco se ha quedado en la barra de Portugalete. Espera a la marea con cara de entenderla.', 'mal'); if (P.m.varados === 1) hecho(P, 'Un vapor encalla en la barra y pide perdón a la arena', 3, P.L.hierro.z, 'basado'); } }
      if (b.s >= meta - 1) b.f = 'carga';
    } else if (b.f === 'carga') { const t = Math.min(O.cargadero.t[P.muelles[b.c].n - 1], S.muelle, b.cap - b.q); S.muelle -= t; b.q += t; if (b.q >= b.cap - 1 || (t < 1 && b.q > b.cap * 0.6)) { b.f = 'va'; const d = b.q * P.tasas.arbitrio; P.din += d; P.mineral = (P.mineral ?? 0) + d; P.export += b.q; P.barcosIdos++; if (P.barcosIdos === 1) { hecho(P, 'Sale el primer barco con mineral de Triano', 4, [P.L.muelles[1].x, P.L.muelles[1].y]); aviso(P, 'Sale el primer barco cargado. Se hunde lo justo.', 'bien'); } } }
    else b.s -= 260;
  }
  P.barcos = P.barcos.filter((b) => b.f !== 'va' || b.s > 0);
}
function mes(P) {
  const s = estado(P), G = P.gente, M = metas(P, s); for (const k of ['animo', 'salud', 'sospecha']) P[k] += (M[k] - P[k]) * (k === 'sospecha' ? 0.09 : 0.14);
  const gana = lim((P.animo - 22) / 50, 0, 1) * lim((P.salud - 15) / 45, 0, 1), falta = s.peones / 0.46 - G.obrera; for (const [k, tira] of [['casco', 1], ['obrera', s.peones ? lim(falta / 60, 0.1, 1) : 0.15], ['rica', G.obrera > 150 ? 0.7 : 0.25]]) { const l = s.cabe[k] - G[k]; G[k] = Math.max(0, l < 0 ? s.cabe[k] : G[k] + Math.min(l, Math.ceil(l * 0.42 * gana * tira))); if (P.animo < 26) G[k] = Math.floor(G[k] * 0.97); }
  const c = { consumos: (G.casco + G.obrera * 0.7 + G.rica * 14) * P.tasas.consumos * 2.4, mineral: P.mineral ?? 0, negocios: s.renta * Math.min(1, s.pob / 250), horno: ((P.fundido ?? 0) / O.horno.come) * O.horno.renta, gastos: -s.mes - 60 - P.calles.length * 9 - s.pob * Math.min(1.1, s.pob / 2600) }; P.mineral = 0; P.fundido = 0;
  P.din += c.consumos + c.negocios + c.horno + c.gastos; c.total = c.consumos + c.mineral + c.negocios + c.horno + c.gastos; P.cuentas = c;
  if (P.din < 0 && !(P.m.deuda > P.dia)) { P.m.deuda = P.dia + 180; P.din += 9000; P.sospecha = lim(P.sospecha + 6); aviso(P, 'La caja está vacía. Un banquero de Santander presta 9.000 pesetas y pregunta demasiado.', 'mal'); }
  const e = ENCARGOS[P.enc], cu = e?.senal && hay(P, e.senal) ? precio(P, e.senal, e.senal) : 0; // si uno se queda sin blanca a medio encargo, alguien adelanta dinero: una vez y con sonrisa
  if (cu && P.dia - (P.m.encDia ?? 0) > 240 && P.din < cu && P.m.adelanto !== P.enc) { P.m.adelanto = P.enc; const d = Math.round((cu * 0.7) / 100) * 100; P.din += d; P.sospecha = lim(P.sospecha + 3); aviso(P, `Una casa inglesa adelanta ${d.toLocaleString('es-ES', { useGrouping: 'always' })} pesetas para esto: ${e.t}. Sonríe al firmar.`, 'bien'); }
  P.serie.push([P.dia, Math.round(s.pob), Math.round(P.din), Math.round(P.export)]); P.efectos = P.efectos.filter((e) => e.hasta > P.dia);
  if (s.pob > 25 && azar(P) < 0.3) aviso(P, `«${voz(P, s, azar(P))}»`, 'voz');
  editar(P); mirarSucesos(P);
}
/** El encargo en curso: cuando se cumple, se cobra y se abre lo siguiente. */
function encargo(P) { const e = ENCARGOS[P.enc]; if (!e || e.va(P) < e.n || (e.desde && P.dia < cuando(...e.desde))) return; P.enc++; P.m.encDia = P.dia; if (e.din) P.din += e.din; desbloquea(P, ...(e.abre ?? [])); aviso(P, `Encargo cumplido: ${e.t}.${e.din ? ` Entran ${e.din.toLocaleString('es-ES', { useGrouping: 'always' })} pesetas.` : ''}`, 'bien'); P.m.nuevo = e.abre ?? []; }

// ---- decisiones ----
export function elegir(P, i) {
  const s = P.decision && SUCESOS.find((q) => q.id === P.decision.id), o = s?.op[i]; if (!o) return null; if (o.cuesta && P.din < o.cuesta) return { no: 'No llega el dinero.' }; P.decision = null; P.ultimo = P.dia; if (o.cuesta) P.din -= o.cuesta;
  const e = o.ef ?? {}; if (e.din) P.din += e.din; for (const k of ['animo', 'salud', 'sospecha']) if (e[k]) P[k] = lim(P[k] + e[k]); for (const [k, v, meses] of e.dura ?? []) P.efectos.push({ k, v, hasta: P.dia + meses * MES }); if (e.jornal) P.tasas.jornal = Math.min(4, P.tasas.jornal + e.jornal); if (e.arbitrio) P.tasas.arbitrio = lim(P.tasas.arbitrio + e.arbitrio, 0.1, 1.5); if (e.abre) desbloquea(P, ...e.abre); if (e.marca) P.m[e.marca] = P.dia; hecho(P, o.d ?? s.titulo, s.peso ?? 3, null, s.tipo); if (s.fin) P.m.fin = 1; return { d: o.d };
}
export function ajustar(P, k, d) { const T = { arbitrio: [0.1, 1.5], consumos: [0, 3], jornal: [1.75, 4] }[k]; if (T) P.tasas[k] = Math.round(lim(P.tasas[k] + d, ...T) * 100) / 100; }
