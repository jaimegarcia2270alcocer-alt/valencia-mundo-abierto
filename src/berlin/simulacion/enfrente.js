// Lo que cada mitad cree de la otra. La verdad es la partida misma y no se enseña nunca; la calle la cuenta tarde y exagerada, y el ayuntamiento cuenta lo que quiera.
// Quien cree que al otro lado se vive mejor se acaba yendo, hasta que en agosto de 1961 se levanta el Muro.
import { limitar as lim } from './ciudad.js';
import { cuando, fecha } from './tiempo.js';
import { aviso, noticia, talla } from './partida.js';
import { DICEN, FIRMAS, PASA } from './sobres.js';

export const TEMAS = { casa: 'Casas', comida: 'Comida', tiendas: 'Tiendas', sueldo: 'Trabajo', libre: 'Libertad' };
const T = Object.keys(TEMAS);
// pes: parte de los vecinos. raiz: cuánto mejor tienen que verlo para hacer la maleta. w: en qué se fijan.
export const GRUPOS = {
  jovenes: { nombre: 'Los jóvenes', pes: 0.3, raiz: 5, w: { casa: 0.12, comida: 0.08, tiendas: 0.35, sueldo: 0.2, libre: 0.25 } },
  oficio: { nombre: 'Médicos, ingenieros y oficiales', pes: 0.12, raiz: 4, w: { casa: 0.2, comida: 0.05, tiendas: 0.2, sueldo: 0.35, libre: 0.2 } },
  familias: { nombre: 'Las familias con críos', pes: 0.38, raiz: 14, w: { casa: 0.4, comida: 0.25, tiendas: 0.15, sueldo: 0.15, libre: 0.05 } },
  mayores: { nombre: 'Los mayores', pes: 0.2, raiz: 22, w: { casa: 0.3, comida: 0.4, tiendas: 0.1, sueldo: 0.05, libre: 0.15 } },
};
export const CONTAR = [
  { nombre: 'No decir nada', texto: 'La calle se encarga sola de contarlo, y exagera.' },
  { nombre: 'Contar lo que se sabe', texto: 'Lo bueno y lo malo. Hoy escuece. Mañana le creen.' },
  { nombre: 'Decir que viven fatal', texto: 'Funciona hasta que alguien vuelve de visita con una bolsa.' },
];
/** Cómo se vive de verdad en una mitad, de 0 a 100 en cada cosa. No se enseña. */
export function verdad(P, l) {
  const s = l.s; return { casa: lim(((s.tec - 0.12) / 0.86) * 100, 0, 100), comida: lim(((s.com - 0.5) / 0.5) * 70 + lim(l.bie / 1.6, 0, 1) * 30, 0, 100), tiendas: lim((l.bie / 1.6) * 100, 0, 100), sueldo: lim(s.tra * 45 + lim(l.prd / 3.2, 0, 1) * 55, 0, 100), libre: lim(l.lib - l.miedo * 0.35, 0, 100) };
}
const suma = (w, v) => T.reduce((s, t) => s + w[t] * v[t], 0);
export const nacerVecino = () => ({ fe: 55, contar: 0, prensa: 0, abre: 1, oidos: 0, luce: 0, calle: null, cree: null, vacias: 0, falta: 0, acoge: 0, anyo: 0, ido: { jovenes: 0, oficio: 0, familias: 0, mayores: 0 }, sobres: [], i: 0, usadas: [], sig: 4.6, retenidas: 0 });
/** Lo que publica el ayuntamiento de la otra mitad, o nada. */
export function oficial(P, l) {
  const V = l.vec, A = verdad(P, l), B = verdad(P, P.lados[1 - l.k]); if (!V.contar) return null;
  return Object.fromEntries(T.map((t) => [t, V.contar === 1 ? lim(B[t] + ruido(P, l, t) * 0.5, 0, 100) : lim(Math.min(A[t] - 20, B[t] - 14), 3, 100)]));
}
const azar = (n) => { let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
/** Lo que se equivocan tus informadores: cambia cada medio año y encoge con más oídos. */
const ruido = (P, l, t) => (azar(P.semilla * 977 + l.k * 31 + T.indexOf(t) * 7 + Math.floor(P.mes / 6) * 131) - 0.5) * 2 * [26, 13, 5][l.vec.oidos];
/** Lo que seguramente pasa, según lo que sabes: diferencia con tu mitad, con su error. */
export const sospecha = (P, l, t) => verdad(P, P.lados[1 - l.k])[t] + ruido(P, l, t) - verdad(P, l)[t];

export function vivirEnfrente(P, l, dt) {
  const o = P.lados[1 - l.k], V = l.vec, A = verdad(P, l), B = verdad(P, o), muro = P.muro === 1;
  V.calle ??= { ...A }; V.cree ??= Object.fromEntries(Object.entries(GRUPOS).map(([g, G]) => [g, suma(G.w, A)]));
  // la calle: tarde y más grande de lo que es
  const llega = (muro ? (P.mes > cuando(1971, 2) ? 0.09 : P.m.pases63 ? 0.065 : 0.045) : 0.24) * (l.k === 1 && V.abre ? 0.7 : 1);
  for (const t of T) V.calle[t] += (lim(A[t] + (B[t] - A[t]) * 1.45, 0, 100) - V.calle[t]) * llega * dt;
  // confianza en lo que dices: si mientes y la calle ve lo contrario, se gasta
  const F = oficial(P, l), choca = F ? T.reduce((s, t) => s + Math.abs(F[t] - V.calle[t]), 0) / 5 : 0;
  const metaF = 54 + (l.ani - 50) * 0.35 + (V.contar === 1 ? 10 : 0) + (V.prensa ? 6 : 0) - (l.k === 1 && V.abre ? 7 : 0) - (V.contar === 2 ? 8 + choca * 0.75 : 0) - Math.min(10, (l.mentira ?? 0) * 0.8); V.fe += (lim(metaF, 2, 96) - V.fe) * 0.035 * dt; V.choca = choca;
  const luce = V.luce > P.mes ? 7 : 0; let van = 0, gen = 0; const fuera = P.activos.reduce((s, a) => s + (a.l !== l.k ? a.fuga ?? 0 : 0), 0), paso = muro ? 0.003 : P.muro === 2 ? 0.45 : 1; V.van = 0;
  for (const [g, G] of Object.entries(GRUPOS)) {
    const calle = suma(G.w, V.calle), aqui = suma(G.w, A); let meta = calle;
    if (F) { const f = suma(G.w, F); if (V.contar === 1) { const k = 0.15 + V.fe * 0.007; meta = calle * (1 - k) + f * k; } else if (V.fe > 34) { const k = (V.fe - 24) * 0.012; meta = calle * (1 - k) + f * k; } else meta = calle + (34 - V.fe) * 0.45; } // cuando nadie se fía, lo que niegas pasa por confirmado
    if (V.prensa) meta = meta * 0.65 + suma(G.w, B) * 0.35; V.cree[g] += (lim(meta, 0, 100) - V.cree[g]) * 0.13 * dt;
    const ganas = V.cree[g] - aqui - luce - G.raiz, v = Math.min(l.pob * 0.02, l.pob * G.pes * lim(ganas, 0, 45) * 0.00011 * (1 + fuera) * paso) * dt; V.ido[g] += v; van += v; if (g === 'oficio') gen = v;
  }
  if (van) { l.pob = Math.max(100, l.pob - van); l.fugas += van; V.vacias += van * 0.8; V.falta = lim(V.falta + (gen / Math.max(60, l.pob * 0.12)) * 1.6, 0, 0.45); o.vec.acoge += van * (o.k === 0 ? 5 : 0.4); /* por la mitad oeste pasa gente de todo el país, no solo de la ciudad */ if (o.k === 0) o.prd *= 1 + (gen / o.pob) * 0.12; }
  V.van = van / dt; V.anyo += (V.van * 12 - V.anyo) * Math.min(1, dt / 6); V.vacias *= 1 - 0.035 * dt; V.falta *= 1 - (0.014 + 0.012 * lim(P.A[l.k].cab / l.pob, 0, 1)) * dt;
  // los que llegan duermen donde se puede: casi la mitad sigue viaje cada mes y unos pocos se quedan si hay cama
  if (V.acoge > 0) { const e = Math.min(V.acoge * 0.06, Math.max(0, l.camas ?? 0) * 0.3) * dt; l.pob += e; V.acoge = Math.max(0, V.acoge - e - V.acoge * (l.k ? 0.1 : 0.42) * dt); if (V.acoge < 0.5) V.acoge = 0; }
  if (l.k === P.lado || P.bots) cartero(P, l, dt); if (V.luce && P.mes >= V.luce) decorado(P, l);
}
/** Lo que cuesta alojar a quien llega y tener gente mirando, al mes. */
export const acogida = (l) => (l.vec.acoge / 1000) * 0.9 * Math.min(2, l.prd) + [0, 0.12, 0.35][l.vec.oidos] * talla(l);
function decorado(P, l) { const V = l.vec, mal = l.s.bie < 0.75; V.luce = 0; if (mal) V.fe = lim(V.fe - 9, 0, 100); if (l.k === P.lado) aviso(P, mal ? 'mal' : 'nota', mal ? 'Se acaba el año de la calle bonita. Un niño ha mordido un salchichón del escaparate: era de yeso.' : 'Se acaba el año de la calle bonita. Lo que había en el escaparate se ha vendido, así que era de verdad.'); }

// ---- el cartero ----
const banda = (v) => (v < 36 ? 0 : v < 66 ? 1 : 2);
function cartero(P, l) {
  const V = l.vec, o = P.lados[1 - l.k], muro = P.muro === 1; if (P.mes < V.sig) return; const a = P.mes; V.sig = a + (a < 54 ? 2.5 : muro ? (a < cuando(1971, 2) ? 8 : 6) : 3.4) + P.az() * 2.5;
  while (V.i < PASA.length && (FIRMAS[PASA[V.i].q].l === l.k || a > PASA[V.i].mes + 10)) V.i++;
  const s = PASA[V.i]; let c = null;
  if (s && s.mes <= a) { V.i++; if (!s.si || s.si(P)) c = { q: s.q, t: s.t }; }
  if (!c) {
    const F = Object.entries(FIRMAS).filter(([k, f]) => f.l === o.k && a >= (f.desde ?? 0) && a < (f.hasta ?? 1e9) && k !== V.sobres.at(-1)?.q), B = verdad(P, o), [q, f] = F[Math.floor(P.az() * F.length)]; let i = Math.floor(P.az() * 5);
    for (let n = 0; n < 5 && !c; n++, i = (i + 1) % 5) { const t = T[i], b = banda(B[t] + f.tira + (P.az() - 0.5) * 16), L = DICEN[o.k][t][b].map((x, j) => [x, `${t}${b}${j}`]).filter(([, id]) => !V.usadas.includes(id)); if (!L.length || t === V.sobres.at(-1)?.tema) continue; const [x, id] = L[Math.floor(P.az() * L.length)]; V.usadas.push(id); c = { q, t: x, tema: t, b }; }
    if (!c) return;
  }
  const censor = l.k === 1 ? V.abre : o.vec.abre && o.miedo > 16 && a > cuando(1949); c.mes = a; c.tarda = muro ? 1 + Math.floor(P.az() * 3) : 0; if (censor && P.az() < 0.62) c.ab = 1;
  if (l.k === 1 && V.abre && P.az() < 0.22) { V.retenidas++; return; } // se queda en un cajón tuyo
  if (c.b !== undefined) for (const g in V.cree) V.cree[g] = lim(V.cree[g] + (c.b - 1) * 1.4, 0, 100);
  V.sobres.push(c); if (V.sobres.length > 60) V.sobres.shift(); if (l.k === P.lado) aviso(P, 'carta', limpia(c), { q: c.q });
}
/** El texto de una carta como llega: con tachones si la han abierto. */
export const limpia = (c, tacha = (t) => '█'.repeat(Math.min(18, Math.max(4, Math.round(t.length / 2.5))))) => c.t.replace(/\[([^\]]*)\]/g, (_, t) => (c.ab ? tacha(t) : t));

