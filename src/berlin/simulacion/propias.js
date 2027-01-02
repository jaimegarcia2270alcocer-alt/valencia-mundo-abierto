// Calles que no están en el plano: se trazan donde se quiera y en la dirección que se quiera, con sus cruces y sus solares.
// El plano de 1945 no manda: si una calle propia lo cruza, las que se abran después se empalman con ella.
import { TIPOS, dentroDe } from '../../simulacion/red.js';
import { abrir, plano } from './ciudad.js';

export const PROPIA = 1e6; // los números de calle, cruce y solar a partir de aquí son de fuera del plano
const LINDE = 17; // metros que se dejan libres a cada lado de la linde
/** Nombres inventados, con su traducción: la oficina de rotulación tiene tiempo libre. */
export const ROTULOS = ['Umleitungstraße|calle del Desvío', 'Kohlrübenweg|camino del Colinabo', 'Ziegelstapelstraße|calle de la Pila de Ladrillos', 'Provisoriumstraße|calle de lo Provisional', 'Stempelallee|paseo del Sello', 'Kohlenklaustraße|calle del Ladrón de Carbón', 'Bauzaunweg|camino de la Valla', 'Antragstraße|calle de la Solicitud', 'Durchschlagstraße|calle de la Copia en Papel Carbón', 'Warteschlangenweg|camino de la Cola', 'Ersatzkaffeestraße|calle del Café de Achicoria', 'Schubkarrenallee|paseo de la Carretilla', 'Zuständigkeitsweg|camino de la Competencia', 'Mörtelstraße|calle del Mortero', 'Feierabendweg|camino de la Salida del Trabajo', 'Kleingärtnerstraße|calle de los Huertos', 'Formularstraße|calle del Impreso', 'Sonntagsweg|camino del Domingo', 'Eimerkettenstraße|calle de la Cadena de Cubos', 'Nachbarschaftsallee|paseo de la Vecindad', 'Irrtumstraße|calle del Error', 'Endlichfertigstraße|calle de Por Fin Terminada'];

const limite = (mapa) => mapa.este[0][0];
/** En qué mitad cae un punto. */
export const mitad = (mapa, x, y) => (dentroDe(limite(mapa), x, y) ? 1 : 0);
/** Metros hasta la linde. */
export function aLinde(mapa, x, y) { let m = 1e9; const F = mapa.frontera; for (let i = 1; i < F.length; i++) { const [ax, ay] = F[i - 1], dx = F[i][0] - ax, dy = F[i][1] - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(ax + dx * u - x, ay + dy * u - y)); } return m; }
/** Si una calle del plano ya está en el suelo, entera o partida por un cruce nuevo. */
export const abierta = (red, id) => red.tramos.has(id) || !!red.cortadas?.has(id);

/** Un cruce del plano que aún no existe y que está al lado: la calle se engancha a él y desde ahí se puede seguir el plano. */
function delPlano(P, x, y, margen = 15) { let m = null, d = margen; for (const n of plano(P.mapa).nodos.values()) { if (P.red.nodos.has(n.id)) continue; const e = Math.hypot(n.x - x, n.y - y); if (e < d) { d = e; m = n; } } return m; }
/** Dónde caería el principio de una calle. */
export function punta(P, x, y) { const q = P.red.ajustar(x, y, 22); if (q.nodo || q.tramo) return q; const n = delPlano(P, x, y); return n ? { x: n.x, y: n.y, plan: n.id } : { x, y }; }
/** Adónde iría la calle según la forma elegida: una lista de puntas, de dos en dos. */
export function camino(P, a, x, y, forma = 'recta') {
  const red = P.red;
  if (forma === 'manzana') return red.manzanas(a, x, y).pares;
  if (forma === 'curva') { const { puntos } = red.arco(a, x, y); return puntos.slice(1).map((q, i) => [puntos[i], q]); }
  const s = red.ajustar(x, y, 22), n = !s.nodo && !s.tramo && delPlano(P, x, y); return [[a, n ? { x: n.x, y: n.y, plan: n.id } : red.guiar(a, x, y)]];
}

