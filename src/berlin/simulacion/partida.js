// Las reglas de Berlín. Dos mitades con las mismas funciones: la que lleva el jugador y la que lleva la máquina. No sabe nada del dibujo.
// Tiempo: P.mes cuenta meses desde julio de 1945 (0). Un paso es una semana hasta 1950, media quincena hasta 1962 y un mes después.
import { EDIFICIOS as E, LIMPIAR, REPARAR, PERMISOS, OESTE, ESTE } from './catalogo.js';
import { arruinar, dado, limitar as lim, plano } from './ciudad.js';
import { cuando, fecha } from './tiempo.js';
import { CARTAS } from './cartas.js';
import { SUCESOS, AZAR } from './sucesos.js';
import { mandar, decidir } from './rival.js';
import { nacerFamilias, vivirFamilias } from './familias.js';
import { unir, vivirUnida } from './union.js';
import { DESPUES } from './despues.js';
import { RAMAS, TRAMAS } from './ramas.js';
import { cargo as cargoDe, formar, intrigar, nombra, rival as rivalDe } from './gabinete.js';
import { factor, impide, precio, siguiente } from './mejoras.js';
import { nacerPrensa, imprimir, apuntar } from './prensa.js';

const TODOS = [...SUCESOS, ...RAMAS, ...DESPUES], SUELTOS = [...AZAR, ...TRAMAS];

export const VERSION = 1;
export { cuando, fecha };
const FRIO = [1.2, 1.1, 0.6, 0.2, 0.05, 0.04, 0.04, 0.04, 0.05, 0.25, 0.6, 1]; // de enero a diciembre
export const HABIL = [1, 0.58, 0.1, 0]; // lo que se puede habitar según el daño
export const PLANES = { casas: { nombre: 'Techo', texto: 'Más ladrillo para casas. Las fábricas y las tiendas esperan.', de: 'casas nuevas' }, hierro: { nombre: 'Hierro', texto: 'Fábricas primero. Moscú aplaude; la cola, menos.', de: 'fábricas en marcha' }, pan: { nombre: 'Pan y medias', texto: 'Que haya algo detrás del mostrador. A Moscú le parece una frivolidad.', de: 'género en las tiendas' } };
export const ELECCIONES = [cuando(1946, 10, 20), cuando(1948, 12, 5), cuando(1950, 12, 3), cuando(1954, 12, 5), cuando(1958, 12), cuando(1963, 2), cuando(1967, 3), cuando(1971, 3), cuando(1975, 3), cuando(1979, 3), cuando(1981, 5), cuando(1985, 3), cuando(1989, 1)];

const lado = (k) => ({
  k, pob: k ? 1060000 : 1790000, com: k ? 1100 : 1500, car: k ? 260 : 340, mat: k ? 60 : 70, din: k ? 6 : 30, brig: k ? 36 : 52, hilos: 2, ani: 34, pat: 50, lib: k ? 38 : 58, miedo: k ? 26 : 12, prd: 0.42, conf: 30, tasa: 20, turno: 1, foco: -1, cola: [],
  rep: k ? [35, 25, 40, 0] : null, plan: null, vig: 0, deuda: 0, fugas: 0, muertos: 0, mentira: 0, nivel: 25, s: { com: 0.7, cal: 0.8, tec: 0.5, tra: 0.6, bie: 0.15, ser: 0.3 }, cartas: {}, flujo: { in: {}, out: {} }, hechas: { limpiar: 0, reparar: 0 }, tel: null, bonos: [], mandato: 0,
});

export function crear(mapa, { lado: jug = OESTE, semilla = 1, bots = false } = {}) {
  const red = plano(mapa), az = dado(semilla * 2654435 + 99);
  const P = { v: VERSION, semilla, lado: jug, bots, mes: 0, tic: 0, lados: [lado(OESTE), lado(ESTE)], ten: 18, bal: 0, des: 30, ref: 0, muro: 0, bloqueo: 0, unida: null, m: {}, ecos: [], vistos: {}, cola: [], decision: null, noticias: [], activos: [], serie: [], hitos: {}, caracter: (semilla * 7 + jug + 2) % 3, red, mapa, az, cambios: new Set(), avisos: [] };
  arruinar(red, mapa, az);
  repartoInicial(P); P.familias = nacerFamilias(P); formar(P); P.prensa = nacerPrensa(P);
  for (const l of P.lados) { const b = new Map(); for (const p of red.parcelas.values()) if (p.l === l.k) b.set(p.b, (b.get(p.b) ?? 0) + (p.d === 1 ? 1 : 0)); l.foco = [...b].sort((x, y) => y[1] - x[1])[0][0]; }
  P.lados[jug].foco = -1; if (bots) P.lados[jug].foco = P.lados[jug].foco < 0 ? 0 : P.lados[jug].foco;
  contar(P); return P;
}

/** Lo que ya había: fábricas, tiendas, escuelas y hospitales repartidos, tan tocados como lo demás. */
function repartoInicial(P) {
  for (const p of P.red.parcelas.values()) {
    const u = P.az(), t = P.red.tramos.get(p.t).tipo;
    p.k = u < 0.04 ? (p.l ? 'veb' : 'industria') : u < (t > 1 ? 0.17 : 0.07) ? (p.l ? (u < 0.09 ? 'tienda' : 'altbau') : 'comercio') : u > 0.985 ? 'escuela' : u > 0.979 ? 'hospital' : u > 0.976 ? 'carbonera' : u > 0.97 ? 'cine' : 'altbau';
  }
}

