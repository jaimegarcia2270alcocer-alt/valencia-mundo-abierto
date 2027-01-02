// El aeropuerto, la estación y los aparcamientos de trabajadores los coloca quien juega. Aquí se mira si caben, qué pisan y cómo de bien funcionan.
import { caminoDe, nudo } from './puerto.js';
import { LINEA } from './electrica.js';
import { TIPOS } from './red.js';
import { AEROPUERTO, callesBajoVia, curva, sitioEstaciones, solarEstacion, SUELO, VIAS, ANCHO_VIA } from './vias.js';

const AGUA = 1, CALLE = 2, HITO = 4, CAUCE = 5, MURO = 6, VIA = 7, L = 34;
export const PARKING = { plazas: 180, dinero: 420, mes: 3, lejos: 750, ancho: 64, fondo: 38 };
/** Lo que se coloca. «de» dice de qué proyectos sale. */
export const SITIOS = {
  aeropuerto: { nombre: 'Aeropuerto', proyectos: ['aeropuerto', 'internacional', 'terminal', 'regional'] },
  trengrau: { nombre: 'Estación', proyectos: ['trengrau', 'viajeros', 'trensur', 'trencosta'] },
  parking: { nombre: 'Aparcamiento de trabajadores' },
};
const DE = Object.fromEntries(Object.entries(SITIOS).flatMap(([k, s]) => (s.proyectos ?? []).map((p) => [p, k])));
const gira = ({ x, y, r }) => (u, v) => [x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)];

// ---- dónde está cada cosa ----
export const aeropuertoDe = (P) => P.sitios?.aeropuerto ?? AEROPUERTO;
let TRONCO = null; const puestas = new WeakMap();
/** La vía desde una estación hasta la línea del Grau: sale por el lado que mejor le viene. */
function enlace(s) {
  TRONCO ??= VIAS.trengrau.slice(2); const en = gira(s); let mejor = null;
  for (const e of [1, -1]) for (let i = 0; i < 4; i++) {
    const a = en(e * (L + 46), 0), q = TRONCO[i], z = TRONCO[i + 1], d = Math.hypot(q[0] - a[0], q[1] - a[1]); if (d < 130) continue;
    const g0 = s.r + (e < 0 ? Math.PI : 0), g1 = Math.atan2(q[1] - a[1], q[0] - a[0]), g2 = Math.atan2(z[1] - q[1], z[0] - q[0]), t = (p, r) => Math.abs(Math.atan2(Math.sin(r - p), Math.cos(r - p)));
    const giro = Math.max(t(g0, g1), t(g1, g2)), nota = d + giro * 900; if (!mejor || nota < mejor.nota) mejor = { nota, giro, i, pts: [en(-e * (L + 16), 0), a, ...TRONCO.slice(i)] };
  }
  return mejor;
}
/** Las vías de esta partida: las de siempre, o con la estación donde la hayan puesto. */
export function viasDe(P) {
  const s = P.sitios?.trengrau; if (!s) return VIAS; let v = puestas.get(s); if (v) return v;
  const e = enlace(s); v = { ...VIAS, trengrau: e.pts, trensur: [...TRONCO.slice(0, e.i + 1).reverse(), ...VIAS.trensur.slice(1)] }; puestas.set(s, v); return v;
}
const llano = (s) => { const en = gira(s); return [[en(-826, 75), en(826, 75)], 342]; };
/** Lo que ocupa cada obra en el suelo: puntos y ancho. */
export function sueloDe(P, k) {
  if (k === 'aeropuerto' && P.sitios?.aeropuerto) return llano(P.sitios.aeropuerto);
  return P.sitios?.trengrau && VIAS[k] ? [curva(viasDe(P)[k]), ANCHO_VIA] : SUELO[k];
}
const planta = (s) => { const en = gira(s), m = PARKING.ancho / 2; return [[en(-m, 0), en(m, 0)], PARKING.fondo]; };
export function estacionesDe(P, k) {
  const s = P.sitios?.trengrau; if (!s || k !== 'trengrau') return sitioEstaciones(P.red, k);
  return [[s.x, s.y, s.r, L], ...sitioEstaciones(P.red, k, curva(viasDe(P).trengrau)).slice(1)];
}
/** Al abrir una partida: lo colocado vuelve a ocupar su suelo. */
export function marcarSitios(P) {
  const S = P.sitios; for (const k of ['aeropuerto', 'trengrau']) if (S[k]) P.red.marcarVia(...sueloDe(P, k)); if (S.trengrau && P.hechos.includes('trengrau') === false) P.red.marcarVia(...solarEstacion([S.trengrau.x, S.trengrau.y, S.trengrau.r, L]));
  for (const s of S.parking ?? []) P.red.marcarVia(...planta(s));
}

