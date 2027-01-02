// Las reglas de Berlín. Dos mitades con las mismas funciones: la que lleva el jugador y la que lleva la máquina. No sabe nada del dibujo.
// Tiempo: P.mes cuenta meses desde julio de 1945 (0). Un paso es una semana hasta 1950, media quincena hasta 1962 y un mes después.
import { abierta, abrirPlan, apunta, camino, estorba, PROPIA, proyecto, punta, quitar, rehace, tenderPropia } from './propias.js';
import { humorNormas, norma as deNorma } from './normas.js';
import { deGrupos, vivirGrupos } from './grupos.js';
import { latir } from './pulso.js';
import { gastoRonda, orden as deOrden, vivirOrden } from './orden.js';
import { animoUrgencias, vivirUrgencias } from './urgencias.js';
import { vivirCanje } from './canje.js';
import { deBarrio, vivirBarrios } from './barrios.js';
import { deRutas, vivirRutas } from './rutas.js';
import { responder, vivirLucha } from './lucha.js';
import { CASAS, EDIFICIOS as E, GENTE_BARRIO, GENTE_PERMISOS, LIMPIAR, PERMISOS, OESTE, ESTE } from './catalogo.js';
import { abrir, dado, limitar as lim, plano, vacia } from './ciudad.js';
import { cuando, fecha } from './tiempo.js';
import { CARTAS } from './cartas.js';
import { SUCESOS, AZAR } from './sucesos.js';
import { mandar, decidir, valora } from './rival.js';
import { nacerFamilias, vivirFamilias } from './familias.js';
import { unir, vivirUnida } from './union.js';
import { DESPUES } from './despues.js';
import { RAMAS, TRAMAS } from './ramas.js';
import { cargo as cargoDe, formar, intrigar, nombra, rival as rivalDe } from './gabinete.js';
import { factor, impide, precio, siguiente } from './mejoras.js';
import { SUCESOS2 } from './decadas.js';
import { costeMon, faltaMon, MONUMENTOS, rentaMon } from './monumentos.js';
import { vivirRecados } from './recados.js';
import { nacerPrensa, imprimir, apuntar } from './prensa.js';
import { acogida, cerrar, mandarEnfrente, nacerVecino, vivirEnfrente } from './enfrente.js';
import { TRAS } from './linde.js';
import { tratar, vivirEmpresarios } from './empresarios.js';
import { llegan } from './figuras.js';

const TODOS = [...SUCESOS, ...SUCESOS2, ...RAMAS, ...DESPUES, ...TRAS.filter((s) => s.mes !== undefined)], SUELTOS = [...AZAR, ...TRAMAS, ...TRAS.filter((s) => s.mes === undefined)];

export const VERSION = 4;
/** Las que se pueden abrir: la 3 no tenía empresarios ni hemeroteca, y se les hace sitio al vuelo. */
export const LEE = [3, 4];
export { cuando, fecha, SUCESOS };
const FRIO = [1.2, 1.1, 0.6, 0.2, 0.05, 0.04, 0.04, 0.04, 0.05, 0.25, 0.6, 1]; // de enero a diciembre
export const HABIL = [1, 0.58, 0, 0]; // lo que se puede usar: entero, a medio cerrar, derribado y solar
export const PLANES = { casas: { nombre: 'Techo', texto: 'Más ladrillo para casas. Las fábricas y las tiendas esperan.', de: 'casas nuevas' }, hierro: { nombre: 'Hierro', texto: 'Fábricas primero. Moscú aplaude; la cola, menos.', de: 'fábricas en marcha' }, pan: { nombre: 'Pan y medias', texto: 'Que haya algo detrás del mostrador. A Moscú le parece una frivolidad.', de: 'género en las tiendas' } };
export const ELECCIONES = [cuando(1946, 10, 20), cuando(1948, 12, 5), cuando(1950, 12, 3), cuando(1954, 12, 5), cuando(1958, 12), cuando(1963, 2), cuando(1967, 3), cuando(1971, 3), cuando(1975, 3), cuando(1979, 3), cuando(1981, 5), cuando(1985, 3), cuando(1989, 1)];

const lado = (k) => ({
  k, pob: k ? 260 : 320, tope: k ? 260 : 320, com: k ? 0.24 : 0.3, car: 0.15, mat: k ? 11 : 9, din: k ? 2 : 8, brig: 4, hilos: 2, ani: 46, pat: 50, lib: k ? 44 : 60, miedo: k ? 20 : 10, prd: 0.42, conf: 30, tasa: 20, turno: 1, foco: -1, cola: [],
  rep: k ? [35, 25, 40, 0] : null, plan: null, prog: null, rec: 0, dado: 0, obrado: 0, vig: 0, deuda: 0, fugas: 0, muertos: 0, mentira: 0, nivel: 20, s: { com: 0.85, cal: 0.9, tec: 0.1, agua: 1, tra: 0.6, bie: 0.05, ser: 0 }, cartas: {}, flujo: { in: {}, out: {} }, hechas: {}, tel: null, bonos: [], mandato: 0, vec: nacerVecino(),
});
/** La única calle que existe el primer día en cada mitad: Winterfeldtstraße y Brunnenstraße. */
export const INICIO = [373, 519];

export function crear(mapa, { lado: jug = OESTE, semilla = 1, bots = false } = {}) {
  const red = vacia(mapa), az = dado(semilla * 2654435 + 99); for (const id of INICIO) abrir(red, mapa, id);
  const P = { v: VERSION, semilla, lado: jug, bots, mes: 0, tic: 0, lados: [lado(OESTE), lado(ESTE)], ten: 18, bal: 0, des: 30, ref: 0, muro: 0, bloqueo: 0, unida: null, m: {}, mon: {}, ecos: [], vistos: {}, cola: [], decision: null, noticias: [], activos: [], serie: [], hitos: {}, caracter: (semilla * 7 + jug + 2) % 3, red, mapa, az, cambios: new Set(), avisos: [] };
  P.familias = nacerFamilias(P); formar(P); P.prensa = nacerPrensa(P); contar(P); return P;
}

// ---- cuentas de los solares ----
export const dueno = (P, p) => (P.unida ? 2 : p.l);
export const vale = (p) => (p.obra ? 0 : HABIL[p.d]);
export function contar(P) {
  const nuevo = () => ({ agua: 0, ladrillo: 0, tranvia: 0, casa: 0, buena: 0, empleo: 0, cab: 0, sal: 0, gus: 0, ale: 0, com: 0, ahorra: 0, car: 0, tie: 0, prod: 0, vig: 0, hil: 0, onda: 0, esc: 0, mes: 0, mano: 0, pat: 0, tur: 0, cap: 0, n: {}, dano: [0, 0, 0, 0], e: 0, obras: 0, permisos: [0, 0, 0, 0, 0], total: 0, barrios: {} });
  const A = [nuevo(), nuevo()];
  for (const p of P.red.parcelas.values()) {
    const a = A[p.l], x = E[p.k], v = vale(p); a.total++; a.dano[p.d]++; a.e += p.e; if (p.z) a.permisos[p.z]++;
    const b = (a.barrios[p.b] ??= [0, 0, 0]); b[0]++; if (p.d >= 2 && !p.obra) b[1]++; if (p.d < 2) b[2]++;
    if (p.obra) { a.obras++; continue; } if (p.d === 3 || !x) continue;
    const f = factor(p); if (x.casa) { a.casa += x.casa * v; a.buena += x.casa * v * (x.cali ?? 1); } if (x.empleo) a.empleo += x.empleo * (p.k === 'industria' ? f : 1); if (p.d) continue;
    a.agua += x.agua ?? 0; a.ladrillo += x.ladrillo ?? 0; a.tranvia += x.tranvia ?? 0;
    a.n[p.k] = (a.n[p.k] ?? 0) + 1; a.mes += x.mes ?? 0; a.car += (x.carbon ?? 0) * f; a.com += (x.comida ?? 0) * f; a.ahorra += (x.ahorra ?? 0) * f; a.tie += (x.tienda ?? 0) * f; a.vig += (x.vigila ?? 0) * f; a.hil += (x.hilos ?? 0) * f; a.onda += x.onda ?? 0; a.mano += (x.mano ?? 0) * f; a.pat += x.patron ?? 0; a.tur += x.turismo ?? 0; a.cap += x.capital ?? 0;
    if (x.cabezas) a.cab += x.serv * f; if (x.salud) a.sal += x.serv * f; if (x.gusto) a.gus += (x.serv ?? 6000) * f; if (x.alegria) a.ale += (x.serv ?? 16000) * x.alegria * f; if (x.prod) a.prod += x.empleo * f; if (x.escaparate && p.fr < 220) a.esc++;
  }
  P.A = A; return A;
}
export const sumar = (a, b) => { const r = {}; for (const k in a) r[k] = Array.isArray(a[k]) ? a[k].map((v, i) => v + b[k][i]) : typeof a[k] === 'object' ? Object.fromEntries([...new Set([...Object.keys(a[k]), ...Object.keys(b[k])])].map((i) => [i, k === 'barrios' ? [0, 1, 2].map((j) => (a[k][i]?.[j] ?? 0) + (b[k][i]?.[j] ?? 0)) : (a[k][i] ?? 0) + (b[k][i] ?? 0)])) : a[k] + b[k]; return r; };
export const mio = (P) => (P.unida ? P.unida : P.lados[P.lado]);
export const cuentas = (P, k) => (k === 2 ? sumar(P.A[0], P.A[1]) : P.A[k]);