// ---- cuentas de los solares ----
export const dueno = (P, p) => (P.unida ? 2 : p.l);
export const vale = (p) => (p.obra ? 0 : HABIL[p.d]);
export function contar(P) {
  const nuevo = () => ({ casa: 0, empleo: 0, cab: 0, sal: 0, gus: 0, ale: 0, com: 0, ahorra: 0, car: 0, tie: 0, prod: 0, vig: 0, hil: 0, onda: 0, esc: 0, mes: 0, mano: 0, pat: 0, tur: 0, cap: 0, n: {}, dano: [0, 0, 0, 0], e: 0, obras: 0, permisos: [0, 0, 0, 0, 0], total: 0, barrios: {} });
  const A = [nuevo(), nuevo()];
  for (const p of P.red.parcelas.values()) {
    const a = A[p.l], x = E[p.k], v = vale(p); a.total++; a.dano[p.d]++; a.e += p.e; if (p.z) a.permisos[p.z]++;
    const b = (a.barrios[p.b] ??= [0, 0, 0]); b[0]++; if (p.e) b[1]++; if (p.d === 0 && !p.obra) b[2]++;
    if (p.obra) { a.obras++; continue; } if (p.d === 3 || !x) continue;
    const f = factor(p); if (x.casa) a.casa += x.casa * v; if (x.empleo) a.empleo += x.empleo * (p.k === 'altbau' ? v : p.d ? v * 0.8 : p.k === 'industria' ? f : 1);
    if (p.d === 1 ? x.tienda : 0) a.tie += x.tienda * 0.5;
    if (p.d) { if (x.prod) a.prod += x.empleo * v * 0.7; continue; }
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
export const coste = (P, k, p, l) => { const x = E[k]; let d = 0; const m = x.m ?? 0; if (l.k !== ESTE) { const falta = Math.max(0, m - l.mat); d = (x.d ?? 0) + (P.mes >= cuando(1948, 7) ? falta * 0.4 : 0); } if (l.pufo && d) d *= 1 + l.pufo / 160; return { m, d: Math.round(d * 10) / 10, h: (x.h ?? 1) + (p ? p.e * LIMPIAR.h : 0) }; };
export function abierto(P, k, l) { const x = E[k], a = fecha(P.mes).a; if (x.lado !== undefined && x.lado !== l.k && !(l.k === 2 && (x.lado === 2 || k === 'social'))) return false; return !(x.desde && a < x.desde) && !(x.hasta && a > x.hasta); }
export function puede(P, k, p, l) {
  if (!p) return 'Aquí no hay solar.';
  if (dueno(P, p) !== l.k) return 'Eso está al otro lado.';
  if (p.obra) return 'Ya hay obra.'; if (p.d < 2) return 'Ahí hay un edificio en pie.';
  if (E[k].solo) return 'Eso lo construye un inversor: dale permiso.'; if (!abierto(P, k, l)) return 'Todavía no se construye eso.';
  if (E[k].tope && (cuentas(P, l.k).n[k] ?? 0) >= E[k].tope) return 'Con las que hay, sobra.';
  const c = coste(P, k, p, l); if (l.k === ESTE || P.mes < cuando(1948, 7)) { if (l.mat < c.m) return `Faltan ladrillos: hacen falta ${c.m} y hay ${Math.floor(l.mat)}.`; }
  if (l.k !== ESTE && l.din < c.d) return P.mes < cuando(1948, 6, 20) ? 'No quedan cigarrillos para pagar.' : 'No hay dinero.'; return '';
}
export function construir(P, k, id, l) { const p = P.red.parcelas.get(id), n = puede(P, k, p, l); if (n) return n; const c = coste(P, k, p, l); l.mat = Math.max(0, l.mat - c.m); if (l.k !== ESTE) gasta(l, 'Obras', c.d); p.obra = { k, h: c.h, t: c.h, q: 0 }; p.z = 0; p.m = 0; l.cola.push(id); toca(P, p); return ''; }
export function ordenar(P, que, id, l) {
  const p = P.red.parcelas.get(id); if (!p || dueno(P, p) !== l.k || p.obra) return false;
  if (que === 'limpiar') { if (!p.e || p.d === 1 || p.m) return false; p.m = 1; } else if (que === 'reparar') { if (p.d !== 1 || p.m) return false; p.m = 2; } else return false;
  l.cola.push(id); toca(P, p); return true;
}
export function permiso(P, z, id, l) { const p = P.red.parcelas.get(id); if (!p || dueno(P, p) !== l.k || l.k === ESTE || p.obra || p.d < 2 || p.z === z) return false; if (z && !abierto(P, PERMISOS[z].k, l) && l.k !== 2) return false; p.z = z; toca(P, p); return true; }
export function derribar(P, id, l) { const p = P.red.parcelas.get(id); if (!p || dueno(P, p) !== l.k || p.obra || p.rf || p.d === 3) return p?.rf ? 'Está en obras.' : 'Ahí no hay nada que derribar.'; if (p.d === 2) return ordenar(P, 'limpiar', id, l) ? '' : 'Ya está pedido.'; if (p.k === 'altbau' && p.d === 0) l.ani -= 0.15; p.d = 2; p.e = 2; p.m = 0; p.z = 0; p.mj = 0; p.rf = 0; toca(P, p); return ''; }

/** Ampliar o modernizar: el edificio sigue abierto, a medias, hasta que acaban las cuadrillas. */
export function mejorar(P, id, l) { const p = P.red.parcelas.get(id); if (!p || dueno(P, p) !== l.k) return 'Eso está al otro lado.'; const n = impide(P, p, l); if (n) return n; const M = siguiente(p); l.mat -= M.m; const d = precio(P, M, l); if (d) gasta(l, 'Mejoras', d); p.rf = M.h; l.cola.push(id); toca(P, p); return ''; }
export const gana = (l, q, v) => { l.din += v; l.flujo.in[q] = (l.flujo.in[q] ?? 0) + v; };
export const gasta = (l, q, v) => { l.din -= v; l.flujo.out[q] = (l.flujo.out[q] ?? 0) + v; };

function acabar(P, p, l) {
  if (p.obra) { const o = p.obra; if (p.e) l.mat += p.e * LIMPIAR.da; p.k = o.k; p.obra = null; p.d = 0; p.e = 0; p.a = fecha(P.mes).a; p.mj = 0; p.rf = 0; (l.hechas[o.k] = (l.hechas[o.k] ?? 0) + 1); (P.hizo ??= {})[`${l.k}${o.k}`] = p.b; } else if (p.m === 1) { p.d = 3; p.k = ''; p.mj = 0; p.e = 0; p.m = 0; l.hechas.limpiar++; (P.hizo ??= {})[`${l.k}limpiar`] = p.b; } else if (p.m === 2) { p.d = 0; p.e = 0; p.m = 0; l.hechas.reparar++; (P.hizo ??= {})[`${l.k}reparar`] = p.b; }
  toca(P, p);
}
/** Las cuadrillas: primero lo que has pedido, en orden; lo que sobra va al barrio que tengas señalado. */
export function cuadrillas(P, l, dt) {
  let j = l.brig * dt * (P.mods?.obra ?? 1); const tope = 2.5 * dt; l.ocio = 0;
  const trabaja = (p) => {
    if (p.obra) { const v = Math.min(j, tope, p.obra.h); p.obra.h -= v; j -= v; if (p.obra.h < 0.001) { acabar(P, p, l); return true; } return false; }
    if (p.rf) { const v = Math.min(j, tope, p.rf); p.rf -= v; j -= v; if (p.rf < 0.001) { p.rf = 0; p.mj = (p.mj ?? 0) + 1; l.hechas.mejoras = (l.hechas.mejoras ?? 0) + 1; toca(P, p); return true; } return false; }
    if (p.m === 1) { const v = Math.min(j, tope, p.e); p.e -= v; j -= v; l.mat += v * LIMPIAR.da; if (Math.floor(p.e) !== Math.floor(p.e + v)) toca(P, p); if (p.e < 0.001) { acabar(P, p, l); return true; } return false; }
    if (p.m === 2) { if (!p.rp) { if (l.mat < REPARAR.m && l.k === ESTE) return false; if (l.mat >= REPARAR.m) l.mat -= REPARAR.m; else if (P.mes > cuando(1948, 7) && l.din > 3) gasta(l, 'Obras', 2); else return false; p.rp = REPARAR.h; } const v = Math.min(j, tope, p.rp); p.rp -= v; j -= v; if (p.rp < 0.001) { p.rp = 0; acabar(P, p, l); return true; } return false; }
    return true;
  };
  const queda = []; for (const id of l.cola) { const p = P.red.parcelas.get(id); if (!p || (!p.obra && !p.m && !p.rf)) continue; if (j <= 0.0001 || !trabaja(p)) queda.push(id); } l.cola = queda;
  if (j > 0.5 * dt && l.foco >= 0) {
    let n = Math.ceil(j / (2 * dt)) + 1; const cand = [];
    for (const p of P.red.parcelas.values()) if (dueno(P, p) === l.k && p.b === l.foco && !p.obra && !p.m && !p.z && (p.d === 1 || p.d === 2)) cand.push(p);
    const pocos = l.mat < 40 ? -1 : 1; cand.sort((a, b) => (a.d - b.d) * pocos || a.t - b.t || a.id - b.id); // primero lo que se puede salvar, y calle a calle
    for (const p of cand) { if (n-- <= 0) break; if (p.d === 1 && l.mat < REPARAR.m && P.mes < cuando(1948, 7)) continue; ordenar(P, p.d === 1 ? 'reparar' : 'limpiar', p.id, l); if (j > 0) trabaja(p); }
    if (!cand.length) { const b = cuentas(P, l.k).barrios, s = Object.entries(b).filter(([, v]) => v[1]).sort((x, y) => y[1][1] - x[1][1])[0]; if (l.k === P.lado || l.k === 2) aviso(P, 'barrio', `${P.mapa.barrios[l.foco][0]}: no queda escombro. ${s ? `Las cuadrillas pasan a ${P.mapa.barrios[s[0]][0]}.` : 'La ciudad está limpia.'}`); l.foco = s ? +s[0] : -1; }
  }
  l.ocio = lim(j / Math.max(0.01, l.brig * dt), 0, 1);
}

// ---- lo que manda el patrón y lo que se gasta ----
const bono = (l, k) => l.bonos.reduce((s, b) => s + (b[k] ?? 0), 0);
export function tiempo(P) { const { a, m } = fecha(P.mes); return FRIO[m - 1] * (a === 1947 && m < 4 ? 1.55 : a === 1946 && m === 12 ? 1.35 : a === 1979 && m < 3 ? 1.4 : 1); }
function abasto(P, l, A, dt) {
  const miles = l.pob / 1000, a = P.mes / 12, frio = tiempo(P), cerco = l.k === OESTE && P.bloqueo ? P.bloqueo : 0;
  const base = (lim(0.8 + a * 0.05, 0.8, 1.02) + lim((a - 6) * 0.035, 0, 0.28)) * (0.86 + l.pat / 360), vuelo = cerco ? lim(0.5 + 0.045 * (P.mes - P.m.cerco) + (P.m.vuelos ?? 0), 0.45, 1) : 1;
  const viveres = miles * base * vuelo * (1 + bono(l, 'com')), verano = [0, 0, 0, 0.6, 1, 1.3, 1.5, 1.5, 1.3, 0.8, 0, 0][fecha(P.mes).m - 1];
  const huerto = A.com * verano * 1.2; l.com += (viveres + huerto) * dt; l.llega = { com: viveres, huerto, vuelo: cerco ? vuelo : 0 };
  const come = miles * (1 - Math.min(0.1, A.ahorra)) * [0.94, 1, 1.05][l.turno] * dt, hay = Math.min(l.com, come); l.com -= hay; l.com = Math.min(l.com, miles * 2.5); l.s.com += (hay / come - l.s.com) * Math.min(1, dt * 1.5); l.gasta = { com: come / dt };
  const cabe = 150 + A.car, carbon = miles * (0.42 + l.pat / 900 + Math.min(0.1, a * 0.008)) * (cerco ? vuelo * 0.8 : 1) * (1 + bono(l, 'car')); l.cabe = cabe + miles * 0.9;
  l.car += carbon * dt; const q = miles * frio * dt * (P.mes > cuando(1965) ? 0.8 : 1), arde = Math.min(l.car, q); l.car = Math.min(l.car - arde, l.cabe); l.llega.car = carbon; l.gasta.car = q / dt;
  l.s.cal += ((q ? arde / q : 1) - l.s.cal) * Math.min(1, dt * (frio > 0.5 ? 1.2 : 0.25));
  if (frio > 0.5) { const m = Math.max(0, 0.82 - l.s.cal) * 60 * frio * dt * (P.mes < 60 ? 1 : 0.15) * (1 - 0.5 * lim(A.sal / l.pob, 0, 1)); l.muertos += m; l.inv = (l.inv ?? 0) + m; } else if (l.inv && fecha(P.mes).m === 5) { l.pasado = Math.round(l.inv); l.inv = 0; }
}
function trabajo(P, l, A, dt) {
  const mano = l.pob * ((l.k === ESTE ? 0.5 : 0.45) + Math.min(0.05, A.mano)), puestos = A.empleo + l.brig * 700 + (l.k === ESTE ? l.pob * 0.09 : 40000), oc = Math.min(mano, puestos); l.paro = lim(1 - puestos / mano, 0, 1); l.faltan = lim(1 - mano / puestos, 0, 0.6); l.ocup = oc; l.mano = mano;
  const cab = lim(A.cab / l.pob, 0, 1), inv = l.k === ESTE ? 0.0009 + 0.0009 * (l.plan?.k === 'hierro' ? 1 : 0.35) + P.ref * 0.00001 : 0.0012 + l.conf * 0.00004;
  if (P.mes > 30) l.prd += l.prd * inv * (0.6 + 0.6 * cab) * dt * (l.k === ESTE ? 1 - l.miedo / 260 : 1) * (P.mes > cuando(1973, 10) ? 0.55 : 1) * (l.prd > 3 ? 0.6 : 1); else l.prd += 0.0025 * dt;
  return { mano, puestos, cab };
}
export function salida(P, l, A) { const f = (A.prod / 1000) * (1 - (l.faltan ?? 0)) * l.prd * (1 - lim(0.5 - l.ani / 100, 0, 0.3)) * (1 + bono(l, 'prod')); return { f, obra: (f * l.rep[0]) / 100 / 1.3, tiendas: (f * l.rep[1]) / 100, moscu: (f * l.rep[2]) / 100, div: (f * l.rep[3]) / 100 }; }
export const cuota = (P) => { const a = P.mes / 12; return P.lados[ESTE].f0 ? P.lados[ESTE].f0 * (a < 9 ? 0.36 : a < 20 ? 0.24 : 0.17) : 20; };

function paso(P, l, dt) {
  const A = P.A[l.k], o = P.lados[1 - l.k]; abasto(P, l, A, dt); const { cab } = trabajo(P, l, A, dt), pob = l.pob;
  l.bonos = l.bonos.filter((b) => b.hasta > P.mes);
  l.brig = (l.k ? 44 : 62) * [0.8, 1, 1.25][l.turno] * (0.7 + 0.55 * Math.min(2, l.prd)) * (0.6 + 0.4 * l.s.com) * (1 + bono(l, 'brig') + (l.vb ?? 0));
  if (l.k === ESTE) { // plan: tú repartes lo que sale de las fábricas
    const s = salida(P, l, A); l.sale = s; l.f0 = l.f0 ? l.f0 + (s.f - l.f0) * 0.04 * dt : s.f; l.mat = Math.min(700, l.mat + (s.obra * (l.plan?.k === 'casas' ? 1.25 : 1) + 3) * (1 - l.pufo / 90) * dt); gana(l, 'Exportación', s.div * 0.055 * dt);
    const pide = cuota(P), cumple = pide ? s.moscu / pide : 1; l.cumple = cumple; l.pat += lim((cumple - 1) * 1.6, -1.6, 0.7) * dt + Math.min(0.3, A.pat * 0.03) * dt;
    const gen = (s.tiendas * (l.plan?.k === 'pan' ? 1.3 : 1) * 5.4) / (pob / 1000) + bono(l, 'bie'), red = lim(A.tie / pob, 0, 1); l.genero = gen; l.reda = red; l.bie = gen * (0.3 + 0.7 * red); l.cola_ = lim(1 - l.bie / (0.25 + o.bie * 0.6), 0, 1);
    if (l.deuda) gasta(l, 'Intereses', l.deuda * 0.006 * dt);
  } else { // mercado: tú pones reglas, permisos y servicios
    const fuerte = P.mes >= cuando(1948, 6, 20) ? 1 : 0.55, imp = (l.ocup / 1000) * l.prd * (l.tasa / 20) * 0.052 * fuerte, ayuda = (l.pat / 50) * (P.mes < 36 ? 6 : P.mes < 80 ? 11 : 8 + 9 * Math.min(1.6, l.prd / 1.5)) * (P.bloqueo ? 1.2 : 1);
    gana(l, 'Impuestos', imp * dt); gana(l, 'Ayudas', ayuda * dt); gasta(l, 'Servicios', A.mes * (0.55 + l.prd * 0.45) * dt); gasta(l, 'Se pierde por el camino', imp * (l.pufo / 260) * dt); gasta(l, 'Oficinas y cartillas', (pob / 1e6) * 4.2 * (0.6 + 0.6 * l.prd) * dt); if (l.deuda) gasta(l, 'Intereses', l.deuda * 0.006 * dt);
    if (l.din > 60) l.din -= (l.din - 60) * 0.012 * dt; // lo que sobra también se pierde por los cajones
    const metaC = 42 + (l.pat - 50) * 0.25 - (l.tasa - 20) * 1.3 - (P.ten - 30) * 0.35 + (P.bloqueo ? -14 : 0) + (P.mes > 36 ? 8 : -8) + bono(l, 'conf'); l.conf += (lim(metaC, 3, 98) - l.conf) * 0.08 * dt;
    l.bie = lim(A.tie / pob, 0, 1.15) * l.prd * (P.mes < 36 ? 0.45 : 1) * (P.bloqueo ? 0.55 : 1) * (1 - (l.tasa - 20) * 0.006); l.cola_ = P.mes < 36 ? 0.6 : 0;
    inversores(P, l, A, dt);
  }
  if (l.din < 0) { l.deuda += -l.din; l.din = 0; if (l.deuda > 150 + 100 * l.prd) { l.deuda *= 0.6; l.pat -= 14; l.ani -= 8; P.hitos.quiebra = (P.hitos.quiebra ?? 0) + 1; noticia(P, l.k, 'Los acreedores perdonan una parte y cobran el resto en disgustos.', 'inventado', 3); } } else if (l.deuda && l.din > 40) { const v = Math.min(l.deuda, (l.din - 40) * 0.1 * dt); l.deuda -= v; l.din -= v; }
  const S = l.s; S.tec = lim(A.casa / pob, 0, 1.1); S.tra = lim(1 - l.paro * 2.2, 0, 1); S.ser = 0.35 * cab + 0.35 * lim(A.sal / pob, 0, 1) + 0.15 * lim(A.gus / pob, 0, 1.2) + 0.15 * lim(A.ale / pob, 0, 1.2);
  const norma = 0.35 + 0.65 * Math.max(l.bie, o.bie); S.bie = lim(l.bie / norma, 0, 1);
  const abs = 100 * (0.2 * lim((S.com - 0.55) / 0.45, 0, 1) + 0.12 * S.cal + 0.22 * lim((S.tec - 0.3) / 0.7, 0, 1) + 0.1 * S.tra + 0.22 * lim(l.bie / 2.2, 0, 1) + 0.14 * S.ser); l.nivel += (abs - l.nivel) * Math.min(1, 0.25 * dt);
  // seguridad del Estado: saber más cuesta que la gente hable menos
  l.vig = l.k === ESTE ? A.vig : 0; const metaM = l.k === ESTE ? 14 + l.vig * 8 + bono(l, 'miedo') : 7 + bono(l, 'miedo'), metaL = l.k === ESTE ? 46 - l.vig * 4.5 + P.ref * 0.4 - (P.muro === 1 ? 8 : 0) + bono(l, 'lib') : 72 - Math.max(0, P.ten - 50) * 0.2 + bono(l, 'lib');
  l.miedo += (lim(metaM, 0, 100) - l.miedo) * 0.06 * dt; l.lib += (lim(metaL, 0, 100) - l.lib) * 0.05 * dt;
  const compara = lim((l.nivel - o.nivel) * 0.22, -10, 8) * (P.muro === 1 && o.k ? 0.5 : 1), metaA = 14 - Math.min(17, P.mes * 0.034) + l.nivel * 0.68 + (S.com < 0.9 ? -(0.9 - S.com) * 45 : 0) + compara + (l.lib - 50) * 0.14 - l.miedo * 0.12 - (l.turno === 2 ? 3 : 0) - (P.ten > 70 ? 4 : 0) + bono(l, 'ani');
  l.ani += (lim(metaA, 2, 96) - l.ani) * 0.12 * dt; l.metaA = metaA;
  l.hilos = Math.min(12, l.hilos + (0.16 + Math.min(1.2, A.hil) * 0.22 + l.vig * 0.03) * dt); l.pat = lim(l.pat + (50 - l.pat) * 0.012 * dt, 0, 100); l.ani = lim(l.ani, 0, 100); l.conf = lim(l.conf, 0, 100);
  // vuelve gente del campo y del frente mientras haya sitio
  const sitio = lim(A.casa / pob + 0.55, 0.6, 1.3) - 1; l.pob += l.pob * lim(sitio * 0.0016 + (l.ani - 45) * 0.00001 + (l.k === ESTE ? 0.0005 : -0.0003) + (P.mes < 14 ? 0.004 : 0), -0.002, 0.005) * dt; if (l.k === OESTE && P.mes > cuando(1962)) l.pob += l.pob * lim((1950000 - l.pob) / 1950000, -0.02, 0.05) * 0.03 * dt;
}
/** Inversores: solo donde hay permiso, y con ganas según confianza, impuestos y lo que falte. */
export function demanda(P, l, A) { const pob = l.pob; return { 1: lim(1.15 - A.casa / pob, 0, 1), 2: lim(1.05 - A.tie / pob, 0.03, 1), 3: lim(l.paro * 3 + 0.12, 0.05, 1), 4: P.mes > cuando(1956) ? lim(l.paro * 2 + l.prd * 0.14, 0, 1) : 0 }; }
function inversores(P, l, A, dt) {
  const D = demanda(P, l, A), con = (l.conf / 50) * (P.mes < 36 ? 0.18 : 1) * (P.bloqueo ? 0.3 : 1) * (1 + bono(l, 'inv')); l.interes = {};
  const z = [[], [], [], [], []]; for (const p of P.red.parcelas.values()) if (p.z && !p.obra && dueno(P, p) === l.k) z[p.z].push(p);
  for (const k of [1, 2, 3, 4]) {
    l.interes[k] = D[k] * con; if (!z[k].length) continue; l.gana_ ??= {}; l.gana_[k] = (l.gana_[k] ?? 0) + Math.min(8, z[k].length * 0.3) * D[k] * con * 1.1 * dt; let n = Math.floor(l.gana_[k]); l.gana_[k] -= n;
    while (n-- > 0 && z[k].length) { const p = z[k].splice(Math.floor(P.az() * z[k].length), 1)[0]; p.obra = { k: PERMISOS[k].k, h: E[PERMISOS[k].k].h + p.e, t: E[PERMISOS[k].k].h + p.e, q: 1 }; p.z = 0; (l.priv ??= []).push(p.id); toca(P, p); }
  }
  // los dueños arreglan lo suyo sin que nadie se lo pida, si esperan cobrar alquiler
  if (P.mes > 37) { l.suyo = (l.suyo ?? 0) + 3.2 * con * dt; while (l.suyo >= 1) { l.suyo--; const c = [...P.red.parcelas.values()].filter((p) => p.d === 1 && !p.m && dueno(P, p) === l.k); if (!c.length) break; const p = c[Math.floor(P.az() * c.length)]; p.d = 0; p.e = 0; toca(P, p); } }
  const q = []; for (const id of l.priv ?? []) { const p = P.red.parcelas.get(id); if (!p?.obra) continue; p.obra.h -= 0.8 * dt; if (p.obra.h <= 0) acabar(P, p, l); else q.push(id); } l.priv = q;
}
export { inversores, abasto, trabajo };

/** Gente que se marcha de un lado a otro. Con la ciudad abierta basta un billete de tren. */
function marchas(P, dt) {
  const [w, e] = P.lados, tira = (l) => l.nivel * 0.55 + l.lib * 0.3 + l.ani * 0.25 - l.miedo * 0.15, dif = tira(w) - tira(e), paso = P.muro === 1 ? 0.004 : P.muro === 2 ? 0.45 : 1, cal = 1 + P.activos.reduce((s, a) => s + (a.fuga ?? 0), 0);
  const v = (dif > 0 ? e : w).pob * lim(Math.abs(dif) - 4, 0, 40) * 0.00019 * paso * cal * dt;
  if (dif > 0) { e.pob -= v; w.pob += v * 0.25; e.fugas += v; } else { w.pob -= v; e.pob += v * 0.6; w.fugas += v; } P.marcha = ((dif > 0 ? 1 : -1) * v) / dt; P.tira = [tira(w), tira(e)];
}

// ---- consecuencias ----
export function aplicar(P, k, e, sub = '') {
  if (!e) return; const l = k === 2 || P.unida ? P.unida : P.lados[k], o = P.unida ?? P.lados[1 - k];
  if (e.din) (e.din > 0 ? gana : gasta)(l, 'Decisiones', Math.abs(e.din) * (P.mes > 200 ? Math.max(1, l.prd * 0.7) : 1)); if (e.mat) l.mat = Math.max(0, l.mat + e.mat); if (e.com) l.com = Math.max(0, l.com + (e.com * l.pob) / 1e6); if (e.car) l.car = Math.max(0, l.car + (e.car * l.pob) / 1e6);
  for (const q of ['ani', 'pat', 'lib', 'miedo', 'conf', 'hilos']) if (e[q] && l[q] !== undefined) l[q] = lim(l[q] + e[q], 0, q === 'hilos' ? 12 : 100);
  if (e.pob) l.pob *= 1 + e.pob / 100; if (e.prd) l.prd *= 1 + e.prd / 100; if (e.deuda) { l.deuda += e.deuda; l.din += e.deuda; } if (e.mentira) l.mentira = Math.max(0, (l.mentira ?? 0) + e.mentira); if (e.costura && P.unida) P.unida.costura = lim(P.unida.costura + e.costura, 0, 100); if (e.mando && P.unida) P.unida.mando = lim(P.unida.mando + e.mando, 0, 100); if (e.alq && P.unida) P.unida.alq = lim(P.unida.alq + e.alq, 0, 100);
  for (const [q, n] of [['ten', 100], ['des', 100], ['ref', 100]]) if (e[q]) P[q] = lim(P[q] + (q !== 'ten' && e[q] > 0 ? e[q] * (1 - P[q] / 115) : e[q]), 0, n); if (e.bal) P.bal = lim(P.bal + e.bal * (e.bal * P.bal > 0 ? 1 - Math.abs(P.bal) / 110 : 1), -100, 100);
  if (e.pufo) l.pufo = lim((l.pufo ?? 0) + e.pufo, 0, 45); if (e.jefe && l.gab) for (const [q, v] of Object.entries(e.jefe)) { const g = l.gab[q === 'rival' ? (P.m.golpista && l.gab[P.m.golpista] ? P.m.golpista : rivalDe(l)) : q]; if (g) { if (v.pod) g.pod = lim(g.pod + v.pod, 0, 100); if (v.lea) g.lea = lim(g.lea + v.lea, 0, 100); if (v.visto) g.visto = 1; } }
  if (e.muro !== undefined) { P.muro = e.muro; P.m.muro = P.mes; } if (e.bono) l.bonos.push({ ...e.bono, hasta: P.mes + (e.bono.dura ?? 12), por: e.bono.por ?? sub }); if (e.m) Object.assign(P.m, e.m); if (e.eco) P.ecos.push({ mes: P.mes + e.eco[0], id: e.eco[1], k }); if (e.rep && l.rep) l.rep = e.rep; if (e.otro && !P.unida) aplicar(P, 1 - k, e.otro, sub); if (e.obra) regalo(P, k, e.obra); void o;
}
function regalo(P, k, [q, n]) { const c = [...P.red.parcelas.values()].filter((p) => p.d >= 2 && !p.obra && !p.m && (k === 2 || p.l === k)).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y)); for (const p of c.slice(0, n)) { p.k = q; p.d = 0; p.e = 0; p.z = 0; p.a = fecha(P.mes).a; toca(P, p); } }
export function noticia(P, k, t, tipo = 'inventado', peso = 1, extra) { P.noticias.push({ mes: P.mes, k, t, tipo, peso, ...extra }); if (P.noticias.length > 260) P.noticias.splice(0, 60); }
export function aviso(P, clase, t, extra) { P.avisos.push({ clase, t, mes: P.mes, ...extra }); if (P.avisos.length > 40) P.avisos.shift(); }

