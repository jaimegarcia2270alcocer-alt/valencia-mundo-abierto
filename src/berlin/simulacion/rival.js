// La máquina que lleva la otra mitad. Juega con las mismas órdenes que el jugador, y con carácter: 0 duro, 1 gestor, 2 vanidoso.
import { EDIFICIOS as E, GENTE_PERMISOS, PERMISOS, ESTE } from './catalogo.js';
import { CARTAS } from './cartas.js';
import { impide, precio, siguiente } from './mejoras.js';
import { faltaMon, MONUMENTOS } from './monumentos.js';
import { recadoDe } from './recados.js';
import { parte, pieza } from './lucha.js';
import { abrirCalle, casaDe, entregar, faltaCalle, plano, porAbrir, recuperar, importar, mejorar, abierto, aplicar, aviso, cartasDe, construir, coste, derribar, cuando, cuentas, demanda, fecha, jugar, noJuega, noticia, permiso, tiempo } from './partida.js';

export const CARACTER = ['duro', 'gestor', 'vanidoso'];
const PESO = [{ ten: 0.25, pat: 0.5, ani: 0.6, otro: -0.7, miedo: -0.15, lib: 0.05 }, { ten: -0.25, pat: 0.4, ani: 1.3, otro: 0.1, miedo: -0.4, lib: 0.35 }, { ten: -0.05, pat: 0.9, ani: 0.9, otro: -0.2, miedo: -0.2, lib: 0.1 }];