/** Si un punto cae dentro del aeropuerto, con ese margen. */
export function enAeropuerto(P, x, y, M = 40) { const s = aeropuertoDe(P), X = x - s.x, Y = y - s.y, u = X * Math.cos(s.r) + Y * Math.sin(s.r), v = -X * Math.sin(s.r) + Y * Math.cos(s.r); return Math.abs(u) < 830 + M && v > -96 - M && v < 246 + M; }

// ---- la puerta de cada sitio y la calle que le llega ----
export const puertaDe = (k, s) => gira(s)(...(k === 'aeropuerto' ? [-180, 249] : k === 'parking' ? [0, -PARKING.fondo / 2 - 3] : [0, 31]));
const llegada = (P, k, s) => { const [x, y] = puertaDe(k, s), l = k === 'parking' ? cerca(P.red, x, y, 30) : null; return k === 'parking' ? (l ? caminoDe(P, l.a) : caminoDe(P, null)) : caminoDe(P, nudo(P.red, x, y, k === 'aeropuerto' ? 75 : 60)); };
function cerca(red, x, y, R) { let m = null, d = R; for (const t of red.tramos.values()) { if (t.alto || t.peatonal) continue; const q = red.proyectar(t, x, y); if (q.d < d) { d = q.d; m = { ...t, d, x: q.x, y: q.y }; } } return m; }
export const plazasQuiere = (P, k) => (k === 'aeropuerto' ? (P.hechos.includes('regional') ? 5 : P.hechos.includes('terminal') ? 4 : P.hechos.includes('internacional') ? 2 : 1) : P.hechos.includes('viajeros') ? 2 : 1) * PARKING.plazas;

/** Cómo funciona lo que se ha colocado, de 0 a 1: la calle manda, y luego si la plantilla tiene dónde dejar el coche. */
export function marchaDe(P, k) {
  const s = P.sitios?.[k]; if (!s) return { v: 1, fija: true }; const sello = `${P.red.cambio}|${P.sitios.parking?.length ?? 0}|${P.hechos.length}`; P._marcha ?? Object.defineProperty(P, '_marcha', { value: {}, enumerable: false });
  const ya = P._marcha[k]; if (ya?.sello === sello && ya.s === s) return ya;
  const c = llegada(P, k, s), [x, y] = puertaDe(k, s), pide = plazasQuiere(P, k), hay = (P.sitios.parking ?? []).filter((q) => Math.hypot(q.x - x, q.y - y) < PARKING.lejos && llegada(P, 'parking', q).llega).length * PARKING.plazas;
  const sitio = Math.min(1, hay / pide), v = !c.llega ? 0 : (c.tipo ? 1 : 0.7) * (0.65 + 0.35 * sitio);
  return (P._marcha[k] = { sello, s, v, llega: c.llega, tipo: c.tipo, metros: c.metros, pide, hay, x, y });
}
/** Cuánto pesa un proyecto de trenes o vuelos según cómo funcione su sitio. */
export const rinde = (P, id) => (DE[id] && P.sitios?.[DE[id]] ? marchaDe(P, DE[id]).v : 1);