// ---- cartas entre los dos lados ----
export const cartasDe = (P, l) => (P.unida ? [] : CARTAS.filter((c) => (c.lado === undefined || c.lado === l.k) && P.mes >= cuando(c.desde ?? 1945) && (!c.hasta || P.mes < cuando(c.hasta)) && (!c.si || c.si(P, l))));
export const costeCarta = (c, l) => ({ hilos: c.hilos ?? 0, din: c.din ?? 0, com: c.com ?? 0 });
export function noJuega(P, c, l) { const x = costeCarta(c, l); if ((l.cartas[c.id] ?? -99) + (c.espera ?? 12) > P.mes) return `Hay que esperar ${Math.ceil(l.cartas[c.id] + (c.espera ?? 12) - P.mes)} meses.`; if (l.hilos < x.hilos) return 'Faltan hilos de los que tirar.'; if (x.din && l.din < x.din) return 'No hay dinero.'; if (x.com && l.com < (x.com * l.pob) / 1e6) return 'No hay comida de sobra.'; return ''; }
export function jugar(P, id, l) {
  const c = CARTAS.find((q) => q.id === id); if (!c || noJuega(P, c, l)) return null; const x = costeCarta(c, l), o = P.lados[1 - l.k]; l.hilos -= x.hilos; if (x.din) gasta(l, 'Al otro lado', x.din); if (x.com) l.com -= (x.com * l.pob) / 1e6; l.cartas[id] = P.mes; l.jugadas = (l.jugadas ?? 0) + 1;
  const pilla = P.az() < lim((c.riesgo ?? 0) * (0.7 + (o.vig ?? 0) * 0.12 + (P.muro === 1 ? 0.2 : 0)), 0, 0.92), e = pilla ? c.mal : c.bien, tx = (pilla ? c.sale[1] : c.sale[0]); aplicar(P, l.k, e, c.nombre); if (c.dura && !pilla) P.activos.push({ id, l: l.k, hasta: P.mes + c.dura, fuga: c.fuga ?? 0, cada: c.cada });
  noticia(P, l.k, tx, 'inventado', 2, { carta: id }); if (l.k !== P.lado) aviso(P, 'otro', c.visto?.[pilla ? 1 : 0] ?? tx, { carta: id, pilla }); o.recibe = { id, mes: P.mes, pilla, l: l.k }; return { pilla, t: tx };
}