const construido = (p) => p.obra || p.d < 2 || p.rf;
/** Solares que pisaría: los construidos no se dejan pisar; los vacíos se quitan. */
export function pisa(red, a, b, tipo) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), m = TIPOS[tipo].medio + 0.8, r = [];
  for (const p of red.parcelas.values()) { const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / L, d = Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / L; if (t < -20 || t > L + 20 || d > m + 19) continue; if (red.pisa(p, (x, y) => { const s = ((x - a.x) * dx + (y - a.y) * dy) / L; return s > 0 && s < L && Math.abs((x - a.x) * dy - (y - a.y) * dx) / L < m; })) r.push(p); }
  return r;
}
/** Un cruce a dos pasos de otro deja una calle de juguete: se pide llevarla hasta él o apartarla. */
function roza(red, a, b, tipo) {
  const A = { ...a, id: a.plan ?? a.nodo }, B = { ...b, id: b.plan ?? b.nodo }, L = Math.hypot(b.x - a.x, b.y - a.y), c = red.cruces(A, B, null, L, tipo), D = [0, L, ...c.nodos.map((q) => q[0]), ...c.cortes.map((q) => q[0])].sort((p, q) => p - q); if (c.cortes.some(([, t, x, y]) => { const s = red.proyectar(t, x, y).s; return s < 14 || s > t.largo - 14; })) return true;
  return (c.cortes.length > 0 || c.nodos.length > 0) && D.some((d, i) => i && d - D[i - 1] < 14);
}
/** Por dónde pasará de verdad: si hay un cruce al lado de la línea, la calle se dobla un poco para pasar por él. */
function trechos(red, a, b, tipo) { const L = Math.hypot(b.x - a.x, b.y - a.y), c = red.cruces({ ...a, id: a.plan ?? a.nodo }, { ...b, id: b.plan ?? b.nodo }, null, L, tipo), N = [a, ...c.nodos.sort((p, q) => p[0] - q[0]).map(([, id]) => red.nodos.get(id)), b]; return N.slice(1).map((q, i) => [N[i], q]); }
const pisados = (red, a, b, tipo) => [...new Set(trechos(red, a, b, tipo).flatMap(([p, q]) => pisa(red, p, q, tipo)))];
/** Estudia un trozo sin tocar nada: cuánto cuesta y por qué no se puede, si no se puede. */
export function mirar(P, a, b, tipo, l) {
  const red = P.red, r = { a, b, tipo, largo: Math.hypot(b.x - a.x, b.y - a.y), m: 0, d: 0, motivo: '', fuera: [] }; red.abierto = true; const e = red.estudiar(a.x, a.y, b.x, b.y, tipo); r.motivo = e.motivo; if (r.motivo) return r; if (!a.plan) a = r.a = { ...a, ...e.a }; if (!b.plan) b = r.b = { ...b, ...e.b }; if (roza(red, a, b, tipo)) { r.motivo = 'Pasa rozando un cruce. Llévela hasta él o apártela un poco.'; return r; }
  const nudo = (q) => q.plan ?? q.nodo ?? q.id; if (trechos(red, a, b, tipo).some(([p, q]) => nudo(p) && nudo(q) && red.nodos.get(nudo(p))?.tramos.some((i) => { const t = red.tramos.get(i); return t.a === nudo(q) || t.b === nudo(q); }))) { r.motivo = 'Ahí ya hay una calle.'; return r; }
  if (l.k !== 2) for (let i = 0, n = Math.ceil(r.largo / 9); i <= n; i++) { const x = a.x + ((b.x - a.x) * i) / n, y = a.y + ((b.y - a.y) * i) / n; if (mitad(P.mapa, x, y) !== l.k) { r.motivo = 'Eso está al otro lado.'; return r; } if (aLinde(P.mapa, x, y) < TIPOS[tipo].medio + 3) { r.motivo = 'Demasiado pegada a la linde.'; return r; } }
  for (const p of pisados(red, a, b, tipo)) { if (construido(p)) { r.motivo = 'Hay un edificio en medio. Derríbelo antes o rodéelo.'; return r; } r.fuera.push(p); }
  r.m = Math.max(1, Math.round(((r.largo + e.puente * 4) * tipo) / 68)); r.d = l.k === 1 ? 0 : Math.round(r.m * 1.5 * Math.max(1, l.prd * 0.7)) / 10; return r; // un tercio más cara que una del plano, que ya tiene el firme debajo
}
/** Estudia todos los trozos de una vez. */
export function proyecto(P, pares, tipo, l) {
  const T = pares.map(([a, b]) => mirar(P, a, b, tipo, l)), m = T.reduce((s, t) => s + t.m, 0), d = Math.round(T.reduce((s, t) => s + t.d, 0) * 10) / 10; let no = T.find((t) => t.motivo)?.motivo ?? '';
  if (!T.length) no = 'Ahí ya hay calles.'; else if (!no && !pares.flat().some((q) => q.nodo || q.tramo)) no = 'Tiene que tocar una calle que ya exista.';
  if (!no) no = l.mat < m ? `Faltan ladrillos: hacen falta ${m} y hay ${Math.floor(l.mat)}.` : l.din < d ? 'No hay dinero.' : ''; return { trozos: T, m, d, no, largo: T.reduce((s, t) => s + t.largo, 0) };
}