// ---- órdenes: las mismas para el jugador y para la máquina ----
const toca = (P, p) => P.cambios.add(p.id);
export const coste = (P, k, p, l) => { const x = E[k]; let d = 0; const m = x.m ?? 0; if (l.k !== ESTE) { const falta = Math.max(0, m - l.mat); d = (x.d ?? 0) * Math.max(1, l.prd * 0.8) + (P.mes >= cuando(1948, 7) ? falta * 0.4 : 0); } if (l.pufo && d) d *= 1 + l.pufo / 160; return { m, d: Math.round(d * 10) / 10, h: (x.h ?? 1) + (p ? p.e * LIMPIAR.h : 0) }; };
export function abierto(P, k, l) { const x = E[k], a = fecha(P.mes).a; if (x.lado !== undefined && x.lado !== l.k && !(l.k === 2 && (x.lado === 2 || k === 'social'))) return false; return !(x.gente && l.tope < x.gente) && !(x.desde && a < x.desde) && !(x.hasta && a > x.hasta); }
export function puede(P, k, p, l) {
  if (!p) return 'Aquí no hay solar.';
  if (dueno(P, p) !== l.k) return 'Eso está al otro lado.';
  if (p.obra) return 'Ya hay obra.'; if (p.d < 2) return 'Ahí hay un edificio en pie.';
  if (E[k].solo) return 'Eso lo construye un inversor: dale permiso.'; if (!abierto(P, k, l)) return 'Todavía no se construye eso.';
  if (E[k].tope && (cuentas(P, l.k).n[k] ?? 0) >= E[k].tope) return 'Con las que hay, sobra.';
  const c = coste(P, k, p, l); if (l.k === ESTE || P.mes < cuando(1948, 7)) { if (l.mat < c.m) return `Faltan ladrillos: hacen falta ${c.m} y hay ${Math.floor(l.mat)}.`; }
  if (l.k !== ESTE && l.din < c.d) return P.mes < cuando(1948, 6, 20) ? 'No quedan cigarrillos para pagar.' : 'No hay dinero.'; return '';
}
export function construir(P, k, id, l) { const p = P.red.parcelas.get(id), n = puede(P, k, p, l); if (n) return n; const c = coste(P, k, p, l); l.mat = Math.max(0, l.mat - c.m); if (l.k !== ESTE) { gasta(l, 'Obras', c.d); l.obrado = (l.obrado ?? 0) + c.d; } p.obra = { k, h: c.h, t: c.h, q: 0 }; p.z = 0; p.m = 0; l.cola.push(id); toca(P, p); return ''; }
export function permiso(P, z, id, l) { const p = P.red.parcelas.get(id); if (!p || dueno(P, p) !== l.k || l.k === ESTE || p.obra || p.d < 2 || p.z === z) return false; if (z && !abierto(P, PERMISOS[z].k, l) && l.k !== 2) return false; p.z = z; toca(P, p); return true; }
/** Derribar deja escombro, y las cuadrillas lo quitan y apilan el ladrillo que sirve. */
export function derribar(P, id, l) { const p = P.red.parcelas.get(id); if (!p || dueno(P, p) !== l.k || p.obra || p.rf || p.d >= 2) return p?.rf ? 'Está en obras.' : 'Ahí no hay nada que derribar.'; if (E[p.k].casa) l.ani -= 0.15; p.d = 2; p.e = p.k === 'barracon' || p.k === 'huerto' ? 0.4 : 2; p.m = 1; p.z = 0; p.mj = 0; p.rf = 0; l.cola.push(id); toca(P, p); return ''; }

// ---- calles: el plano es de papel hasta que alguien las abre ----
export const costeCalle = (P, id, l) => { const Z = plano(P.mapa), t = Z.tramos.get(id), m = Math.max(1, Math.round((t.largo * t.tipo * (Z.deTramo.get(id).length ? 1 : 0.6)) / 90)) * (t.puente ? 2 : 1); return { m, d: l.k === ESTE ? 0 : Math.round(m * 1.5 * Math.max(1, l.prd * 0.7)) / 10 }; };
/** Por qué no se puede abrir una calle del plano, o ''. */
export function faltaCalle(P, id, l) {
  const t = plano(P.mapa).tramos.get(id); if (!t) return 'Ahí el plano no tiene calle.'; if (abierta(P.red, id)) return 'Esa calle ya existe.'; const e = estorba(P, id); if (e) return e; if (l.k !== 2 && t.l !== l.k) return 'Eso está al otro lado.'; if (!P.red.nodos.has(t.a) && !P.red.nodos.has(t.b)) return 'Tiene que salir de una calle que ya exista.';
  const c = costeCalle(P, id, l); return l.mat < c.m ? `Faltan ladrillos: hacen falta ${c.m} y hay ${Math.floor(l.mat)}.` : l.din < c.d ? 'No hay dinero.' : '';
}
export function abrirCalle(P, id, l) { const n = faltaCalle(P, id, l); if (n) return n; const c = costeCalle(P, id, l); l.mat -= c.m; if (c.d) { gasta(l, 'Calles', c.d); l.obrado = (l.obrado ?? 0) + c.d; } abrirPlan(P, id); l.calles = (l.calles ?? 0) + 1; contar(P); return ''; }
/** Las que se podrían abrir ahora mismo: las del plano que tocan una abierta. */
export function porAbrir(P, l) { const Z = plano(P.mapa), r = new Set(); for (const n of P.red.nodos.keys()) for (const id of Z.nodos.get(n)?.tramos ?? []) if (!abierta(P.red, id) && (l.k === 2 || Z.tramos.get(id).l === l.k)) r.add(id); return [...r]; }

/** Una calle fuera del plano, en la dirección que se quiera. */
export function trazarPropia(P, pares, tipo, l) { const Q = proyecto(P, pares, tipo, l); if (Q.no) return { no: Q.no }; l.mat -= Q.m; if (Q.d) { gasta(l, 'Calles', Q.d); l.obrado = (l.obrado ?? 0) + Q.d; } const r = tenderPropia(P, Q.trozos, tipo, l); l.calles = (l.calles ?? 0) + 1; l.propias = (l.propias ?? 0) + 1; contar(P); return r; }
export function quitarCalle(P, id, l) { const n = quitar(P, id, l); if (!n) contar(P); return n; }

/** Recuperar un monumento: un proyecto cada vez, y las cuadrillas le dan una parte de la jornada. */
export function recuperar(P, k, l) { const n = faltaMon(P, k, l); if (n) return n; const c = costeMon(P, k, l); l.mat -= c.m; if (c.d) { gasta(l, 'Monumentos', c.d); l.obrado = (l.obrado ?? 0) + c.d; } P.mon[k] = { h: c.h, t: c.h }; return ''; }
export function inaugurar(P, k, l) { if (P.mon[k] === 1) return; const M = MONUMENTOS[k]; P.mon[k] = 1; aplicar(P, l.k, M.e, M.nombre); noticia(P, l.k, `${M.nombre}: se quita la valla. ${l.k === ESTE ? 'Hay banda, discurso y otra banda para tapar el discurso.' : 'Hay cinta, tijeras y un señor que no suelta las tijeras.'}`, 'inventado', 3, { titulo: `${M.nombre}, otra vez en pie`, mon: k }); if (l.k === P.lado || l.k === 2) aviso(P, 'monumento', `${M.nombre} vuelve a estar en pie. En la realidad: ${M.real}`, { mon: k }); }
/** Entregar material a Moscú para cumplir el vagón pedido. */
export function entregar(P, l) { const T = l.tel; if (T?.id !== 'm-vagon') return 'Nadie ha pedido un vagón.'; const v = Math.min(Math.floor(l.mat), T.n - T.va); if (v < 1) return 'No hay nada que cargar.'; l.mat -= v; l.dado += v; T.va += v; return ''; }

/** Ampliar o modernizar: el edificio sigue abierto, a medias, hasta que acaban las cuadrillas. */
export function mejorar(P, id, l) { const p = P.red.parcelas.get(id); if (!p || dueno(P, p) !== l.k) return 'Eso está al otro lado.'; const n = impide(P, p, l); if (n) return n; const M = siguiente(p); l.mat -= M.m; const d = precio(P, M, l); if (d) gasta(l, 'Mejoras', d); p.rf = M.h; l.cola.push(id); toca(P, p); return ''; }
export const gana = (l, q, v) => { l.din += v; l.flujo.in[q] = (l.flujo.in[q] ?? 0) + v; };
export const gasta = (l, q, v) => { l.din -= v; l.flujo.out[q] = (l.flujo.out[q] ?? 0) + v; };