// ---- sucesos con fecha, ecos y azar ----
const cabe = (P, s) => (s.lado === undefined || s.lado === P.lado || P.unida) && (!s.si || s.si(P));
export function ponDecision(P, s, k = P.lado) { const K = P.unida ? 2 : k, N = (t) => nombra(P, t, K), op = s.op.filter((o) => !o.si || o.si(P)); P.cola.push({ id: s.id, k: P.unida ? 2 : k, de: s.de, tipo: s.tipo, titulo: s.titulo, texto: N(typeof s.texto === 'function' ? s.texto(P) : s.texto), op: op.map((o) => ({ t: N(o.t), n: N(o.n ?? ''), e: o.e, d: o.d && N(o.d), i: s.op.indexOf(o) })), foto: s.foto, clase: s.clase }); }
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
export function elegir(P, i) { const d = P.decision; if (!d) return null; const o = d.op[i]; if (!o) return null; P.decision = null; aplicar(P, d.k, o.e, d.titulo); (P.elegido ??= []).push([d.id, o.i ?? i, Math.round(P.mes)]); apuntar(P, d.id, o.i ?? i, d.k, d.titulo, o.t); delete P.m.golpista; if (o.d) noticia(P, d.k, o.d, 'inventado', 2, { titulo: d.titulo }); if (P.m.unirse) { delete P.m.unirse; unir(P); } return o; }