const nuevoSolar = { k: '', d: 3, e: 0, m: 0, z: 0, obra: null, a: 0 };
/** Solares a los dos lados de unas calles recién hechas. */
function repartir(P, lista) {
  const red = P.red, Z = plano(P.mapa), antes = new Set(red.parcelas.keys()); red.indexar(); red.suelo.set(red.base); for (const t of lista) red.lotear(t, 0); red.suelo.set(red.base); let n = 0;
  for (const [id, p] of red.parcelas) { if (antes.has(id)) continue; const l = mitad(P.mapa, p.x, p.y), fr = aLinde(P.mapa, p.x, p.y), t = red.tramos.get(p.t); if (fr < LINDE || (!P.unida && l !== t.l)) { red.parcelas.delete(id); continue; }
    let b = 0, d = 1e12; for (const q of Z.parcelas.values()) { const e = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (e < d && q.l === l) { d = e; b = q.b; } } red.parcelas.set(id, { id, x: p.x, y: p.y, r: p.r, t: p.t, b, l, fr: Math.round(fr), f: 0, s: p.s, ...nuevoSolar }); n++; }
  red.indexar(); return n;
}
/** Pone una calle entre dos puntos, la empalma con lo que cruza y devuelve los trozos. Si parte una del plano, la apunta como abierta. */
function tender(P, a, b, tipo, nombre, l, suya) {
  const red = P.red, Z = plano(P.mapa), T0 = new Map(red.tramos); red.cortadas ??= new Map(); red.siguiente = Math.max(PROPIA, red.siguiente); red.abierto = true; red.enBloque = true;
  const puestos = []; for (const q of [a, b]) if (q.plan && !red.nodos.has(q.plan)) { const { x, y, c } = Z.nodos.get(q.plan); red.nodos.set(q.plan, { id: q.plan, x, y, tramos: [], ...(c ? { c } : {}) }); puestos.push(q.plan); }
  const e = red.construir(a.x, a.y, b.x, b.y, tipo, nombre); red.enBloque = false; for (const i of puestos) if (!red.nodos.get(i)?.tramos.length) red.nodos.delete(i); if (!e.ok) return null;
  for (const [id, t] of T0) if (!red.tramos.has(id)) { const n = [...red.tramos.values()].filter((q) => !T0.has(q.id) && q.l === undefined && !e.tramos.includes(q)); for (const q of n) if (red.proyectar(t, ...medio(red, q)).d < 3 && q.nombre === t.nombre) { q.l = t.l; if (t.mia) q.mia = t.mia; q.de = t.de ?? (id < PROPIA ? id : 0); } if (id < PROPIA) red.cortadas.set(id, 1); }
  for (const t of e.tramos) { if (T0.has(t.id)) continue; t.l = l; if (suya) t.de = suya; else t.mia = 1; } red.cambio++; return e.tramos.filter((t) => !T0.has(t.id));
}
const medio = (red, t) => { const A = red.nodos.get(t.a), B = red.nodos.get(t.b); return [(A.x + B.x) / 2, (A.y + B.y) / 2]; };
/** Traza de verdad. Devuelve cuántos solares salen. */
export function tenderPropia(P, trozos, tipo, l) {
  const red = P.red, n = (P.m.propias = (P.m.propias ?? 0) + 1), [de, es] = (ROTULOS[(P.semilla + n * 7) % ROTULOS.length] ?? '').split('|'), veces = Math.floor((n - 1) / ROTULOS.length), nombre = veces ? `${de} ${veces + 1}` : de, hechos = [];
  for (const t of trozos) { const k = l.k === 2 ? mitad(P.mapa, (t.a.x + t.b.x) / 2, (t.a.y + t.b.y) / 2) : l.k; for (const p of pisados(red, t.a, t.b, tipo)) if (!construido(p)) red.parcelas.delete(p.id); hechos.push(...(tender(P, t.a, t.b, tipo, nombre, k) ?? [])); }
  for (const t of hechos) if (red.tramos.has(t.id)) for (const p of pisa(red, red.nodos.get(t.a), red.nodos.get(t.b), t.tipo)) if (!construido(p)) red.parcelas.delete(p.id);
  return { nombre, es, tramos: hechos, solares: repartir(P, hechos.filter((t) => red.tramos.has(t.id))) };
}