/** Lo que le parece bien o mal una consecuencia, según su carácter y según lo que le falta. */
export function valora(P, l, e, c) {
  if (!e) return 0; const w = PESO[c]; let s = 0; const falta = (v) => 1 + Math.max(0, 40 - v) / 14;
  s += (e.ani ?? 0) * w.ani * falta(l.ani) + (e.pat ?? 0) * w.pat * falta(l.pat) + (e.ten ?? 0) * w.ten * (P.ten > 65 ? 2 : 1) + (e.miedo ?? 0) * w.miedo + (e.lib ?? 0) * w.lib + (e.din ?? 0) * (l.din < 20 ? 0.35 : 0.12) + (e.mat ?? 0) * 0.04 + (e.com ?? 0) * (l.s.com < 0.9 ? 0.06 : 0.01) + (e.car ?? 0) * 0.02 + (e.conf ?? 0) * 0.35 + (e.des ?? 0) * (c === 1 ? 0.4 : 0.05) + (e.ref ?? 0) * (c === 1 ? 0.3 : -0.05) + (e.prd ?? 0) * 1.2 + (e.pob ?? 0) * 3 - (e.deuda ?? 0) * 0.15 - (e.pufo ?? 0) * 0.3 - (e.mentira ?? 0) * (c === 1 ? 2 : 0.6) + (e.costura ?? 0) * 0.7 + (e.mando ?? 0) * 0.4 - (e.alq ?? 0) * 0.25;
  if (e.bono) s += valora(P, l, { ani: e.bono.ani, conf: (e.bono.inv ?? 0) * 12 }, c) * 0.6 + ((e.bono.com ?? 0) + (e.bono.car ?? 0) + (e.bono.brig ?? 0) + (e.bono.bie ?? 0) + (e.bono.prod ?? 0)) * 14; if (e.otro) s += ((e.otro.ani ?? 0) + (e.otro.conf ?? 0) * 0.5 + (e.otro.pat ?? 0) * 0.3) * w.otro; return s;
}
/** Resuelve una decisión de la mitad k. Con «solo» devuelve el número de la opción y no la aplica. */
export function decidir(P, s, k, solo) {
  const l = k === 2 ? P.unida : P.lados[k], op = solo ? s.op : s.op.filter((o) => !o.si || o.si(P)), c = P.bots && (k === P.lado || k === 2) ? P.semilla % 3 : P.caracter; let m = 0, mv = -1e9;
  op.forEach((o, i) => { const v = valora(P, l, o.e, c) + (o.ia?.(P, c) ?? 0) + P.az() * 6; if (v > mv) { mv = v; m = i; } }); if (solo) return m;
  aplicar(P, k, op[m].e, s.titulo); if (op[m].d) { noticia(P, k, op[m].d, 'inventado', 2, { titulo: s.titulo }); if (!P.bots) aviso(P, 'otro', op[m].d); } return m;
}

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Lo que se cambia por algo mejor cuando sobran brazos, y desde qué mes. */
const VIEJO = { barracon: 100, bomba: 130, huerto: 150, casita: 210, carbonera: 260, tejar: 330, mercado: 330 };
const sitios = (P, l, z) => { const r = []; for (const p of P.red.parcelas.values()) if ((l.k === 2 || p.l === l.k) && p.d >= 2 && !p.obra && !p.m && (z === undefined || p.z === z)) r.push(p); return r; };
/** Abre la siguiente calle del plano cuando quedan pocos solares: primero las cercanas que traen más solares por ladrillo. */
export function ensancha(P, l, A) {
  const libres = Object.values(A.barrios).reduce((s, b) => s + b[1], 0), quiere = l.k === 2 ? 8 : 6 + l.brig * 0.7; if (libres > quiere && !(l.k !== 2 && recadoDe(P, l)?.id === 'calle')) return;
  const Z = plano(P.mapa), I = l.k === 2 ? { x: 0, y: 0 } : P.red.parcelas.values().find((p) => p.l === l.k) ?? { x: 0, y: 0 }; let m = null, mv = 1e9;
  for (const id of porAbrir(P, l)) { const t = Z.tramos.get(id), a = Z.nodos.get(t.a), b = Z.nodos.get(t.b), s = Z.deTramo.get(id).length, v = Math.hypot((a.x + b.x) / 2 - I.x, (a.y + b.y) / 2 - I.y) / 260 + (t.largo * t.tipo) / (60 + s * 34) + (s ? 0 : 1.6) - (P.red.nodos.has(t.a) && P.red.nodos.has(t.b) ? 0.6 : 0); if (v < mv) { mv = v; m = id; } }
  if (m && !faltaCalle(P, m, l)) abrirCalle(P, m, l);
}
export function mandar(P, l, dt) {
  const A = cuentas(P, l.k), mes = P.mes, inv = tiempo(P);
  // reparto y ritmo de trabajo
  l.turno = l.s.com < 0.86 ? 0 : l.ani > 50 && l.com > (l.pob / 1000) * 0.8 && mes < 80 ? 2 : 1;
  if (l.k === ESTE) { const falta = l.cumple < 1 ? 4 : -3, bie = l.cola_ > 0.55 || l.ani < 40 ? 3 : -1; const r = l.rep; r[2] += falta * 0.4 * dt; r[1] += (r[1] > 46 ? -1 : bie) * 0.6 * dt; if (l.mat < 40 && r[0] < 30) r[0] += 2 * dt; else if (l.mat > 90 || r[0] > 32) { r[0] -= 1.5 * dt; r[1] += dt; } if (l.din > 45 && l.cola_ > 0.3) importar(P, l); if (mes > cuando(1960)) r[3] = Math.min(18, r[3] + (l.deuda > 20 || l.din < 10 ? 1 : -0.6) * dt); for (let i = 0; i < 4; i++) r[i] = Math.max(i === 3 ? 0 : 12, Math.min(62, r[i])); const s = r[0] + r[1] + r[2] + r[3]; l.rep = r.map((v) => (v / s) * 100); } else l.tasa = l.deuda > 30 || l.din < 5 ? Math.min(28, l.tasa + 0.3 * dt) : l.din > 40 ? Math.max(15, l.tasa - 0.2 * dt) : l.tasa;
  if (l.tel?.id === 'm-vagon' && l.mat > 6 && (l.pat < 62 || l.mat > 20)) entregar(P, l);
  // construir: lo que más falta hace, con lo que hay
  l.piensa = (l.piensa ?? 0) + dt; if (l.piensa >= 0.5) {
    l.piensa = 0; const pob = l.pob, en = {}; for (const id of l.cola) { const p = P.red.parcelas.get(id); if (p?.obra) en[p.obra.k] = (en[p.obra.k] ?? 0) + 1; } const obras = Object.values(en).reduce((a, b) => a + b, 0), n = (k) => (A.n[k] ?? 0) + (en[k] ?? 0), puede = (k) => abierto(P, k, l), serv = (k, s) => 1 - (n(k) * s) / pob, camas = A.casa + Object.entries(en).reduce((q, [k, v]) => q + (E[k].casa ?? 0) * v, 0);
    ensancha(P, l, A);
    if (mes > 130 && obras < l.brig / 4) { let q = Math.ceil(l.brig / 25); for (const p of P.red.parcelas.values()) { if (q <= 0) break; if (p.l === l.k && VIEJO[p.k] < mes && !p.obra && !p.d && (p.id + Math.floor(mes)) % 5 === 0) { derribar(P, p.id, l); q--; } } }
    for (let i = 0; i < Math.max(2, Math.round(l.brig / 6)) && obras + i < Math.max(2, l.brig / 3); i++) {
      const g = [['bomba', (pob * 1.15 - 900 - A.agua - (en.bomba ?? 0) * 1200) / 900 * (puede('deposito') ? 0.3 : 1) - (n('deposito') ? 9 : 0)], ['deposito', lim(3 * (1.25 - (900 + A.agua + (en.deposito ?? 0) * 45000) / pob), 0, 1.3)], ['huerto', mes < 54 && !en.huerto ? 0.9 - (n('huerto') * 1100) / pob : 0], ['tejar', 0.95 - n('tejar') * 0.28 - (l.mat > 60 ? 0.6 : 0)], ['carbonera', mes < 100 ? 0.7 - (n('carbonera') * 2200) / pob : 0], ['comedor', mes < 60 ? 0.65 - (n('comedor') * 4500) / pob : 0], ['mercado', mes < 80 ? 0.7 - (n('mercado') * 4000 + n('tienda') * 12000) / pob : 0], ['obrador', mes < 120 ? l.paro * 1.6 - (en.obrador ?? 0) * 0.3 : 0], ['escuela', serv('escuela', 14000) * 0.75], ['hospital', serv('hospital', 34000) * 0.75], ['parque', serv('parque', 7000) * 0.35], ['bomberos', serv('bomberos', 60000) * 0.5], ['guardia', serv('guardia', 70000) * 0.45], ['cine', serv('cine', 16000) * 0.4], ['cocheras', n('cocheras') ? 0 : 0.6]], casa = casaDe(P, l), falta = lim(1.12 - camas / (pob + 60), 0, 0.5) + (l.camas < 40 ? 0.45 : 0);
      if (casa) g.push([casa === 'panel' && P.az() < 0.12 && puede('altbau') ? 'altbau' : puede('palacio') && P.az() < 0.25 ? 'palacio' : casa, falta]);
      if (l.k === ESTE) g.push(['veb', l.paro * 2.6 + (l.plan?.k === 'hierro' ? 0.35 : 0.1) - (l.faltan ?? 0) * 3 - (en.veb ?? 0) * 0.25 + (n('veb') ? 0 : 0.5)], ['tienda', (1 - (A.tie + (en.tienda ?? 0) * 12000) / pob) * 0.8], ['guarderia', serv('guarderia', 20000) * 0.4], ['cultura', serv('cultura', 45000) * 0.45], ['comisaria', n('comisaria') < [6, 1, 3][P.bots ? 1 : P.caracter] && !en.comisaria ? 0.5 : 0]); else g.push(['radio', !A.onda && !en.radio ? 0.6 : 0]);
      const prom = new Set((l.lucha?.prom ?? []).filter((m) => parte(l, m) < 1).map((m) => pieza(m.id))); const quiere = { 'e-social': 'social', 'e-escuela': 'escuela', 'm-veb': 'veb', 'm-cultura': 'cultura', 'm-casas': casa, 'e-techo': casa, 'm-techo': casa }[l.tel?.id]; const rec = { agua: 'bomba', coles: 'huerto', ladrillo: 'tejar', casa: 'casita', frio: 'carbonera', sopa: 'comedor', mercado: 'mercado', oficio: 'obrador', aula: 'escuela', fabrica: 'veb', salud: 'hospital', tranvia: 'cocheras' }[recadoDe(P, l)?.id]; for (const q of g) { if (q[0] === quiere) q[1] += 0.4; if (q[0] === rec) q[1] += 0.3; if (prom.has(q[0])) q[1] += 0.4; }
      const [k, v] = g.filter(([k, v]) => v > 0.1 && puede(k)).sort((a, b) => b[1] - a[1])[0] ?? []; if (!k) break; const c = coste(P, k, null, l); if (l.mat < c.m && (l.k === ESTE || mes < cuando(1948, 7)) || (l.k !== ESTE && l.din < c.d + 0.4)) break; // ahorra para lo que toca
      const s = sitios(P, l); if (!s.length) break; const p = s[Math.floor(P.az() * Math.min(s.length, 14))]; if (construir(P, k, p.id, l)) break; en[k] = (en[k] ?? 0) + 1; void v;
    }
    if ((l.ronda = (l.ronda ?? 0) + 1) % 8 === 0 && l.ani > 38) for (const k in MONUMENTOS) if (l.mat > MONUMENTOS[k].m * (mes < 60 ? 1.1 : 2) && !faltaMon(P, k, l)) { recuperar(P, k, l); break; }
    if (mes > 72 && obras < 6 && (l.mira = (l.mira ?? 0) + 1) % 6 === 0) for (const p of P.red.parcelas.values()) { const M = (l.k === 2 || p.l === l.k) && !p.rf && siguiente(p); if (M && l.mat > M.m * 3 && l.din > precio(P, M, l) * 3 + 10 && !impide(P, p, l)) { mejorar(P, p.id, l); break; } }
    if (l.k !== ESTE && mes > 30) { const D = demanda(P, l, A), hay = A.permisos; for (const z of [1, 2, 3, 4]) if (D[z] > 0.15 && l.tope >= GENTE_PERMISOS && hay[z] < 12 && abierto(P, PERMISOS[z].k, l)) { const s = sitios(P, l, 0); if (s.length < 6) break; for (let i = 0; i < Math.min(6, s.length / 4); i++) permiso(P, z, s[Math.floor(P.az() * s.length)].id, l); } }
  }
  // cartas: responde si le has hecho algo, y si no, juega a lo suyo
  l.rumia = (l.rumia ?? 0) + dt; const r = l.recibe, resp = r && mes - r.mes > 1 && mes - r.mes < 5 && !r.visto; if (l.rumia < (resp ? 1 : 5) || inv > 0.9 * 1.5) return; l.rumia = 0; const car = P.bots && l.k === P.lado ? P.semilla % 3 : P.caracter, cs = cartasDe(P, l).filter((c) => !noJuega(P, c, l)); if (!cs.length) return;
  let m = null, mv = resp ? 0.5 : 3 - Math.min(2, l.hilos / 5); const amable = r && CARTAS.find((c) => c.id === r.id)?.signo; for (const c of cs) { const pr = c.riesgo ?? 0; let v = valora(P, l, c.bien, car) * (1 - pr) + valora(P, l, c.mal, car) * pr - (c.din ?? 0) * (l.din < 30 ? 0.4 : 0.1) - (c.com ? (l.s.com < 0.95 ? 6 : 0) : 0) + P.az() * 5; if (resp) v += c.signo && amable ? 5 : !c.signo && !amable ? 5 : -2; if (v > mv) { mv = v; m = c; } } if (r) r.visto = 1; if (m) jugar(P, m.id, l); void fecha;
}