// ---- Washington y Moscú llaman: un encargo con plazo ----
export const ENCARGOS = [
  { id: 'e-limpia', lado: 0, desde: 1945, hasta: 1950, t: 'Queremos ver calles. {n} solares limpios.', mira: (l) => l.hechas.limpiar, n: 40, plazo: 10, da: { pat: 7, din: 12 } },
  { id: 'e-tiendas', lado: 0, desde: 1949, t: 'La prensa viene en unos meses. {n} tiendas nuevas y con luz.', mira: (l) => l.hechas.comercio ?? 0, n: 8, plazo: 24, da: { pat: 7, din: 20 } },
  { id: 'e-social', lado: 0, desde: 1950, hasta: 1985, t: 'Un votante con techo es un votante tranquilo. {n} viviendas sociales.', mira: (l) => l.hechas.social ?? 0, n: 8, plazo: 24, da: { pat: 6, din: 25 } },
  { id: 'e-escuela', lado: 0, desde: 1947, t: 'Escuelas. {n}. Y que se vea la placa.', mira: (l) => l.hechas.escuela ?? 0, n: 3, plazo: 18, da: { pat: 6, din: 14 } },
  { id: 'm-limpia', lado: 1, desde: 1945, hasta: 1950, t: 'El centro no puede seguir así cuando venga la delegación. {n} solares limpios.', mira: (l) => l.hechas.limpiar, n: 30, plazo: 10, da: { pat: 7, mat: 30 } },
  { id: 'm-veb', lado: 1, desde: 1948, t: 'Fábricas. {n}. Lo demás es literatura.', mira: (l) => l.hechas.veb ?? 0, n: 4, plazo: 20, da: { pat: 8, mat: 50 } },
  { id: 'm-casas', lado: 1, desde: 1950, t: '{n} casas nuevas para quienes las construyen. Habrá fotógrafo.', mira: (l) => (l.hechas.pisos ?? 0) + (l.hechas.palacio ?? 0) + (l.hechas.panel ?? 0), n: 10, plazo: 24, da: { pat: 7, mat: 60 } },
  { id: 'm-cultura', lado: 1, desde: 1947, t: 'Hace falta alegría organizada. {n} casas de cultura.', mira: (l) => l.hechas.cultura ?? 0, n: 2, plazo: 18, da: { pat: 6, com: 120 } },
];
function patron(P, l) {
  const T = l.tel; if (T) { const c = ENCARGOS.find((q) => q.id === T.id), va = c.mira(l) - T.de; T.va = va; if (va >= T.n) { aplicar(P, l.k, c.da, 'Encargo cumplido'); if (l.k === P.lado) aviso(P, 'bien', `${l.k ? 'Moscú' : 'Washington'} da las gracias. Traducido: no ha llamado.`); l.tel = null; l.cumplidos = (l.cumplidos ?? 0) + 1; l.tr = P.mes + 8; } else if (P.mes > T.hasta) { l.pat -= 5; if (l.k === P.lado) aviso(P, 'mal', `Se pasó el plazo. ${l.k ? 'Moscú toma nota, y allí las notas se guardan.' : 'Washington está «decepcionado», que es peor que enfadado.'}`); l.tel = null; l.tr = P.mes + 6; } return; }
  if (P.mes < (l.tr ?? 5)) return; const c = ENCARGOS.filter((q) => q.lado === l.k && P.mes >= cuando(q.desde) && (!q.hasta || P.mes < cuando(q.hasta)) && q.id !== l.ult); if (!c.length) return; const x = c[Math.floor(P.az() * c.length)], n = Math.round(x.n * (1 + Math.min(1, P.mes / 240) * 0.5)); l.ult = x.id; l.tel = { id: x.id, n, de: x.mira(l), hasta: P.mes + x.plazo, t: x.t.replace('{n}', n), va: 0 }; if (l.k === P.lado) aviso(P, 'telegrama', l.tel.t);
}
/** El plan del Este: una meta por periodo, y al acabar, la verdad o la otra. */
export const PERIODOS = [[1949, 1951], [1951, 1956], [1956, 1961], [1961, 1966], [1966, 1971], [1971, 1976], [1976, 1981], [1981, 1986], [1986, 1991]];
const mideP = (P, k) => { const l = P.lados[1], a = P.A[1]; return k === 'casas' ? (l.hechas.pisos ?? 0) + (l.hechas.palacio ?? 0) + (l.hechas.panel ?? 0) : k === 'hierro' ? (a.n.veb ?? 0) : Math.round((l.genero ?? 0) * 100); };
export function ponPlan(P, k) { const l = P.lados[1], [, b] = PERIODOS.find(([x, y]) => P.mes >= cuando(x) - 0.01 && P.mes < cuando(y) - 0.01) ?? [0, 1951], de = mideP(P, k), an = Math.max(1, b - fecha(P.mes).a); l.plan = { k, de, meta: de + (k === 'casas' ? 6 * an : k === 'hierro' ? Math.ceil(1.3 * an) : Math.round(7 * an)), hasta: cuando(b) }; }
export function planVa(P) { const p = P.lados[1].plan; return p ? lim((mideP(P, p.k) - p.de) / Math.max(1, p.meta - p.de), 0, 1.5) : 0; }
function planes(P) {
  const l = P.lados[1], jug = P.lado === ESTE; if (P.unida || P.mes < cuando(1949)) return; if (l.plan && P.mes < l.plan.hasta) return; if (P.m.planEspera) return;
  const va = planVa(P), viejo = l.plan, elige = Object.entries(PLANES).map(([k, x]) => ({ t: `${x.nombre}: ${x.texto}`, e: { m: { planK: k } } })); l.plan = null;
  if (jug && !P.bots) { P.m.planEspera = 1; if (viejo) ponDecision(P, { id: 'plan-fin', de: 'Comisión del Plan', tipo: 'inventado', titulo: va >= 1 ? 'El plan se ha cumplido' : 'El plan no llega', texto: `Prometiste ${PLANES[viejo.k].de}. Se ha hecho el ${Math.round(va * 100)} % de lo prometido. El informe sale mañana y todavía está en blanco.`, op: va >= 1 ? [{ t: 'Publicarlo tal cual', e: { pat: 8, ani: 4 } }, { t: 'Subirlo al 130 %, ya puestos', e: { pat: 12, mentira: 2, eco: [40, 'mentira'] } }] : [{ t: 'Decir la verdad', e: { pat: -8, ani: 2, lib: 2, ref: 3 } }, { t: 'Poner 103 %', n: 'Nadie lo comprobará esta semana.', e: { pat: 5, mentira: 3, eco: [36, 'mentira'] } }, { t: 'Culpar al tiempo y a un subsecretario', e: { pat: -2, miedo: 3, ani: -2 } }] }); ponDecision(P, { id: 'plan', de: 'Comisión del Plan', tipo: 'basado', titulo: 'Un plan nuevo', texto: 'Hay que prometer algo. Conviene que sea una sola cosa: tres promesas ya son un discurso.', op: elige }); } else { if (viejo) aplicar(P, 1, va >= 1 ? { pat: 8, ani: 3 } : P.az() < 0.6 ? { pat: 4, mentira: 3 } : { pat: -7 }); const k = l.s.tec < 0.8 ? 'casas' : l.bie < P.lados[0].bie * 0.5 ? 'pan' : 'hierro'; ponPlan(P, k); }
}
function urnas(P) {
  const l = P.lados[0], n = ELECCIONES.findIndex((m, i) => !P.vistos[`urna${i}`] && P.mes >= m); if (n < 0) return; P.vistos[`urna${n}`] = 1; const v = lim(22 + l.ani * 0.5 + (l.conf - 50) * 0.08 + (P.az() - 0.5) * 6 + (P.ten > 60 ? 3 : 0), 12, 78), gana_ = v >= 41; l.voto = v; l.mandato = gana_ ? 1 : 0;
  aplicar(P, 0, gana_ ? { ani: 3, conf: 5, hilos: 1 } : { conf: -10, pat: -4, bono: { inv: -0.25, dura: 16, por: 'Coalición' } }); const t = gana_ ? `Elecciones: tu lista saca el ${v.toFixed(1).replace('.', ',')} % y sigue al mando.` : `Elecciones: ${v.toFixed(1).replace('.', ',')} %. Hay que gobernar con otros tres partidos y una comisión.`; noticia(P, 0, t, 'inventado', 3); if (P.lado === OESTE) aviso(P, gana_ ? 'bien' : 'mal', t);
}