/** Por qué una calle del plano ya no cabe, o ''. Solo pasa si una propia va por el mismo sitio. */
export function estorba(P, id) {
  const red = P.red; if (!red.cortadas || !P.m.propias) return ''; const Z = plano(P.mapa), t = Z.tramos.get(id), A = Z.nodos.get(t.a), B = Z.nodos.get(t.b);
  for (const p of pisados(red, { ...A, plan: A.id }, { ...B, plan: B.id }, t.tipo)) if (construido(p)) return 'Hay edificios suyos donde iba esa calle.';
  if ([...red.tramos.values()].some((q) => q.id >= PROPIA && corta(red, q, A, B)) && roza(red, { ...A, plan: A.id }, { ...B, plan: B.id }, t.tipo)) return 'Una calle suya pasa rozando ese cruce.';
  for (const q of red.tramos.values()) { if (q.id < PROPIA || q.de) continue; const a = red.nodos.get(q.a), b = red.nodos.get(q.b), cos = Math.abs((b.x - a.x) * (B.x - A.x) + (b.y - a.y) * (B.y - A.y)) / (q.largo * t.largo); if (cos < 0.93) continue; let n = 0; for (let i = 1; i < 10; i++) if (red.proyectar(q, A.x + ((B.x - A.x) * i) / 10, A.y + ((B.y - A.y) * i) / 10).d < TIPOS[q.tipo].medio + TIPOS[t.tipo].medio) n++; if (n > 2) return 'Por ahí ya pasa una calle suya.'; }
  return '';
}
/** Abre una calle del plano teniendo en cuenta las que se hayan trazado a mano. */
export function abrirPlan(P, id) {
  const red = P.red; if (!P.m.propias) return abrir(red, P.mapa, id); const Z = plano(P.mapa), z = Z.tramos.get(id), A = Z.nodos.get(z.a), B = Z.nodos.get(z.b), tocan = [...red.tramos.values()].some((t) => t.id >= PROPIA && ![t.a, t.b].some((n) => n === z.a || n === z.b) && corta(red, t, A, B)) || [...red.nodos.values()].some((n) => n.id >= PROPIA && red.proyectar.call({ nodos: Z.nodos }, z, n.x, n.y).d < 12);
  for (const p of pisados(red, { ...A, plan: A.id }, { ...B, plan: B.id }, z.tipo)) if (!construido(p)) red.parcelas.delete(p.id);
  const L = tocan ? tender(P, { ...A, plan: A.id }, { ...B, plan: B.id }, z.tipo, z.nombre, z.l, id) : null;
  if (L) red.cortadas.set(id, 1); else if (!abrir(red, P.mapa, id)) return false; else for (const p of Z.deTramo.get(id)) red.parcelas.delete(p.id);
  const T = L ?? [red.tramos.get(id)]; for (const t of T) for (const p of pisa(red, red.nodos.get(t.a), red.nodos.get(t.b), t.tipo)) if (!construido(p)) red.parcelas.delete(p.id); red.indexar(); for (const p of Z.deTramo.get(id)) { const t = T.reduce((m, q) => (red.proyectar(q, p.x, p.y).d < red.proyectar(m, p.x, p.y).d ? q : m), T[0]), q = { ...p, t: t.id, ...nuevoSolar }; if (red.pisaCalle(q) || red.choca(q)) continue; red.parcelas.set(q.id, q); red.apuntar(q); }
  if (L) for (const t of T) for (const p of pisa(red, red.nodos.get(t.a), red.nodos.get(t.b), t.tipo)) if (!construido(p)) red.parcelas.delete(p.id);
  red.indexar();
  red.cambio++; return true;
}
const corta = (red, t, A, B) => { const P = red.nodos.get(t.a), Q = red.nodos.get(t.b), dx = B.x - A.x, dy = B.y - A.y, ex = Q.x - P.x, ey = Q.y - P.y, det = dx * ey - dy * ex; if (Math.abs(det) < 1e-6) return false; const u = ((P.x - A.x) * ey - (P.y - A.y) * ex) / det, v = ((P.x - A.x) * dy - (P.y - A.y) * dx) / det; return u > -0.02 && u < 1.02 && v > -0.02 && v < 1.02; };