// ---- colocar ----
/** Qué pasaría si se pusiera ahí. */
export function estudiarSitio(P, k, x, y, r, tanteo = false) {
  const { red } = P, s = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, r: Math.round(r * 1000) / 1000 }, R = { k, s, ok: false, motivo: '', casas: 0, campos: 0, dinero: 0, oyen: 0 }, en = gira(s), no = (t) => { R.motivo = t; return R; };
  const caja = k === 'aeropuerto' ? [-826, 826, -96, 246] : k === 'parking' ? [-PARKING.ancho / 2, PARKING.ancho / 2, -PARKING.fondo / 2, PARKING.fondo / 2] : [-L - 16, L + 16, -11, 26], paso = k === 'aeropuerto' ? 12 : 4;
  for (let u = caja[0]; u <= caja[1]; u += paso) for (let v = caja[2]; v <= caja[3]; v += paso) {
    const p = en(u, v), q = red.que(...p); if (red.celda(...p) < 0) return no('Fuera del mapa'); if (q === AGUA || q === CAUCE) return no('Ahí hay agua'); if (q === MURO) return no('La muralla no deja sitio'); if (q === HITO) return no('Ahí hay un pueblo o un monumento'); if (q === VIA) return no('Ese suelo ya está ocupado'); if (q === CALLE) return no('Pisa una calle: muévelo un poco');
  }
  const dentro = (x0, y0, M) => { const X = x0 - s.x, Y = y0 - s.y, u = X * Math.cos(s.r) + Y * Math.sin(s.r), v = -X * Math.sin(s.r) + Y * Math.cos(s.r); return u > caja[0] - M && u < caja[1] + M && v > caja[2] - M && v < caja[3] + M; };
  for (let y = s.y - 950; y < s.y + 950; y += 15) if (dentro(LINEA.x, y, 22)) return no('Por ahí pasa la línea eléctrica nacional'); if (Object.values(P.tendido.postes).some(([a, b]) => dentro(a, b, 8))) return no('Hay postes de la luz en medio');
  let suelos = [k === 'aeropuerto' ? llano(s) : k === 'parking' ? planta(s) : solarEstacion([s.x, s.y, s.r, L])];
  if (k === 'aeropuerto') for (const t of red.tramos.values()) { const A = red.nodos.get(t.a), B = red.nodos.get(t.b); for (let d = 0; d <= t.largo; d += 20) { const X = A.x + ((B.x - A.x) * d) / t.largo - s.x, Y = A.y + ((B.y - A.y) * d) / t.largo - s.y, u = X * Math.cos(s.r) + Y * Math.sin(s.r), v = -X * Math.sin(s.r) + Y * Math.cos(s.r); if (Math.abs(u) < 830 && v > -98 && v < 248) return no('Pisa una carretera: muévelo o gíralo'); } }
  if (k === 'trengrau') {
    const e = enlace(s); if (!e) return no('Está pegada a la línea del puerto: apártala un poco'); if (e.giro > 1.75) return no('El tren no puede girar tanto: gira la estación'); R.via = e.pts; const l = curva(e.pts);
    for (let i = 1; i < l.length; i++) { const n = Math.ceil(Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]) / 6); for (let j = 0; j < n; j++) { const q = red.que(l[i - 1][0] + ((l[i][0] - l[i - 1][0]) * j) / n, l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * j) / n); if (q === AGUA) return no('La vía pasaría por el agua'); if (q === MURO) return no('La vía choca con la muralla'); if (q === HITO && l[i][0] < 2700) return no('La vía choca con un pueblo o un monumento'); } }
    suelos = [...suelos, [l, ANCHO_VIA]];
  }
  const [px, py] = puertaDe(k, s); R.puerta = [px, py]; if (tanteo) { R.ok = true; return R; }
  if (k === 'parking') { const c = cerca(red, px, py, 30); if (!c) return no('Tiene que tocar una calle'); R.cerca = ['aeropuerto', 'trengrau'].filter((q) => P.sitios?.[q] && Math.hypot(...puertaDe(q, P.sitios[q]).map((v, i) => v - [s.x, s.y][i])) < PARKING.lejos); if (!R.cerca.length) return no(`Queda lejos: a menos de ${PARKING.lejos} m de la estación o del aeropuerto`); if (P.dinero < PARKING.dinero) return no('Te falta dinero'); R.dinero += PARKING.dinero; }
  const pisa = new Set(suelos.flatMap((q) => red.pisaVia(...q))); for (const p of pisa) if (p.z !== 4 && (p.n || p.obra)) { if (p.z === 5) return no('Ahí hay un servicio: derríbalo antes'); R.casas++; } else R.campos++;
  if (k === 'parking' && R.casas) return no('Hay edificios en medio'); if (R.casas > 40) return no(`Habría que tirar ${R.casas} edificios: demasiado`);
  R.dinero += R.casas * 60 + R.campos * 4;
  if (k === 'aeropuerto') for (const p of red.parcelas.values()) if (p.z === 1 && p.n) { const X = p.x - s.x, Y = p.y - s.y, u = X * Math.cos(s.r) + Y * Math.sin(s.r), v = -X * Math.sin(s.r) + Y * Math.cos(s.r); if (Math.abs(u) < 2600 && Math.abs(v) < 420) R.oyen += p.o; } // los de debajo de los aviones
  const casco = red.mapa.casco; R.lejos = Math.hypot(px - casco[0], py - casco[1]); R.ok = true; return R;
}
/** El imán: si justo ahí no cabe, el hueco más cercano que valga. Si no hay, dice por qué no. */
export function acercar(P, k, x, y, r) {
  const e = estudiarSitio(P, k, x, y, r); if (e.ok || k === 'parking') return e; const paso = k === 'aeropuerto' ? 90 : 24; let fallos = 0;
  for (let n = 1; n < 5; n++) for (let i = 0; i < n * 8; i++) { const a = (i / (n * 8)) * Math.PI * 2, q = estudiarSitio(P, k, x + Math.cos(a) * n * paso, y + Math.sin(a) * n * paso, r, true); if (q.ok) { const w = estudiarSitio(P, k, q.s.x, q.s.y, r); if (w.ok) return w; if (++fallos > 2) return e; } }
  return e;
}
/** Si desde la entrada sale una calle recta hasta la red sin cruzar la vía nueva: lo que una persona haría en un minuto. */
function facil(P, k, e) {
  const g = gira(e.s), [ax, ay] = k === 'aeropuerto' ? g(-180, 274) : g(0, 60), lado = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), corta = (a, b) => (e.via ?? []).some((q, i, l) => i && lado(a, b, l[i - 1]) * lado(a, b, q) < 0 && lado(l[i - 1], q, a) * lado(l[i - 1], q, b) < 0);
  return [...P.red.nodos.values()].filter((n) => n.tramos.length && !n.nivel && Math.hypot(n.x - ax, n.y - ay) < 400).sort((a, b) => Math.hypot(a.x - ax, a.y - ay) - Math.hypot(b.x - ax, b.y - ay)).slice(0, 10).some((n) => !corta([ax, ay], [n.x, n.y]) && P.estudiarCalle([{ x: ax, y: ay }, n], 1).ok);
}
/** Un sitio que valga, cerca de donde se pide y con la entrada hacia la ciudad: para empezar a mirar desde algo bueno. */
export function buscarSitio(P, k, x, y, r0 = 0) {
  const park = k === 'parking', paso = k === 'aeropuerto' ? 260 : park ? 24 : 45, [cx, cy] = P.red.mapa.casco, l = [];
  for (let n = 0; n < (park ? 30 : 12); n++) {
    for (let i = 0; i < Math.max(1, n * 6); i++) { const a = (i / Math.max(1, n * 6)) * Math.PI * 2, X = x + Math.cos(a) * n * paso, Y = y + Math.sin(a) * n * paso, q = park ? encajar(P, X, Y) : { x: X, y: Y };
      for (const r of park ? [q.r] : [0, 0.8, 1.57, 2.36, 3.14, 3.94, 4.71, 5.5].map((g) => r0 + g)) { const e = estudiarSitio(P, k, q.x, q.y, r, true); if (!e.ok) continue; if (park) { const w = estudiarSitio(P, k, q.x, q.y, r); if (w.ok) return w; continue; }
        const [u, v] = gira(e.s)(k === 'aeropuerto' ? -180 : 0, k === 'aeropuerto' ? 300 : 75), c = cerca(P.red, u, v, 400); l.push({ e, nota: n * paso * 0.7 + Math.hypot(u - cx, v - cy) * (k === 'aeropuerto' ? 1.5 : 0.25) + (c?.d ?? 400) * 2 }); } }
    if (l.length && n > (k === 'aeropuerto' ? 3 : 6)) break;
  }
  let mejor = null; for (const { e } of l.sort((a, b) => a.nota - b.nota).slice(0, k === 'aeropuerto' ? 10 : 60)) { const w = estudiarSitio(P, k, e.s.x, e.s.y, e.s.r); if (!w.ok) continue; w.pena = w.casas + w.oyen / 15 + (facil(P, k, w) ? 0 : 40); if (!mejor || w.pena < mejor.pena) mejor = w; if (mejor.pena < 1) break; }
  return mejor;
}
/** Un aparcamiento se pega solo a la calle más cercana, de cara a ella. */
export function encajar(P, x, y) { const c = cerca(P.red, x, y, 90); if (!c || c.d < 0.5) return { x, y, r: 0 }; const d = TIPOS[c.tipo].medio + PARKING.fondo / 2 + 3, ux = (x - c.x) / c.d, uy = (y - c.y) / c.d; return { x: c.x + ux * d, y: c.y + uy * d, r: Math.atan2(uy, ux) - Math.PI / 2 }; }