function acabar(P, p, l) {
  if (p.obra) { const o = p.obra; if (p.e) l.mat += p.e * LIMPIAR.da; p.k = o.k; p.obra = null; p.d = 0; p.e = 0; p.a = fecha(P.mes).a; p.mj = 0; p.rf = 0; l.hechas[o.k] = (l.hechas[o.k] ?? 0) + 1; (P.hizo ??= {})[`${l.k}${o.k}`] = p.b; } else if (p.m === 1) { p.d = 3; p.k = ''; p.mj = 0; p.e = 0; p.m = 0; }
  toca(P, p);
}
/** La mejor casa que se puede pagar hoy sin quedarse a cero: es lo que se levanta solo en el barrio señalado. */
export function casaDe(P, l) { for (const k of [...CASAS].reverse()) if (abierto(P, k, l)) { const c = coste(P, k, null, l); if ((l.mat >= c.m + 3 || (l.k !== ESTE && P.mes >= cuando(1948, 7))) && (l.k === ESTE || l.din >= c.d + 2)) return k; } return null; }
/** Las cuadrillas: primero el monumento a medias y lo que has pedido, en orden; lo que sobra va al barrio que tengas señalado. */
export function cuadrillas(P, l, dt) {
  let j = l.brig * dt * (P.mods?.obra ?? 1); const tope = 2.5 * dt; l.ocio = 0;
  for (const k in P.mon) if (P.mon[k] !== 1 && (l.k === 2 || MONUMENTOS[k].l === l.k)) { const v = Math.min(j * 0.4, tope, P.mon[k].h); P.mon[k].h -= v; j -= v; if (P.mon[k].h < 0.001) inaugurar(P, k, l); }
  const trabaja = (p) => {
    if (p.obra) { const v = Math.min(j, tope, p.obra.h); p.obra.h -= v; j -= v; if (p.obra.h < 0.001) { acabar(P, p, l); return true; } return false; }
    if (p.rf) { const v = Math.min(j, tope, p.rf); p.rf -= v; j -= v; if (p.rf < 0.001) { p.rf = 0; p.mj = (p.mj ?? 0) + 1; l.hechas.mejoras = (l.hechas.mejoras ?? 0) + 1; toca(P, p); return true; } return false; }
    if (p.m === 1) { const v = Math.min(j, tope, p.e); p.e -= v; j -= v; l.mat += v * LIMPIAR.da; if (p.e < 0.001) { acabar(P, p, l); return true; } return false; }
    return true;
  };
  const queda = []; for (const id of l.cola) { const p = P.red.parcelas.get(id); if (!p || (!p.obra && !p.m && !p.rf)) continue; if (j <= 0.0001 || !trabaja(p)) queda.push(id); } l.cola = queda;
  if (j > 0.5 * dt && l.foco >= 0) { // el barrio señalado se va llenando de casas mientras haya ladrillo y brazos
    let n = Math.ceil(j / (2 * dt)) + 1; const cand = []; for (const p of P.red.parcelas.values()) if (dueno(P, p) === l.k && p.b === l.foco && !p.obra && !p.m && !p.z && p.d >= 2) cand.push(p); cand.sort((a, b) => a.t - b.t || a.id - b.id);
    for (const p of cand) { if (n-- <= 0 || j <= 0) break; const k = casaDe(P, l); if (!k || construir(P, k, p.id, l)) break; trabaja(p); }
    if (!cand.length) { if (l.k === P.lado || l.k === 2) aviso(P, 'barrio', `${P.mapa.barrios[l.foco][0]}: no quedan solares. Abre otra calle o señala otro barrio.`); l.foco = -1; }
  }
  l.ocio = lim(j / Math.max(0.01, l.brig * dt), 0, 1);
}

// ---- lo que manda el patrón y lo que se gasta ----
const bono = (l, k) => l.bonos.reduce((s, b) => s + (b[k] ?? 0), 0) + (l.normas ? deNorma(l, k) : 0) + (l.gr ? deGrupos(l, k) : 0) + (l.ord ? deOrden(l, k) : 0) + (l.barE && k !== 'com' ? deBarrio(l, k) : 0) + (l.rut ? deRutas(l, k) : 0);
export function tiempo(P) { const { a, m } = fecha(P.mes); return FRIO[m - 1] * (a === 1947 && m < 4 ? 1.55 : a === 1946 && m === 12 ? 1.35 : a === 1979 && m < 3 ? 1.4 : 1); }
function abasto(P, l, A, dt) {
  const miles = l.pob / 1000, a = P.mes / 12, frio = tiempo(P), cerco = l.k === OESTE && P.bloqueo ? P.bloqueo : 0;
  const base = (lim(0.8 + a * 0.05, 0.8, 1.02) + lim((a - 6) * 0.035, 0, 0.28)) * (0.86 + l.pat / 360), vuelo = cerco ? lim(0.5 + 0.045 * (P.mes - P.m.cerco) + (P.m.vuelos ?? 0), 0.45, 1) : 1;
  const viveres = miles * base * vuelo * (1 + bono(l, 'com')), verano = [0, 0, 0, 0.6, 1, 1.3, 1.5, 1.5, 1.3, 0.8, 0, 0][fecha(P.mes).m - 1];
  const huerto = A.com * verano * 1.2; l.s.agua = lim((900 + A.agua) / l.pob, 0, 1); l.com += (viveres + huerto) * dt; l.llega = { com: viveres, huerto, vuelo: cerco ? vuelo : 0 };
  const come = miles * (1 - 0.1 * Math.min(1, A.ahorra / l.pob)) * [0.94, 1, 1.05][l.turno] * dt, hay = Math.min(l.com, come); l.com -= hay; l.com = Math.min(l.com, miles * 2.5); l.s.com += (hay / come - l.s.com) * Math.min(1, dt * 1.5); l.gasta = { com: come / dt };
  const cabe = 0.2 + A.car, carbon = miles * (0.42 + l.pat / 900 + Math.min(0.1, a * 0.008)) * (cerco ? vuelo * 0.8 : 1) * (1 + bono(l, 'car')); l.cabe = cabe + miles * 0.9;
  l.car += carbon * dt; const q = miles * frio * dt * (P.mes > cuando(1965) ? 0.8 : 1), arde = Math.min(l.car, q); l.car = Math.min(l.car - arde, l.cabe); l.llega.car = carbon; l.gasta.car = q / dt;
  l.s.cal += ((q ? arde / q : 1) - l.s.cal) * Math.min(1, dt * (frio > 0.5 ? 1.2 : 0.25));
  if (frio > 0.5) { const m = Math.max(0, 0.82 - l.s.cal) * 60 * (l.pob / 1.5e6) * frio * dt * (P.mes < 60 ? 1 : 0.15) * (1 - 0.5 * lim(A.sal / l.pob, 0, 1)); l.muertos += m; l.inv = (l.inv ?? 0) + m; } else if (l.inv && fecha(P.mes).m === 5) { l.pasado = Math.round(l.inv); l.inv = 0; }
}
function trabajo(P, l, A, dt) {
  const mano = l.pob * ((l.k === ESTE ? 0.5 : 0.45) + 0.05 * Math.min(1, A.mano / l.pob)), puestos = A.empleo + l.brig * 8 + l.pob * (l.k === ESTE ? 0.13 : 0.11), oc = Math.min(mano, puestos); l.paro = lim(1 - puestos / mano, 0, 1); l.faltan = lim(1 - mano / puestos, 0, 0.6); l.ocup = oc; l.mano = mano;
  const cab = lim(A.cab / l.pob, 0, 1), inv = l.k === ESTE ? 0.0009 + 0.0009 * (l.plan?.k === 'hierro' ? 1 : 0.35) + P.ref * 0.00001 : 0.0012 + l.conf * 0.00004;
  if (P.mes > 30) l.prd += l.prd * inv * (1 - l.vec.falta) * (0.6 + 0.6 * cab) * dt * (l.k === ESTE ? 1 - l.miedo / 260 : 1) * (P.mes > cuando(1973, 10) ? 0.55 : 1) * (l.prd > 3 ? 0.6 : 1); else l.prd += 0.0025 * dt;
  return { mano, puestos, cab };
}
export function salida(P, l, A) { const f = (A.prod / 1000) * (1 - (l.vec?.falta ?? 0) * 0.5) * (1 - (l.faltan ?? 0)) * l.prd * (1 - lim(0.5 - l.ani / 100, 0, 0.3)) * (1 + bono(l, 'prod')); return { f, obra: 4 * Math.sqrt((f * l.rep[0]) / 100), tiendas: (f * l.rep[1]) / 100, moscu: (f * l.rep[2]) / 100, div: (f * l.rep[3]) / 100 }; }
export const cuota = (P) => { const a = P.mes / 12; return P.lados[ESTE].f0 ? P.lados[ESTE].f0 * (a < 9 ? 0.36 : a < 20 ? 0.27 : 0.21) : 0; };
/** Lo que Moscú se lleva de cada carga de material como reparación de guerra. Acabó con el año 1953. */
export const reparacion = (P) => (P.mes < cuando(1948) ? 0.25 : P.mes < cuando(1954) ? 0.12 : 0);
/** Tamaño de las cuentas: un suceso no puede costar lo mismo con un barracón que con media ciudad. */
export const talla = (l) => lim(0.22 + 0.78 * Math.sqrt((l.tope ?? l.pob) / 90000), 0.25, 1);
export const jornales = (l) => (2 + 2.1 * (l.pob / 300) ** 0.42) * (0.7 + 0.55 * Math.min(2, l.prd));
export const impuestos = (l) => 0.95 * (l.ocup / 1000) ** 0.62 * Math.sqrt(l.prd) * (l.tasa / 20);
/** El Plan Marshall: tres años, de julio de 1948 a junio de 1951, con destino elegido y papeles. */
export const conMarshall = (P) => P.mes >= cuando(1948, 7) && P.mes < cuando(1951, 7);
const ayudas = (P, l) => (l.pat / 50) * (1.25 + 0.34 * Math.sqrt(l.pob / 1000)) * Math.sqrt(Math.max(1, l.prd)) * (P.bloqueo ? 1.2 : 1);

