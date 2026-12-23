// La máquina que lleva la otra mitad. Juega con las mismas órdenes que el jugador, y con carácter: 0 duro, 1 gestor, 2 vanidoso.
import { EDIFICIOS as E, PERMISOS, ESTE } from './catalogo.js';
import { CARTAS } from './cartas.js';
import { impide, precio, siguiente } from './mejoras.js';
import { importar, mejorar, abierto, aplicar, aviso, cartasDe, construir, coste, cuando, cuentas, demanda, fecha, jugar, noJuega, noticia, permiso, tiempo } from './partida.js';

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

const sitios = (P, l, z) => { const r = []; for (const p of P.red.parcelas.values()) if ((l.k === 2 || p.l === l.k) && p.d >= 2 && !p.obra && !p.m && (z === undefined || p.z === z)) r.push(p); return r; };
export function mandar(P, l, dt) {
  const A = cuentas(P, l.k), mes = P.mes, inv = tiempo(P);
  // reparto y ritmo de trabajo
  l.turno = l.s.com < 0.86 ? 0 : l.ani > 50 && l.com > (l.pob / 1000) * 0.8 && mes < 80 ? 2 : 1;
  if (l.k === ESTE) { const falta = l.cumple < 1 ? 4 : -3, bie = l.cola_ > 0.55 || l.ani < 40 ? 3 : -1; const r = l.rep; r[2] += falta * 0.4 * dt; r[1] += (r[1] > 46 ? -1 : bie) * 0.6 * dt; if (l.mat < 60) r[0] += 2 * dt; else if (l.mat > 160) { r[0] -= 1.5 * dt; r[1] += dt; } if (l.din > 45 && l.cola_ > 0.3) importar(P, l); if (mes > cuando(1960)) r[3] = Math.min(18, r[3] + (l.deuda > 20 || l.din < 10 ? 1 : -0.6) * dt); for (let i = 0; i < 4; i++) r[i] = Math.max(i === 3 ? 0 : 12, Math.min(62, r[i])); const s = r[0] + r[1] + r[2] + r[3]; l.rep = r.map((v) => (v / s) * 100); } else l.tasa = l.deuda > 30 || l.din < 5 ? Math.min(28, l.tasa + 0.3 * dt) : l.din > 40 ? Math.max(15, l.tasa - 0.2 * dt) : l.tasa;
  if (l.foco < 0 && mes < 260) { const b = Object.entries(A.barrios).filter(([, v]) => v[1]).sort((x, y) => y[1][1] - x[1][1])[0]; if (b) l.foco = +b[0]; }
  // construir: una cosa cada vez, la que más falta
  l.piensa = (l.piensa ?? 0) + dt; if (l.piensa >= 0.5) {
    l.piensa = 0; const pob = l.pob, en = {}; for (const id of l.cola) { const p = P.red.parcelas.get(id); if (p?.obra) en[p.obra.k] = (en[p.obra.k] ?? 0) + 1; } const obras = Object.values(en).reduce((a, b) => a + b, 0), serv = (q, s) => 1 - (((A.n[q] ?? 0) + (en[q] ?? 0)) * s) / pob;
    if (obras < l.brig / 5 && mes > 3) {
      const g = [['huerto', mes < 48 && l.s.com < 0.97 && (en.huerto ?? 0) < 6 ? 1.2 - (A.n.huerto ?? 0) / 60 : 0], ['carbonera', mes < 120 ? (l.s.cal < 0.9 ? 0.9 : 0.25) - (A.n.carbonera ?? 0) / 12 - (en.carbonera ?? 0) * 0.3 : 0], ['comedor', mes < 40 && !(A.n.comedor > 5) && !en.comedor ? 0.55 : 0], ['escuela', serv('escuela', 38000) * 0.7], ['hospital', serv('hospital', 60000) * 0.8], ['parque', serv('parque', 12000) * 0.3], ['cine', serv('cine', 24000) * 0.35 - (en.cine ?? 0) * 0.2]], caro = (k) => abierto(P, k, l);
      if (l.k === ESTE) { const casa = 1.05 - (A.casa + Object.entries(en).reduce((s, [k, n]) => s + (E[k].casa ?? 0) * n, 0)) / pob; g.push([caro('panel') ? 'panel' : caro('palacio') && P.az() < 0.3 ? 'palacio' : 'pisos', mes > 20 ? casa * 1.6 : 0], ['veb', mes > 12 ? (l.paro * 2.5 + (l.plan?.k === 'hierro' ? 0.35 : 0.08)) - (l.faltan ?? 0) * 3 - (en.veb ?? 0) * 0.1 : 0], ['tienda', (1 - (A.tie + (en.tienda ?? 0) * 34000) / pob) * 0.9], ['guarderia', caro('guarderia') ? serv('guarderia', 30000) * 0.4 : 0], ['cultura', serv('cultura', 90000) * 0.5], ['comisaria', caro('comisaria') && (A.n.comisaria ?? 0) < [6, 1, 3][P.bots ? 1 : P.caracter] && !en.comisaria ? 0.5 : 0]); } else g.push(['social', mes > 40 ? (0.98 - A.casa / pob) * 1.1 : 0], ['radio', !A.onda && !en.radio && mes > 10 ? 0.6 : 0]);
      const T = l.tel?.id, quiere = { 'e-social': 'social', 'e-escuela': 'escuela', 'm-veb': 'veb', 'm-cultura': 'cultura', 'm-casas': g.find(([k]) => ['panel', 'palacio', 'pisos'].includes(k))?.[0] }[T]; for (const q of g) if (q[0] === quiere) q[1] += 0.6; g.sort((a, b) => b[1] - a[1]); for (const [k, v] of g.slice(0, 3)) { if (v < 0.12) break; const c = coste(P, k, null, l); if (l.k === ESTE ? l.mat < c.m : l.din < c.d + 6 || (mes < 36 && l.mat < c.m)) continue; const s = sitios(P, l); if (!s.length) break; s.sort((a, b) => a.d === b.d ? 0 : b.d - a.d); const n = Math.min(l.k === ESTE ? 3 : 2, Math.max(1, Math.floor(mes / 90))); for (let i = 0; i < n; i++) { const p = s[Math.floor(P.az() * Math.min(s.length, 60))]; if (p) construir(P, k, p.id, l); } break; }
    }
    if (mes > 72 && obras < 6 && (l.mira = (l.mira ?? 0) + 1) % 6 === 0) for (const p of P.red.parcelas.values()) { const M = (l.k === 2 || p.l === l.k) && !p.rf && siguiente(p); if (M && l.mat > M.m * 3 && l.din > precio(P, M, l) * 3 + 10 && !impide(P, p, l)) { mejorar(P, p.id, l); break; } }
    if (l.k !== ESTE && mes > 30) { const D = demanda(P, l, A), hay = A.permisos; for (const z of [1, 2, 3, 4]) if (D[z] > 0.15 && hay[z] < 12 && abierto(P, PERMISOS[z].k, l)) { const s = sitios(P, l, 0); if (s.length < 20) break; for (let i = 0; i < 6; i++) permiso(P, z, s[Math.floor(P.az() * s.length)].id, l); } }
  }
  // cartas: responde si le has hecho algo, y si no, juega a lo suyo
  l.rumia = (l.rumia ?? 0) + dt; const r = l.recibe, resp = r && mes - r.mes > 1 && mes - r.mes < 5 && !r.visto; if (l.rumia < (resp ? 1 : 5) || inv > 0.9 * 1.5) return; l.rumia = 0; const car = P.bots && l.k === P.lado ? P.semilla % 3 : P.caracter, cs = cartasDe(P, l).filter((c) => !noJuega(P, c, l)); if (!cs.length) return;
  let m = null, mv = resp ? 0.5 : 3 - Math.min(2, l.hilos / 5); const amable = r && CARTAS.find((c) => c.id === r.id)?.signo; for (const c of cs) { const pr = c.riesgo ?? 0; let v = valora(P, l, c.bien, car) * (1 - pr) + valora(P, l, c.mal, car) * pr - (c.din ?? 0) * (l.din < 30 ? 0.4 : 0.1) - (c.com ? (l.s.com < 0.95 ? 6 : 0) : 0) + P.az() * 5; if (resp) v += c.signo && amable ? 5 : !c.signo && !amable ? 5 : -2; if (v > mv) { mv = v; m = c; } } if (r) r.visto = 1; if (m) jugar(P, m.id, l); void fecha;
}