/** Lo pone: paga, tira lo que pisa y deja hecha la entrada, para que se le enganche una calle. */
export function ponerSitio(P, e) {
  const { red } = P, { k, s } = e; P.sitios = { ...P.sitios }; if (k === 'parking') P.sitios.parking = [...(P.sitios.parking ?? []), s]; else P.sitios[k] = s;
  P.dinero -= e.dinero; if (e.casas) P.efecto({ vecinos: -Math.min(10, e.casas) }); if (e.oyen > 20) P.efecto({ vecinos: -Math.min(8, Math.round(e.oyen / 90) + 1) });
  if (k === 'trengrau') { for (const t of callesBajoVia(red, k, viasDe(P).trengrau)) if (red.tramos.has(t.id)) red.demoler(t); red.ponerVia(...solarEstacion([s.x, s.y, s.r, L])); }
  red.ponerVia(...(k === 'parking' ? planta(s) : sueloDe(P, k)));
  if (k !== 'parking') { const en = gira(s), [u, v] = k === 'aeropuerto' ? [-180, 249] : [0, 31], a = en(u, v), c = cerca(red, ...en(u, v + 40), 60), b = c ? [c.x, c.y] : en(u, v + 45); red.abierto = red.enBloque = true; red.construir(...a, ...b, k === 'aeropuerto' ? 2 : 1, k === 'aeropuerto' ? 'Accés a l’Aeroport' : 'Carrer de l’Estació'); red.abierto = red.enBloque = false; red.repasar([], false); }
  P.limpiarLineas(); P.calcularBarrios(); return e;
}