function paso(P, l, dt) {
  const A = P.A[l.k], o = P.lados[1 - l.k], R = rentaMon(P, l.k); A.tie += R.tie; l.tope = Math.max(l.tope, l.pob); abasto(P, l, A, dt); const { cab } = trabajo(P, l, A, dt), pob = l.pob;
  l.bonos = l.bonos.filter((b) => b.hasta > P.mes);
  l.brig = jornales(l) * [0.8, 1, 1.25][l.turno] * (0.6 + 0.4 * l.s.com) * (1 + bono(l, 'brig') + (l.vb ?? 0));
  if (l.k === ESTE) { // plan: tú repartes lo que sale de las fábricas
    const s = salida(P, l, A); l.sale = s; l.f0 = l.f0 ? l.f0 + (s.f - l.f0) * 0.04 * dt : s.f; const bruto = (s.obra * (l.plan?.k === 'casas' ? 1.25 : 1) + (P.mes < 36 ? 3 : 2.6) + A.ladrillo + R.ladrillo) * (1 - (l.pufo ?? 0) / 90); l.toma = bruto * reparacion(P); l.entra = bruto - l.toma; l.mat = Math.min(60 + 640 * talla(l), l.mat + l.entra * dt); gana(l, 'Exportación', s.div * 0.055 * dt);
    const pide = cuota(P), cumple = pide && A.prod ? s.moscu / pide : 1; l.cumple = cumple; l.pat += (A.prod ? lim((cumple - 1) * 1.6, -1.6, 0.7) : 0) * dt + Math.min(0.3, A.pat * 0.03) * dt;
    const gen = (s.tiendas * (l.plan?.k === 'pan' ? 1.3 : 1) * 6) / (pob / 1000) + bono(l, 'bie'), red = lim(A.tie / pob, 0, 1); l.genero = gen; l.reda = red; l.bie = gen * (0.3 + 0.7 * red); l.cola_ = lim(1 - l.bie / (0.25 + o.bie * 0.6), 0, 1);
    if (l.deuda) gasta(l, 'Intereses', l.deuda * 0.006 * dt); l.mat = Math.max(0, l.mat - acogida(l) * dt);
  } else { // mercado: tú pones reglas, permisos y servicios
    const imp = impuestos(l) * (P.mes >= cuando(1948, 6, 20) ? 1 : 0.55); l.entra = (P.mes < 36 ? 2.6 : 2) + A.ladrillo; l.mat = Math.min(60 + 640 * talla(l), l.mat + l.entra * dt);
    gana(l, 'Impuestos', imp * dt); gana(l, 'Ayuda americana', ayudas(P, l) * dt); if (conMarshall(P)) gana(l, 'Plan Marshall', ayudas(P, l) * 0.55 * dt); gasta(l, 'Servicios', A.mes * (0.55 + l.prd * 0.45) * dt); gasta(l, 'Se pierde por el camino', imp * (l.pufo / 260) * dt); gasta(l, 'Oficinas y cartillas', (0.35 + 0.13 * Math.sqrt(pob / 1000)) * (0.6 + 0.6 * l.prd) * dt); if (l.deuda) gasta(l, 'Intereses', l.deuda * 0.006 * dt);
    const aco = acogida(l); if (aco > 0.01) gasta(l, 'Alojar a los que llegan y mirar enfrente', aco * dt); const cajon = 60 * talla(l) + 20; if (l.din > cajon) l.din -= (l.din - cajon) * 0.03 * dt; // lo que sobra también se pierde por los cajones
    const metaC = 42 + (l.pat - 50) * 0.25 - (l.tasa - 20) * 1.3 - (P.ten - 30) * 0.35 + (P.bloqueo ? -14 : 0) + (P.mes > 36 ? 8 : -8) + R.conf + bono(l, 'conf'); l.conf += (lim(metaC, 3, 98) - l.conf) * 0.08 * dt;
    l.bie = lim(A.tie / pob, 0, 1.15) * l.prd * (P.mes < 36 ? 0.45 : 1) * (P.bloqueo ? 0.55 : 1) * (1 - (l.tasa - 20) * 0.006); l.cola_ = P.mes < 36 ? 0.6 : 0;
    inversores(P, l, A, dt);
  }
  if (l.ord) gasta(l, 'Patrullas', gastoRonda(l) * talla(l) * (l.k ? 1 : l.prd) * dt);
  if (l.barE && !P.unida) { l.pat = lim(l.pat + deBarrio(l, 'pat') * dt, 0, 100); l.com += (deBarrio(l, 'com') * l.pob * dt) / 1000; const d = deBarrio(l, 'din') * talla(l) * (l.k ? 1 : l.prd) * dt; if (d > 0) gana(l, 'Barrios con carácter', d); }
  if (l.gr) l.pat += deGrupos(l, 'pat') * dt;
  if (l.normas) { l.pat += deNorma(l, 'pat') * dt; const d = deNorma(l, 'din') * talla(l) * (l.k ? 1 : l.prd) * dt; if (d) (d > 0 ? gana : gasta)(l, 'Normas de la ciudad', Math.abs(d)); }
  if (l.din < 0) { l.deuda += -l.din; l.din = 0; if (l.deuda > (150 + 100 * l.prd) * talla(l)) { l.deuda *= 0.6; l.pat -= 14; l.ani -= 8; P.hitos.quiebra = (P.hitos.quiebra ?? 0) + 1; noticia(P, l.k, 'Los acreedores perdonan una parte y cobran el resto en disgustos.', 'inventado', 3); } } else if (l.deuda && l.din > 40) { const v = Math.min(l.deuda, (l.din - 40) * 0.1 * dt); l.deuda -= v; l.din -= v; }
  const S = l.s; S.tec = lim(A.buena / pob, 0, 1.1); S.tra = lim(1 - l.paro * 2.2, 0, 1); S.ser = 0.35 * cab + 0.35 * lim(A.sal / pob, 0, 1) + 0.15 * lim(A.gus / pob, 0, 1.2) + 0.15 * lim(A.ale / pob, 0, 1.2); S.ser *= 1 - l.vec.falta * 0.4;
  const norma = 0.35 + 0.65 * Math.max(l.bie, o.bie); S.bie = lim(l.bie / norma, 0, 1);
  const luce = lim(0.3 + 0.35 * l.prd, 0.4, 1), abs = 100 * (0.2 * luce * lim((S.com - 0.55) / 0.45, 0, 1) + 0.12 * S.cal + 0.19 * lim((S.tec - 0.12) / 0.86, 0, 1) + 0.05 * S.agua + 0.1 * luce * S.tra + 0.22 * lim(l.bie / 2.2, 0, 1) + 0.14 * luce * S.ser); l.nivel += (abs - l.nivel) * Math.min(1, 0.25 * dt);
  // seguridad del Estado: saber más cuesta que la gente hable menos
  l.vig = l.k === ESTE ? A.vig : 0; const metaM = l.k === ESTE ? 14 + l.vig * 8 + bono(l, 'miedo') : 7 + bono(l, 'miedo'), metaL = l.k === ESTE ? 46 - l.vig * 4.5 + P.ref * 0.4 - (P.muro === 1 ? 8 : 0) + bono(l, 'lib') : 72 - Math.max(0, P.ten - 50) * 0.2 + bono(l, 'lib');
  l.miedo += (lim(metaM, 0, 100) - l.miedo) * 0.06 * dt; l.lib += (lim(metaL, 0, 100) - l.lib) * 0.05 * dt;
  const metaA = motivosAnimo(P, l, R).reduce((v, m) => v + m[1], 0);
  l.ani += (lim(metaA, 2, 96) - l.ani) * 0.12 * dt; l.metaA = metaA;
  l.hilos = Math.min(12, l.hilos + (0.16 + Math.min(1.2, A.hil) * 0.22 + l.vig * 0.03) * dt); l.pat = lim(l.pat + (50 - l.pat) * 0.012 * dt, 0, 100); l.ani = lim(l.ani, 0, 100); l.conf = lim(l.conf, 0, 100);
  // vuelve gente del campo y del frente mientras haya cama, agua y sopa; las tiendas de campaña duran unos años
  const cama = A.casa * 1.04 - l.vec.vacias + 420 * lim(1 - P.mes / 54, 0, 1), hueco = cama - l.pob, tira = lim(0.25 + l.ani / 60, 0.2, 1.3) * (S.com < 0.6 ? 0.3 : 1) * (0.35 + 0.65 * S.agua) * (1 - lim(l.paro - 0.3, 0, 0.4)); l.camas = Math.round(hueco); l.pob = Math.max(120, l.pob + (hueco > 0 ? Math.min(hueco * 0.55, l.pob * 0.3 + 90) * tira : hueco * 0.08) * dt);
}
/** De dónde sale el ánimo de una mitad: [motivo, puntos]. La suma es adonde va; cada mes se acerca un poco. */
export function motivosAnimo(P, l, R = rentaMon(P, l.k)) {
  const o = P.lados[1 - l.k], A = P.A[l.k], S = l.s, r = [['Nivel de vida', l.nivel * 0.68], ['Recuerdos de la guerra', 14 - Math.min(17, P.mes * 0.034) + 10 * lim(1 - P.mes / 48, 0, 1)], ['Comparado con el otro lado', lim((l.nivel - o.nivel) * 0.22, -10, 8) * (P.muro === 1 && o.k ? 0.5 : 1)], ['Hambre', S.com < 0.9 ? -(0.9 - S.com) * 45 : 0], ['Falta agua', -(1 - S.agua) * 14], ['Monumentos en pie', R.ani], ['Hay tranvía', A.tranvia ? 1.5 : 0], ['Recién llegados sin sitio', -lim(l.vec.acoge / l.pob - 0.004, 0, 0.1) * 160], ['Libertad', (l.lib - 50) * 0.14], ['Miedo', -l.miedo * 0.12], ['Jornada larga', l.turno === 2 ? -3 : 0], ['Se habla de guerra', P.ten > 70 ? -4 : 0]];
  for (const b of l.bonos) if (b.ani) r.push([b.por || 'Lo último que se decidió', b.ani]);
  r.push(['Se acostumbran a lo bueno', -Math.max(0, l.nivel - 60) * 0.18], ['Normas de la ciudad', l.normas ? humorNormas(l) : 0], ['Grupos contentos o enfadados', l.gr ? deGrupos(l, 'ani') : 0], ['Robos y patrullas', l.ord ? deOrden(l, 'ani') : 0], ...(l.k === P.lado && P.ur ? [['Ambulancias y bomberos', animoUrgencias(P)]] : []), ['Barrios con carácter', l.barE ? deBarrio(l, 'ani') : 0], ['Lo que llega de fuera', l.rut ? deRutas(l, 'ani') : 0]); return r;
}
/** Inversores: solo donde hay permiso, y con ganas según confianza, impuestos y lo que falte. */
export function demanda(P, l, A) { const pob = l.pob; return { 1: lim(0.45 + (l.ani - 45) * 0.008 - l.paro, 0, 1), 2: lim(1.05 - A.tie / pob, 0.03, 1), 3: lim(l.paro * 3 + 0.12, 0.05, 1), 4: P.mes > cuando(1956) ? lim(l.paro * 2 + l.prd * 0.14, 0, 1) : 0 }; }
function inversores(P, l, A, dt) {
  const D = demanda(P, l, A), con = (l.conf / 50) * (P.mes < 36 ? 0.18 : 1) * (P.bloqueo ? 0.3 : 1) * (1 + bono(l, 'inv')); l.interes = {};
  const z = [[], [], [], [], []]; for (const p of P.red.parcelas.values()) if (p.z && !p.obra && dueno(P, p) === l.k) z[p.z].push(p);
  for (const k of [1, 2, 3, 4]) {
    l.interes[k] = D[k] * con; if (!z[k].length) continue; l.gana_ ??= {}; l.gana_[k] = (l.gana_[k] ?? 0) + Math.min(8, z[k].length * 0.3) * D[k] * con * 1.1 * dt; let n = Math.floor(l.gana_[k]); l.gana_[k] -= n;
    while (n-- > 0 && z[k].length) { const p = z[k].splice(Math.floor(P.az() * z[k].length), 1)[0]; p.obra = { k: PERMISOS[k].k, h: E[PERMISOS[k].k].h + p.e, t: E[PERMISOS[k].k].h + p.e, q: 1 }; p.z = 0; (l.priv ??= []).push(p.id); toca(P, p); }
  }
  const q = []; for (const id of l.priv ?? []) { const p = P.red.parcelas.get(id); if (!p?.obra) continue; p.obra.h -= 0.8 * dt; if (p.obra.h <= 0) acabar(P, p, l); else q.push(id); } l.priv = q;
}
export { inversores, abasto, trabajo };