// ---- un paso ----
export const duracion = (mes) => (mes < cuando(1950) - 0.01 ? 0.25 : mes < cuando(1962) - 0.01 ? 0.5 : 1);
export function avanzar(P) {
  if (P.decision || P.cola.length) { if (!P.decision) P.decision = P.cola.shift(); if (!P.bots) return false; while (P.decision) { elegir(P, elegirBot(P, P.decision)); P.decision = P.cola.shift() ?? null; } }
  if (P.m.planK) { ponPlan(P, P.m.planK); delete P.m.planK; delete P.m.planEspera; }
  const dt = duracion(P.mes); P.mes = Math.round((P.mes + dt) * 100) / 100; P.tic++; contar(P);
  for (const l of P.unida ? [P.unida] : P.lados) l.flujo = Math.floor(P.mes) !== Math.floor(P.mes - dt) ? ((l.ayer = l.flujo), { in: {}, out: {} }) : l.flujo;
  if (P.unida) { vivirUnida(P, dt); intrigar(P, P.unida, dt); } else {
    for (const l of P.lados) { cuadrillas(P, l, dt); paso(P, l, dt); patron(P, l); intrigar(P, l, dt); }
    marchas(P, dt); planes(P); urnas(P);
    for (const a of P.activos) if (a.cada) { aplicar(P, a.l, Object.fromEntries(Object.entries(a.cada).map(([q, v]) => [q, typeof v === 'number' ? v * dt : Object.fromEntries(Object.entries(v).map(([w, z]) => [w, z * dt]))]))); } P.activos = P.activos.filter((a) => a.hasta > P.mes);
    P.ten = lim(P.ten + ((P.muro === 1 ? 24 : 30) - P.des * 0.25 - P.ten + 8) * 0.02 * dt, 0, 100); const [w, e] = P.lados; P.bal = lim(P.bal + (lim((e.nivel + e.ani - w.nivel - w.ani) * 0.012, -0.3, 0.3) - P.bal * 0.007) * dt, -100, 100); P.des = lim(P.des + ((P.mes > cuando(1969) ? 42 : 28) - P.des) * 0.02 * dt + (P.mes > cuando(1960) ? (40 - P.ten) * 0.003 * dt : 0), 0, 100); P.ref = lim(P.ref - P.ref * 0.007 * dt, 0, 100);
    if (e.pat < 12 && !(P.m.cese1 > P.mes)) { P.m.cese1 = P.mes + 48; tropiezo(P, 1); } if (w.pat < 12 && !(P.m.cese0 > P.mes)) { P.m.cese0 = P.mes + 48; tropiezo(P, 0); }
    for (const l of P.lados) if (l.k !== P.lado || P.bots) mandar(P, l, dt);
  }
  historia(P); vivirFamilias(P, dt); imprimir(P);
  if (P.m.unirse && !P.cola.length) { delete P.m.unirse; unir(P); }
  if (Math.floor(P.mes) !== Math.floor(P.mes - dt)) { const g = P.unida; P.serie.push(g ? [Math.floor(P.mes), Math.round(g.mitad[0].nivel), Math.round(g.mitad[1].nivel), Math.round(g.mitad[0].pob / 1000), Math.round(g.mitad[1].pob / 1000), Math.round(g.ani), Math.round(g.costura)] : [Math.floor(P.mes), Math.round(P.lados[0].nivel), Math.round(P.lados[1].nivel), Math.round(P.lados[0].pob / 1000), Math.round(P.lados[1].pob / 1000), Math.round(P.lados[P.lado].ani), Math.round(P.ten)]); }
  if (P.cola.length && !P.decision) P.decision = P.cola.shift(); return true;
}
function tropiezo(P, k) { const l = P.lados[k]; l.pat = 34; l.mat *= 0.5; l.din *= 0.5; l.ani -= 5; const t = k ? 'Moscú manda a un inspector. Durante unos meses firma él y tú sujetas la pluma.' : 'Washington congela las ayudas y envía a un señor con maletín. Se queda unos meses.'; noticia(P, k, t, 'inventado', 3); if (k === P.lado) aviso(P, 'mal', t); }
export function elegirBot(P, d) { return decidir(P, d, d.k, true); }