/** Quita una calle propia si no tiene nada construido. Devuelve por qué no, o ''. */
export function quitar(P, id, l) {
  const red = P.red, t = red.tramos.get(id); if (!t?.mia) return 'Las calles del plano no se quitan.'; if (l.k !== 2 && t.l !== l.k) return 'Eso está al otro lado.'; const S = [...red.parcelas.values()].filter((p) => p.t === id); if (S.some(construido)) return 'Hay edificios que dan a esa calle.';
  for (const p of S) red.parcelas.delete(p.id); red.quitarTramo(t); red.indexar(); red.cambio++; return '';
}

// ---- guardar y cargar: del plano se apunta el número; de lo propio, todo ----
export function apunta(red) {
  if (!red.cortadas?.size && ![...red.tramos.keys()].some((i) => i >= PROPIA)) return null; const N = [...red.nodos.values()], T = [...red.tramos.values()], S = [...red.parcelas.values()], Q = [];
  for (const p of S) if (p.id < PROPIA && p.t >= PROPIA) Q.push([p.id, p.t]);
  return { c: [...red.cortadas?.keys() ?? []], n: N.filter((n) => n.id >= PROPIA).map((n) => [n.id, n.x, n.y]), t: T.filter((t) => t.id >= PROPIA).map((t) => [t.id, t.a, t.b, t.tipo, t.nombre, t.l, t.de ?? 0, t.mia ?? 0]), p: S.filter((p) => p.id >= PROPIA).map((p) => [p.id, p.x, p.y, p.r, p.t, p.b, p.l, p.fr]), o: S.map((p) => p.id), ot: T.map((t) => t.id), q: Q, s: red.siguiente };
}
export function rehace(red, mapa, d) {
  const Z = plano(mapa); red.cortadas = new Map(d.c.map((i) => [i, 1])); for (const id of d.c) abrir(red, mapa, id, true);
  for (const [id, x, y] of d.n) red.nodos.set(id, { id, x, y, tramos: [] });
  for (const [id, a, b, tipo, nombre, l, de, mia] of d.t) { for (const k of [a, b]) if (!red.nodos.has(k)) { const { x, y, c } = Z.nodos.get(k); red.nodos.set(k, { id: k, x, y, tramos: [], ...(c ? { c } : {}) }); } const A = red.nodos.get(a), B = red.nodos.get(b), t = { id, a, b, tipo, nombre, largo: Math.hypot(A.x - B.x, A.y - B.y), flujo: [0, 0, 0], pie: 0, bus: 0, bici: 0, peatonal: 0, l }; if (de) t.de = de; if (mia) t.mia = 1; red.tramos.set(id, t); A.tramos.push(id); B.tramos.push(id); red.asentar(t); }
  for (const id of d.c) { const t = red.tramos.get(id); if (t) red.quitarTramo(t); } const S = new Map(red.parcelas), m = new Map(d.q); for (const [id, x, y, r, t, b, l, fr] of d.p) S.set(id, { id, x, y, r, t, b, l, fr, f: 0, s: (id * 7919) % 1000, ...nuevoSolar });
  const T = new Map(red.tramos); red.tramos.clear(); for (const id of d.ot) red.tramos.set(id, T.get(id)); red.parcelas.clear(); for (const id of d.o) { const p = S.get(id); if (m.has(id)) p.t = m.get(id); red.parcelas.set(id, p); } red.siguiente = d.s; red.cambio++; red.indexar();
}