/** Gente que se marcha de un lado a otro: decide lo que cree, no lo que es. Neto por mes, positivo hacia el Oeste. */
function marchas(P, dt) { for (const l of P.lados) vivirEnfrente(P, l, dt); P.marcha = P.lados[1].vec.van - P.lados[0].vec.van; }

// ---- consecuencias ----
export function aplicar(P, k, e, sub = '') {
  if (!e) return; const l = k === 2 || P.unida ? P.unida : P.lados[k], o = P.unida ?? P.lados[1 - k];
  if (e.din) (e.din > 0 ? gana : gasta)(l, 'Decisiones', Math.abs(e.din) * (P.mes > 200 ? Math.max(1, l.prd * 0.7) : 1) * talla(l)); if (e.mat) l.mat = Math.max(0, l.mat + e.mat * talla(l)); if (e.com) l.com = Math.max(0, l.com + (e.com * l.pob) / 1e6); if (e.car) l.car = Math.max(0, l.car + (e.car * l.pob) / 1e6);
  for (const q of ['ani', 'pat', 'lib', 'miedo', 'conf', 'hilos']) if (e[q] && l[q] !== undefined) l[q] = lim(l[q] + e[q], 0, q === 'hilos' ? 12 : 100);
  if (e.fama && l.rut) l.rut.fama = lim(l.rut.fama + e.fama, 0, 100); if (e.del && l.ord) l.ord.v = lim(l.ord.v + e.del, 0, 100); if (e.emp && !P.unida) tratar(l, e.emp); if (e.prom && !P.unida) responder(P, l, e.prom);
  if (e.pob) l.pob *= 1 + e.pob / 100; if (e.prd) l.prd *= 1 + e.prd / 100; if (e.deuda) { l.deuda += e.deuda * talla(l); l.din += e.deuda * talla(l); } if (e.mentira) l.mentira = Math.max(0, (l.mentira ?? 0) + e.mentira); if (e.costura && P.unida) P.unida.costura = lim(P.unida.costura + e.costura, 0, 100); if (e.mando && P.unida) P.unida.mando = lim(P.unida.mando + e.mando, 0, 100); if (e.alq && P.unida) P.unida.alq = lim(P.unida.alq + e.alq, 0, 100);
  for (const [q, n] of [['ten', 100], ['des', 100], ['ref', 100]]) if (e[q]) P[q] = lim(P[q] + (q !== 'ten' && e[q] > 0 ? e[q] * (1 - P[q] / 115) : e[q]), 0, n); if (e.bal) P.bal = lim(P.bal + e.bal * (e.bal * P.bal > 0 ? 1 - Math.abs(P.bal) / 110 : 1), -100, 100);
  if (e.pufo) l.pufo = lim((l.pufo ?? 0) + e.pufo, 0, 45); if (e.jefe && l.gab) for (const [q, v] of Object.entries(e.jefe)) { const g = l.gab[q === 'rival' ? (P.m.golpista && l.gab[P.m.golpista] ? P.m.golpista : rivalDe(l)) : q]; if (g) { if (v.pod) g.pod = lim(g.pod + v.pod, 0, 100); if (v.lea) g.lea = lim(g.lea + v.lea, 0, 100); if (v.visto) g.visto = 1; } }
  if (e.muro !== undefined) { P.muro = e.muro; P.m.muro = P.mes; if (e.muro === 1) cerrar(P); } if (e.bono) l.bonos.push({ ...e.bono, hasta: P.mes + (e.bono.dura ?? 12), por: e.bono.por ?? sub }); if (e.m) Object.assign(P.m, e.m); if (e.eco) P.ecos.push({ mes: P.mes + e.eco[0], id: e.eco[1], k }); if (e.rep && l.rep) l.rep = e.rep; if (e.otro && !P.unida) aplicar(P, 1 - k, e.otro, sub); if (e.obra) regalo(P, k, e.obra); void o;
}
function regalo(P, k, [q, n]) { const c = [...P.red.parcelas.values()].filter((p) => p.d >= 2 && !p.obra && !p.m && (k === 2 || p.l === k)).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y)); for (const p of c.slice(0, Math.max(1, Math.round(n * talla(P.unida ?? P.lados[k]))))) { p.k = q; p.d = 0; p.e = 0; p.z = 0; p.a = fecha(P.mes).a; toca(P, p); } }
export function noticia(P, k, t, tipo = 'inventado', peso = 1, extra) { P.noticias.push({ mes: P.mes, k, t, tipo, peso, ...extra }); if (P.noticias.length > 260) P.noticias.splice(0, 60); }
export function aviso(P, clase, t, extra) { P.avisos.push({ clase, t, mes: P.mes, ...extra }); if (P.avisos.length > 40) P.avisos.shift(); }