// ---- guardar y cargar ----
const FUERA = ['red', 'mapa', 'az', 'cambios', 'A', 'mods'];
export function guardar(P) { const o = {}; for (const k in P) if (!FUERA.includes(k)) o[k] = P[k]; o.r = P.az.lee(); const ks = Object.keys(E); o.ps = [...P.red.parcelas.values()].map((p) => [p.k ? ks.indexOf(p.k) : -1, p.d, p.e, p.m, p.z, p.a, p.obra ? [ks.indexOf(p.obra.k), p.obra.h, p.obra.t, p.obra.q] : 0, p.rp ?? 0, p.pr ?? 0, p.mj ?? 0, p.rf ?? 0]); return JSON.stringify(o); }
export function cargar(texto, mapa) {
  const o = JSON.parse(texto); if (o.v !== VERSION) throw new Error('Esta partida es de otra versión.'); const { ps, r, ...x } = o, red = plano(mapa), az = dado(1); az.pon(r); const P = { ...x, red, mapa, az, cambios: new Set() }, ks = Object.keys(E); let i = 0;
  for (const p of red.parcelas.values()) { const [k, d, e, m, z, a, b, rp, pr, mj, rf] = ps[i++]; Object.assign(p, { k: k < 0 ? '' : ks[k], d, e, m, z, a, obra: b ? { k: ks[b[0]], h: b[1], t: b[2], q: b[3] } : null }); if (rp) p.rp = rp; if (pr) p.pr = pr; if (mj) p.mj = mj; if (rf) p.rf = rf; } contar(P); return P;
}
/** Comprar género fuera con divisas (Este) o traer mercancía barata (los demás). */
export function importar(P, l) { const d = Math.round(10 * Math.max(1, l.prd)); if (l.din < d) return 'No hay dinero.'; if ((l.imp ?? -9) + 4 > P.mes) return 'Los barcos anteriores aún están llegando.'; l.imp = P.mes; gasta(l, 'Naranjas y café', d); l.bonos.push({ bie: 0.2 * l.prd, ani: 3, hasta: P.mes + 7, por: 'Naranjas' }); noticia(P, l.k, 'Llegan naranjas. Se forma una cola de gente contenta, que es un tipo de cola que no figuraba en los modelos.', 'inventado', 2, { titulo: 'Hay naranjas' }); return ''; }
export { cargoDe };