// ---- lo que puedes hacer ----
export const costeOido = (l) => (l.vec.oidos === 0 ? 1.5 : 3), costeLuce = (l) => Math.round(9 * talla(l) * 10) / 10 + 3;
/** Cambia lo que se cuenta, la prensa de fuera, la censura, los informadores o la calle del escaparate. Devuelve por qué no se puede, o vacío. */
export function manejar(P, l, k, v) {
  const V = l?.vec; if (!V || P.unida) return 'Ya no hay otro lado.';
  if (k === 'contar') { v = +v; if (!CONTAR[v]) return 'No existe.'; if (v === V.contar) return ''; if ((V.cambio ?? -9) + 3 > P.mes) return 'Hace nada que cambiasteis la versión. Deja que se seque la tinta.'; if (V.contar === 2) V.fe = lim(V.fe - 5, 0, 100); V.contar = v; V.cambio = P.mes; if (l.k === P.lado) noticia(P, l.k, ['El ayuntamiento deja de hablar del otro lado. Se nota mucho.', 'El ayuntamiento empieza a contar lo que se sabe del otro lado, también lo bueno.', 'El ayuntamiento explica cada mañana lo mal que se vive al otro lado.'][v], 'inventado', 2); return ''; }
  if (k === 'prensa') { V.prensa = V.prensa ? 0 : 1; l.pat = lim(l.pat + (V.prensa ? (l.k ? -5 : -1) : l.k ? 2 : 0), 0, 100); noticia(P, l.k, V.prensa ? 'Los periódicos del otro lado se venden en los quioscos.' : 'Los periódicos del otro lado desaparecen de los quioscos.', 'inventado', 2); return ''; }
  if (k === 'abre') { if (l.k !== 1) return 'Aquí no se abren cartas. Oficialmente.'; V.abre = V.abre ? 0 : 1; if (!V.abre) { l.pat = lim(l.pat - 4, 0, 100); l.miedo = lim(l.miedo - 3, 0, 100); if (V.retenidas) aviso(P, 'nota', `Se reparten ${V.retenidas} cartas que estaban en un cajón. El cartero pide disculpas por las fechas.`); V.retenidas = 0; } else l.miedo = lim(l.miedo + 3, 0, 100); return ''; }
  if (k === 'oidos') { if (V.oidos > 1) return 'Más oídos no caben.'; const c = costeOido(l); if (l.hilos < c) return 'Faltan hilos.'; l.hilos -= c; V.oidos++; return ''; }
  if (k === 'luce') { if (V.luce) return 'La calle ya está puesta.'; const c = costeLuce(l); if (l.mat < c) return 'Falta ladrillo.'; l.mat -= c; V.luce = P.mes + 12; noticia(P, l.k, 'Se arregla de arriba abajo la calle por la que pasan las visitas. Las de detrás han mandado una felicitación.', 'inventado', 2); return ''; }
  return 'No existe.';
}
/** Lo que hace la mitad que lleva la máquina, según su carácter. */
export function mandarEnfrente(P, l, car) {
  const V = l.vec; if (P.mes < 10) return; const quiere = car === 1 ? 1 : V.fe < (V.contar === 2 ? 21 : 34) ? 0 : l.k === 1 || car === 0 ? 2 : 1; if (V.contar !== quiere) manejar(P, l, 'contar', quiere);
  const abre = car === 1 && l.lib > 40 ? 0 : 1; if (l.k === 1 && V.abre !== abre && P.mes > 40) manejar(P, l, 'abre'); if (!V.prensa && (l.k === 0 ? P.mes > 40 : car === 1 && P.ref > 30)) manejar(P, l, 'prensa');
  if (V.oidos < (car === 0 ? 2 : 1) && l.hilos > 6) manejar(P, l, 'oidos'); if (!V.luce && car === 2 && l.mat > 60 && fecha(P.mes).m === 5) manejar(P, l, 'luce');
}
/** El día que se cierra: los informadores se quedan al otro lado y los que cruzaban a trabajar, en casa. */
export function cerrar(P) { for (const l of P.lados) l.vec.oidos = Math.max(0, l.vec.oidos - 1); const [w, e] = P.lados; w.vec.falta = lim(w.vec.falta + 0.08, 0, 0.45); e.vec.falta = Math.max(0, e.vec.falta - 0.05); }
/** Los que se van en un año, en tanto por ciento de los vecinos. */
export const ritmoFuga = (l) => (l.vec.anyo / Math.max(1, l.pob)) * 100;