// ---- cartas entre los dos lados ----
/** Lo que una carta mueve en la cabeza de los de enfrente. */
const CREEN = { emisora: 6, escaparate: 8, concierto: 5, paquetes: 5, cartilla: 4, escuela: 3, dinero: 2 };
export const cartasDe = (P, l) => (P.unida ? [] : CARTAS.filter((c) => (c.lado === undefined || c.lado === l.k) && P.mes >= cuando(c.desde ?? 1945) && (!c.hasta || P.mes < cuando(c.hasta)) && (!c.si || c.si(P, l))));
export const costeCarta = (c, l) => ({ hilos: c.hilos ?? 0, din: Math.round((c.din ?? 0) * talla(l) * 10) / 10, com: c.com ?? 0 });
export function noJuega(P, c, l) { const x = costeCarta(c, l); if ((l.cartas[c.id] ?? -99) + (c.espera ?? 12) > P.mes) return `Hay que esperar ${Math.ceil(l.cartas[c.id] + (c.espera ?? 12) - P.mes)} meses.`; if (l.hilos < x.hilos) return 'Faltan hilos de los que tirar.'; if (x.din && l.din < x.din) return 'No hay dinero.'; if (x.com && l.com < (x.com * l.pob) / 1e6) return 'No hay comida de sobra.'; return ''; }
export function jugar(P, id, l) {
  const c = CARTAS.find((q) => q.id === id); if (!c || noJuega(P, c, l)) return null; const x = costeCarta(c, l), o = P.lados[1 - l.k]; l.hilos -= x.hilos; if (x.din) gasta(l, 'Al otro lado', x.din); if (x.com) l.com -= (x.com * l.pob) / 1e6; l.cartas[id] = P.mes; l.jugadas = (l.jugadas ?? 0) + 1; if (CREEN[id] && o.vec.cree) for (const g in o.vec.cree) o.vec.cree[g] = lim(o.vec.cree[g] + CREEN[id], 0, 100);
  const pilla = P.az() < lim((c.riesgo ?? 0) * (0.7 + (o.vig ?? 0) * 0.12 + (P.muro === 1 ? 0.2 : 0)), 0, 0.92), e = pilla ? c.mal : c.bien, tx = (pilla ? c.sale[1] : c.sale[0]); aplicar(P, l.k, e, c.nombre); if (c.dura && !pilla) P.activos.push({ id, l: l.k, hasta: P.mes + c.dura, fuga: c.fuga ?? 0, cada: c.cada });
  noticia(P, l.k, tx, 'inventado', 2, { carta: id }); if (l.k !== P.lado) aviso(P, 'otro', c.visto?.[pilla ? 1 : 0] ?? tx, { carta: id, pilla }); o.recibe = { id, mes: P.mes, pilla, l: l.k }; return { pilla, t: tx };
}

// ---- sucesos con fecha, ecos y azar ----
const cabe = (P, s) => (s.lado === undefined || s.lado === P.lado || P.unida) && (!s.si || s.si(P));
export function ponDecision(P, s, k = P.lado) { const K = P.unida ? 2 : k, N = (t) => nombra(P, t, K), op = s.op.filter((o) => !o.si || o.si(P)); P.cola.push({ id: s.id, k: P.unida ? 2 : k, de: s.de, tipo: s.tipo, titulo: s.titulo, texto: N(typeof s.texto === 'function' ? s.texto(P) : s.texto), op: op.map((o) => ({ t: N(o.t), n: N(o.n ?? ''), e: o.e, d: o.d && N(o.d), i: s.op.indexOf(o) })), foto: s.foto, clase: s.clase, cara: s.cara }); }
function historia(P) {
  for (const s of TODOS) {
    if (P.vistos[s.id] || P.mes < s.mes) continue; P.vistos[s.id] = 1; if (P.mes > s.mes + 14 || (s.si && !s.si(P))) continue;
    s.pasa?.(P); if (s.nota) noticia(P, s.lado ?? -1, typeof s.nota === 'function' ? s.nota(P) : s.nota, s.tipo, s.peso ?? 3, { titulo: s.titulo, mes: Math.min(P.mes, s.mes ?? P.mes) });
    if (!s.op) continue; const mios = s.lado === undefined || s.lado === P.lado || P.unida;
    if (mios) ponDecision(P, s); if (!P.unida) for (const k of [0, 1]) if (k !== P.lado && (s.lado === k || (s.lado === undefined && s.dos))) decidir(P, s, k);
  }
  for (const e of [...P.ecos]) if (P.mes >= e.mes) { P.ecos.splice(P.ecos.indexOf(e), 1); const s = SUELTOS.find((q) => q.id === e.id) ?? TODOS.find((q) => q.id === e.id); if (!s) continue; if (P.unida || e.k === P.lado) { if (s.op) ponDecision(P, s, e.k); else { aplicar(P, P.unida ? 2 : e.k, s.e, s.titulo); aviso(P, 'eco', nombra(P, s.texto, P.unida ? 2 : e.k)); } } else if (s.op) decidir(P, s, e.k); else aplicar(P, e.k, s.e); apuntar(P, e.id, -1, P.unida ? 2 : e.k, s.titulo, ''); }
  if (!P.cola.length && !P.decision && P.mes > 4 && P.mes >= (P.m.azar ?? 5)) {
    const c = SUELTOS.filter((s) => !s.eco && !P.vistos[s.id] && P.mes >= cuando(s.desde ?? 1945) && P.mes < cuando(s.hasta ?? 2100) && cabe(P, s) && (s.siempre || !!s.unida === !!P.unida)); P.m.azar = P.mes + (P.mes < 54 ? 5 : P.mes < 200 ? 9 : 13) + P.az() * 5;
    if (c.length) { const s = c[Math.floor(P.az() * c.length)]; P.vistos[s.id] = 1; ponDecision(P, s); } else for (const s of SUELTOS) if (s.vuelve && P.vistos[s.id]) delete P.vistos[s.id];
  }
}
export function elegir(P, i) { const d = P.decision; if (!d) return null; const o = d.op[i]; if (!o) return null; P.decision = null; aplicar(P, d.k, o.e, d.titulo); (P.elegido ??= []).push([d.id, o.i ?? i, Math.round(P.mes)]); apuntar(P, d.id, o.i ?? i, d.k, d.titulo, o.t, d.tipo); delete P.m.golpista; if (o.d) noticia(P, d.k, o.d, 'inventado', 2, { titulo: d.titulo }); if (P.m.unirse) { delete P.m.unirse; unir(P); } return o; }

// ---- Washington y Moscú llaman: un encargo con plazo ----
const casas = (l) => CASAS.reduce((n, k) => n + (l.hechas[k] ?? 0), 0) + (l.hechas.privada ?? 0) + (l.hechas.palacio ?? 0), n_ = (a, f, k = 0.25) => (l) => Math.max(a, Math.round(k * f(l)));
export const ENCARGOS = [ // n: cuánto se pide, según lo que ya hay
  { id: 'e-factura', lado: 0, desde: 1945, hasta: 1949, t: 'Gaste {n} en obra y guarde la factura. Lo que no se gasta no existe, y lo que no se justifica existe demasiado.', mira: (l) => Math.floor(l.obrado), n: (l) => Math.max(3, Math.round(l.din * 0.7 + 2)), plazo: 8, da: { pat: 6, din: 14 } },
  { id: 'e-techo', lado: 0, desde: 1945, hasta: 1950, t: 'Un fotógrafo quiere sacar gente con techo. {n} casas o barracones, y que nadie mire a cámara.', mira: casas, n: n_(4, casas, 0.4), plazo: 9, da: { pat: 6, din: 12 } },
  { id: 'e-tiendas', lado: 0, desde: 1949, t: 'La prensa viene en unos meses. {n} tiendas nuevas y con luz.', mira: (l) => l.hechas.comercio ?? 0, n: n_(3, (l) => l.hechas.comercio ?? 0), plazo: 24, da: { pat: 7, din: 20 } },
  { id: 'e-social', lado: 0, desde: 1950, hasta: 1985, t: 'Un votante con techo es un votante tranquilo. {n} viviendas sociales.', mira: (l) => l.hechas.social ?? 0, n: n_(4, (l) => l.hechas.social ?? 0), plazo: 24, da: { pat: 6, din: 25 } },
  { id: 'e-escuela', lado: 0, desde: 1947, t: 'Escuelas. {n}. Y que se vea la placa.', mira: (l) => l.hechas.escuela ?? 0, n: n_(1, (l) => l.hechas.escuela ?? 0), plazo: 18, da: { pat: 6, din: 14 } },
  { id: 'm-vagon', lado: 1, desde: 1945, hasta: 1954, t: 'Un vagón sale para Moscú y va medio vacío. Cargue {n} de material. A la vuelta traerá trigo, si vuelve.', mira: (l) => l.dado, n: (l) => Math.max(4, Math.round((l.entra ?? 4) * 1.6)), plazo: 6, da: { pat: 8, com: 260, ani: 1 } },
  { id: 'm-techo', lado: 1, desde: 1945, hasta: 1950, t: 'Viene una delegación. {n} casas o barracones, y vecinos que saluden desde la ventana.', mira: casas, n: n_(4, casas, 0.4), plazo: 9, da: { pat: 6, mat: 40 } },
  { id: 'm-veb', lado: 1, desde: 1947, t: 'Fábricas. {n}. Lo demás es literatura.', mira: (l) => l.hechas.veb ?? 0, n: n_(1, (l) => l.hechas.veb ?? 0), plazo: 20, da: { pat: 8, mat: 50 } },
  { id: 'm-casas', lado: 1, desde: 1950, t: '{n} casas nuevas para quienes las construyen. Habrá fotógrafo.', mira: casas, n: n_(6, casas, 0.15), plazo: 24, da: { pat: 7, mat: 60 } },
  { id: 'm-cultura', lado: 1, desde: 1948, t: 'Hace falta alegría organizada. Casas de cultura: {n}.', mira: (l) => l.hechas.cultura ?? 0, n: n_(1, (l) => l.hechas.cultura ?? 0, 0.4), plazo: 18, da: { pat: 6, com: 120 } },
];
function patron(P, l) {
  const T = l.tel; if (T) { const c = ENCARGOS.find((q) => q.id === T.id), va = c.mira(l) - T.de; T.va = va; if (va >= T.n) { aplicar(P, l.k, c.da, 'Encargo cumplido'); if (l.k === P.lado) aviso(P, 'bien', `${l.k ? 'Moscú' : 'Washington'} da las gracias. Traducido: no ha llamado.`); l.tel = null; l.cumplidos = (l.cumplidos ?? 0) + 1; l.tr = P.mes + (P.mes < 48 ? 3.5 : 8); } else if (P.mes > T.hasta) { l.pat -= 5; if (l.k === P.lado) aviso(P, 'mal', `Se pasó el plazo. ${l.k ? 'Moscú toma nota, y allí las notas se guardan.' : 'Washington está «decepcionado», que es peor que enfadado.'}`); l.tel = null; l.tr = P.mes + 5; } return; }
  if (P.mes < (l.tr ?? (l.k ? 3 : 4))) return; const c = ENCARGOS.filter((q) => q.lado === l.k && P.mes >= cuando(q.desde) && (!q.hasta || P.mes < cuando(q.hasta)) && q.id !== l.ult); if (!c.length) return; const x = c[Math.floor(P.az() * c.length)], n = x.n(l); l.ult = x.id; l.tel = { id: x.id, n, de: x.mira(l), hasta: P.mes + x.plazo, t: x.t.replace('{n}', n), va: 0 }; if (l.k === P.lado) aviso(P, 'telegrama', l.tel.t);
}
/** El plan del Este: una meta por periodo, y al acabar, la verdad o la otra. */
export const PERIODOS = [[1949, 1951], [1951, 1956], [1956, 1961], [1961, 1966], [1966, 1971], [1971, 1976], [1976, 1981], [1981, 1986], [1986, 1991]];
const mideP = (P, k) => { const l = P.lados[1], a = P.A[1]; return k === 'casas' ? casas(l) : k === 'hierro' ? (a.n.veb ?? 0) : Math.round((l.genero ?? 0) * 100); };
export function ponPlan(P, k) { const l = P.lados[1], [, b] = PERIODOS.find(([x, y]) => P.mes >= cuando(x) - 0.01 && P.mes < cuando(y) - 0.01) ?? [0, 1951], de = mideP(P, k), an = Math.max(1, b - fecha(P.mes).a); l.plan = { k, de, meta: de + (k === 'casas' ? Math.round(Math.min(14, Math.max(4, de * 0.12)) * an) : k === 'hierro' ? Math.max(2, Math.ceil(Math.min(5, 0.6 + de * 0.1) * an)) : Math.round(7 * an)), hasta: cuando(b) }; }
export function planVa(P) { const p = P.lados[1].plan; return p ? lim((mideP(P, p.k) - p.de) / Math.max(1, p.meta - p.de), 0, 1.5) : 0; }
function planes(P) {
  const l = P.lados[1], jug = P.lado === ESTE; if (P.unida || P.mes < cuando(1949)) return; if (l.plan && P.mes < l.plan.hasta) return; if (P.m.planEspera) return;
  const va = planVa(P), viejo = l.plan, elige = Object.entries(PLANES).map(([k, x]) => ({ t: `${x.nombre}: ${x.texto}`, e: { m: { planK: k } } })); l.plan = null;
  if (jug && !P.bots) { P.m.planEspera = 1; if (viejo) ponDecision(P, { id: 'plan-fin', de: 'Comisión del Plan', tipo: 'inventado', titulo: va >= 1 ? 'El plan se ha cumplido' : 'El plan no llega', texto: `Prometiste ${PLANES[viejo.k].de}. Se ha hecho el ${Math.round(va * 100)} % de lo prometido. El informe sale mañana y todavía está en blanco.`, op: va >= 1 ? [{ t: 'Publicarlo tal cual', e: { pat: 8, ani: 4 } }, { t: 'Subirlo al 130 %, ya puestos', e: { pat: 12, mentira: 2, eco: [40, 'mentira'] } }] : [{ t: 'Decir la verdad', e: { pat: -8, ani: 2, lib: 2, ref: 3 } }, { t: 'Poner 103 %', n: 'Nadie lo comprobará esta semana.', e: { pat: 5, mentira: 3, eco: [36, 'mentira'] } }, { t: 'Culpar al tiempo y a un subsecretario', e: { pat: -2, miedo: 3, ani: -2 } }] }); ponDecision(P, { id: 'plan', de: 'Comisión del Plan', tipo: 'basado', titulo: 'Un plan nuevo', texto: 'Hay que prometer algo. Conviene que sea una sola cosa: tres promesas ya son un discurso.', op: elige }); } else { if (viejo) aplicar(P, 1, va >= 1 ? { pat: 8, ani: 3 } : P.az() < 0.6 ? { pat: 4, mentira: 3 } : { pat: -7 }); const k = l.s.tec < 0.8 ? 'casas' : l.bie < P.lados[0].bie * 0.5 ? 'pan' : 'hierro'; ponPlan(P, k); }
}
/** El Plan Marshall pide destino, y cada julio alguien viene a contar. */
export const DESTINOS = { techo: { nombre: 'Casas', de: 'casas nuevas', texto: 'Un formulario por ventana.', mira: casas }, maquinas: { nombre: 'Fábricas', de: 'fábricas nuevas', texto: 'Hay que dar permisos y esperar a que alguien se fíe.', mira: (l) => l.hechas.industria ?? 0 }, luz: { nombre: 'Escaparates', de: 'tiendas y mercados nuevos', texto: 'Se verán desde el otro lado, y eso también está presupuestado.', mira: (l) => (l.hechas.comercio ?? 0) + (l.hechas.mercado ?? 0) } };
export function ponPrograma(P, k) { const l = P.lados[0], de = DESTINOS[k].mira(l), y = [1949, 1950, 1951].find((a) => P.mes < cuando(a, 7) - 0.3); if (!y) return; l.prog = { k, de, meta: de + Math.max(k === 'techo' ? 6 : 2, Math.round(de * (k === 'techo' ? 0.3 : 0.4))), hasta: cuando(y, 7) }; }
export function programaVa(P) { const p = P.lados[0].prog; return p ? lim((DESTINOS[p.k].mira(P.lados[0]) - p.de) / Math.max(1, p.meta - p.de), 0, 1.5) : 0; }
function programas(P) {
  const l = P.lados[0]; if (P.unida || P.mes < cuando(1948, 7) || P.m.progEspera || P.m.marshall === 2) return; if (l.prog && P.mes < l.prog.hasta) return;
  const va = programaVa(P), viejo = l.prog, sigue = conMarshall(P), jug = P.lado === OESTE && !P.bots; l.prog = null; if (!sigue) P.m.marshall = 2;
  if (viejo) { const t = va >= 1 ? 'El inspector del Plan Marshall ha contado y le salen las cuentas. Se le nota decepcionado.' : `El inspector del Plan Marshall ha contado el ${Math.round(va * 100)} % de lo prometido. Ha pedido otra silla, para sentarse a preguntar.`; aplicar(P, 0, va >= 1 ? { pat: 7, din: 18, conf: 3 } : { pat: -5 * (1 - va) - 1 }); if (jug) aviso(P, va >= 1 ? 'bien' : 'mal', t); }
  if (!sigue) { if (jug) aviso(P, 'nota', 'Se acaba el Plan Marshall. Quedan las casas, las placas y nueve armarios de formularios.'); return; }
  if (!jug) { ponPrograma(P, l.s.tec < 0.95 || l.paro < 0.1 ? 'techo' : 'maquinas'); return; }
  P.m.progEspera = 1; ponDecision(P, { id: 'programa', de: 'Oficina del Plan Marshall', tipo: 'basado', titulo: viejo ? 'Otro año, otro formulario' : 'El dinero llega con un señor', texto: `${viejo ? 'El inspector vuelve en julio' : 'El dinero del Plan Marshall ya entra cada mes. Con él viene un inspector que volverá en julio'} y contará lo que se haya hecho. Hay que escribir en la casilla 4 para qué es. Solo cabe una palabra.`, op: Object.entries(DESTINOS).map(([k, x]) => ({ t: `${x.nombre}. ${x.texto}`, e: { m: { progK: k } } })) });
}
function urnas(P) {
  const l = P.lados[0], n = ELECCIONES.findIndex((m, i) => !P.vistos[`urna${i}`] && P.mes >= m); if (n < 0) return; P.vistos[`urna${n}`] = 1; const v = lim(22 + l.ani * 0.5 + (l.conf - 50) * 0.08 + (P.az() - 0.5) * 6 + (P.ten > 60 ? 3 : 0), 12, 78), gana_ = v >= 41; l.voto = v; l.mandato = gana_ ? 1 : 0;
  aplicar(P, 0, gana_ ? { ani: 3, conf: 5, hilos: 1 } : { conf: -10, pat: -4, bono: { inv: -0.25, dura: 16, por: 'Coalición' } }); const t = gana_ ? `Elecciones: tu lista saca el ${v.toFixed(1).replace('.', ',')} % y sigue al mando.` : `Elecciones: ${v.toFixed(1).replace('.', ',')} %. Hay que gobernar con otros tres partidos y una comisión.`; noticia(P, 0, t, 'inventado', 3); if (P.lado === OESTE) aviso(P, gana_ ? 'bien' : 'mal', t);
}

const socorrer = (P, l, dt) => vivirUrgencias(P, l, dt, { cuenta: (titulo, t) => noticia(P, l.k, t, 'inventado', 1, { titulo }) });
const politiquear = (P, l, dt) => vivirGrupos(P, l, dt, { avisa: (c, t) => aviso(P, c, t, { ir: 'panel:despacho' }), cuenta: (titulo, t) => noticia(P, l.k, t, 'inventado', 2, { titulo }), vale: (e) => valora(P, l, e, P.caracter) });

// ---- un paso ----
export const duracion = (mes) => (mes < cuando(1950) - 0.01 ? 0.25 : mes < cuando(1962) - 0.01 ? 0.5 : 1);
export function avanzar(P) {
  if (P.decision || P.cola.length) { if (!P.decision) P.decision = P.cola.shift(); if (!P.bots) return false; while (P.decision) { elegir(P, elegirBot(P, P.decision)); P.decision = P.cola.shift() ?? null; } }
  if (P.m.progK) { ponPrograma(P, P.m.progK); delete P.m.progK; delete P.m.progEspera; }
  if (P.m.planK) { ponPlan(P, P.m.planK); delete P.m.planK; delete P.m.planEspera; }
  const dt = duracion(P.mes); P.mes = Math.round((P.mes + dt) * 100) / 100; P.tic++; contar(P);
  for (const l of P.unida ? [P.unida] : P.lados) l.flujo = Math.floor(P.mes) !== Math.floor(P.mes - dt) ? ((l.ayer = l.flujo), { in: {}, out: {} }) : l.flujo;
  if (P.unida) { vivirUnida(P, dt); intrigar(P, P.unida, dt); politiquear(P, P.unida, dt); socorrer(P, P.unida, dt); } else {
    for (const l of P.lados) { cuadrillas(P, l, dt); paso(P, l, dt); patron(P, l); intrigar(P, l, dt); vivirEmpresarios(P, l, dt); vivirLucha(P, l); vivirOrden(P, l, dt); vivirBarrios(P, l); vivirRutas(P, l, dt); politiquear(P, l, dt); } socorrer(P, P.lados[P.lado], dt); vivirCanje(P, dt);
    for (const f of llegan(P)) aviso(P, 'figura', `${f.puesto}: ${f.n}`, { fig: f.k });
    marchas(P, dt); planes(P); programas(P); urnas(P); for (const l of P.lados) vivirRecados(P, l);
    for (const a of P.activos) if (a.cada) { aplicar(P, a.l, Object.fromEntries(Object.entries(a.cada).map(([q, v]) => [q, typeof v === 'number' ? v * dt : Object.fromEntries(Object.entries(v).map(([w, z]) => [w, z * dt]))]))); } P.activos = P.activos.filter((a) => a.hasta > P.mes);
    P.ten = lim(P.ten + ((P.muro === 1 ? 24 : 30) - P.des * 0.25 - P.ten + 8) * 0.02 * dt, 0, 100); const [w, e] = P.lados; P.bal = lim(P.bal + (lim((e.nivel + e.ani - w.nivel - w.ani) * 0.012, -0.3, 0.3) - P.bal * 0.007) * dt, -100, 100); P.des = lim(P.des + ((P.mes > cuando(1969) ? 42 : 28) - P.des) * 0.02 * dt + (P.mes > cuando(1960) ? (40 - P.ten) * 0.003 * dt : 0), 0, 100); P.ref = lim(P.ref - P.ref * 0.007 * dt, 0, 100);
    if (e.pat < 12 && !(P.m.cese1 > P.mes)) { P.m.cese1 = P.mes + 48; tropiezo(P, 1); } if (w.pat < 12 && !(P.m.cese0 > P.mes)) { P.m.cese0 = P.mes + 48; tropiezo(P, 0); }
    for (const l of P.lados) if (l.k !== P.lado || P.bots) { mandar(P, l, dt); if (P.tic % 8 === 0) mandarEnfrente(P, l, P.bots && l.k === P.lado ? P.semilla % 3 : P.caracter); }
  }
  historia(P); latir(P); vivirFamilias(P, dt); imprimir(P);
  if (P.m.unirse && !P.cola.length) { delete P.m.unirse; unir(P); }
  if (Math.floor(P.mes) !== Math.floor(P.mes - dt)) { const g = P.unida; P.serie.push(g ? [Math.floor(P.mes), Math.round(g.mitad[0].nivel), Math.round(g.mitad[1].nivel), Math.round(g.mitad[0].pob / 1000), Math.round(g.mitad[1].pob / 1000), Math.round(g.ani), Math.round(g.costura)] : [Math.floor(P.mes), Math.round(P.lados[0].nivel), Math.round(P.lados[1].nivel), Math.round(P.lados[0].pob / 1000), Math.round(P.lados[1].pob / 1000), Math.round(P.lados[P.lado].ani), Math.round(P.ten)]); const l = g ?? P.lados[P.lado], f = fecha(P.mes); P.serie.at(-1).push(Math.round(l.pob), Math.round(l.din * 10) / 10, Math.round(l.pat), Math.round((l.paro ?? 0) * 1000) / 10, Math.round(l.conf ?? 0), Math.round(l.nivel), f.a * 12 + f.m - 1); }
  if (P.cola.length && !P.decision) P.decision = P.cola.shift(); return true;
}
function tropiezo(P, k) { const l = P.lados[k]; l.pat = 34; l.mat *= 0.5; l.din *= 0.5; l.ani -= 5; const t = k ? 'Moscú manda a un inspector. Durante unos meses firma él y tú sujetas la pluma.' : 'Washington congela las ayudas y envía a un señor con maletín. Se queda unos meses.'; noticia(P, k, t, 'inventado', 3); if (k === P.lado) aviso(P, 'mal', t); }
export function elegirBot(P, d) { return decidir(P, d, d.k, true); }

// ---- guardar y cargar ----
const FUERA = ['red', 'mapa', 'az', 'cambios', 'A', 'mods', 'cacheUr'];
export function guardar(P) { const o = {}; for (const k in P) if (!FUERA.includes(k)) o[k] = P[k]; o.r = P.az.lee(); const ks = Object.keys(E); o.cs = [...P.red.tramos.keys()].filter((i) => i < PROPIA); const pr = apunta(P.red); if (pr) o.pr = pr; o.ps = [...P.red.parcelas.values()].map((p) => [p.k ? ks.indexOf(p.k) : -1, p.d, p.e, p.m, p.z, p.a, p.obra ? [ks.indexOf(p.obra.k), p.obra.h, p.obra.t, p.obra.q] : 0, p.pr ?? 0, p.mj ?? 0, p.rf ?? 0]); return JSON.stringify(o); }
export function cargar(texto, mapa) {
  const o = JSON.parse(texto); if (!LEE.includes(o.v)) throw new Error('Esta partida es de otra versión.'); const { ps, cs, r, pr: suyas, ...x } = o, red = vacia(mapa), az = dado(1); az.pon(r); const P = { ...x, v: VERSION, red, mapa, az, cambios: new Set() }, ks = Object.keys(E); let i = 0; cs.forEach((id, n) => abrir(red, mapa, id, n < cs.length - 1)); if (suyas) rehace(red, mapa, suyas);
  for (const p of red.parcelas.values()) { const [k, d, e, m, z, a, b, pr, mj, rf] = ps[i++]; Object.assign(p, { k: k < 0 ? '' : ks[k], d, e, m, z, a, obra: b ? { k: ks[b[0]], h: b[1], t: b[2], q: b[3] } : null }); if (pr) p.pr = pr; if (mj) p.mj = mj; if (rf) p.rf = rf; } contar(P); return P;
}
/** Comprar género fuera con divisas (Este) o traer mercancía barata (los demás). */
export function importar(P, l) { const d = Math.round(100 * Math.max(1, l.prd) * talla(l)) / 10; if (l.din < d) return 'No hay dinero.'; if ((l.imp ?? -9) + 4 > P.mes) return 'Los barcos anteriores aún están llegando.'; l.imp = P.mes; gasta(l, 'Naranjas y café', d); l.bonos.push({ bie: 0.2 * l.prd, ani: 3, hasta: P.mes + 7, por: 'Naranjas' }); noticia(P, l.k, 'Llegan naranjas. Se forma una cola de gente contenta, que es un tipo de cola que no figuraba en los modelos.', 'inventado', 2, { titulo: 'Hay naranjas' }); return ''; }
export { humorNormas, cargoDe, casas, GENTE_BARRIO, GENTE_PERMISOS, plano, camino, proyecto, punta };
