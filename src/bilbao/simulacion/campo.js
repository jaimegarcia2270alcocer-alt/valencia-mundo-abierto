// El campo entre la villa y la ría: caseríos, prados con su linde, huertas, manzanos, ganado, senderos y bosque.
// Es decorado: sale del mapa y de lo construido, no da ni quita nada en la partida y por eso no se guarda.
import { BARRIOS, camino } from './plano.js';
import { suelo as deVecinos } from './astilleros-dos.js';
import { huella } from './fabril.js';

export const LADO = 62, CELDAS = 128, MEDIA = CELDAS / 2;
/** Para qué se usa cada prado. El número es el que lee el suelo al pintarse. */
export const USO = { monte: 0, prado: 1, heno: 2, maiz: 3, labrada: 4, manzanal: 5, bosque: 6, pinar: 7, huertos: 8, baldio: 9 };
const azar = (n) => { const s = Math.sin(n * 127.1 + 3.3) * 43758.5453; return s - Math.floor(s); };
const al = (ix, iy, k = 0) => azar(ix * 1.37 + iy * 57.31 + k * 13.7);
const radioMina = (n) => 40 + n * 22;

/** El mapa se tuerce un poco para que ningún linde salga recto. El suelo hace la misma cuenta. */
const tuerce = (x, y) => [.28 * Math.sin(x * .019 + y * .011) + .10 * Math.sin(y * .047 + 1.3), .28 * Math.sin(y * .017 - x * .012 + 2.1) + .10 * Math.sin(x * .043)];
const nudo = (ix, iy) => [al(ix, iy, 1), al(ix, iy, 2)];
/** El prado que hay en un punto: su nudo, lo lejos que cae el linde (0 es el linde) y quién está al otro lado. */
export function prado(x, y) {
  const [tx, ty] = tuerce(x, y), px = x / LADO + tx, py = y / LADO + ty, ix = Math.floor(px), iy = Math.floor(py); let d1 = 9, d2 = 9, a = 0, b = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const [ox, oy] = nudo(ix + i, iy + j), rx = Math.abs(ix + i + ox - px), ry = Math.abs(iy + j + oy - py), q = Math.max(rx, ry) * .6 + Math.hypot(rx, ry) * .4, k = clave(ix + i, iy + j); if (q < d1) { d2 = d1; b = a; d1 = q; a = k; } else if (q < d2) { d2 = q; b = k; } }
  return { k: a, otro: b, linde: d2 - d1 };
}
export const clave = (ix, iy) => (iy + MEDIA) * CELDAS + ix + MEDIA;
const deClave = (k) => [(k % CELDAS) - MEDIA, Math.floor(k / CELDAS) - MEDIA];
/** Dónde cae en el mapa el nudo de un prado. */
function centro(ix, iy) { const [ox, oy] = nudo(ix, iy); let x = (ix + ox) * LADO, y = (iy + oy) * LADO; for (let i = 0; i < 14; i++) { const [tx, ty] = tuerce(x, y); x = (ix + ox - tx) * LADO; y = (iy + oy - ty) * LADO; } return [x, y]; }
/** Lo tupido que es el monte en un punto, de 0 a 1 y pico. */
export const espesura = (x, y, h) => .5 + .5 * Math.sin(x * .0061 + 1.3) * Math.cos(y * .0073) + .28 * Math.sin(x * .021 + y * .017) + .14 * (h > 30 ? 1 : 0) - (h < 8 ? .2 : 0);

/** Los caseríos: por las laderas, lejos de todo lo que se pueda construir. [x, y, rumbo, piso] */
export function granjas(L) {
  const { T, rutas: R, solares, minas, hornos, muelles, calles, cable } = L, est = [...Object.values(R).flat(), ...minas.flatMap((m) => [[m.x, m.y, 90]]), ...hornos.map((h) => [h.x, h.y, 45]), ...muelles.map((h) => [h.x, h.y, 30]), ...[...solares.values()].map((p) => [p.x, p.y, 22]), ...calles.flatMap((c) => [c.a, c.z]), cable.a, cable.z, ...huella().map(([x, y]) => [x, y, 24])], l = [];
  for (let i = 0; i < 2600 && l.length < 74; i++) { const x = T.x0 + 90 + azar(i * 1.31 + 4) * (T.x1 - T.x0 - 180), y = T.y0 + 90 + azar(i * 2.17 + 9) * (T.y1 - T.y0 - 180), h = T.altura(x, y); if (h < 5 || h > 125) continue; const q = [[14, 0], [-14, 0], [0, 14], [0, -14]].map(([a, b]) => T.altura(x + a, y + b)); if (Math.max(...q) - Math.min(...q) > 7 || Math.min(...q) < 3) continue; if (l.some((g) => Math.hypot(g[0] - x, g[1] - y) < 150) || est.some((e) => Math.hypot(e[0] - x, e[1] - y) < (e[2] ?? 0) + 22)) continue; l.push([x, y, Math.atan2(q[1] - q[0], q[3] - q[2]) + Math.PI, Math.max(h, (Math.max(...q) + h) / 2) + .1]); }
  return l;
}

/** Casillas de seis metros. pon: ocupa un círculo; hay: si un punto cae en lo ocupado. */
export class Ocupado {
  constructor() { this.C = new Set(); }
  pon(x, y, r) { for (let a = -r; a <= r; a += 5) for (let b = -r; b <= r; b += 5) if (a * a + b * b <= r * r) this.C.add((Math.round((x + a) / 6) + 5000) * 20000 + Math.round((y + b) / 6) + 5000); }
  hay(x, y) { return this.C.has((Math.round(x / 6) + 5000) * 20000 + Math.round(y / 6) + 5000); }
  /** Lo mismo con cuerpo: un círculo entero. */
  toca(x, y, r) { for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * .7, r * .7], [-r * .7, r * .7], [r * .7, -r * .7], [-r * .7, -r * .7]]) if (this.hay(x + a, y + b)) return true; return false; }
}
/** Todo lo que hoy está hecho o en obras, sin contar el campo. */
export function construido(P) {
  const o = new Ocupado(), L = P.L, pon = (x, y, r) => o.pon(x, y, r);
  for (const p of L.solares.values()) if (P.barrios.includes(p.b)) pon(p.x, p.y, p.t ? 21 : 13);
  for (const k of ['carros', 'subida', 'sirga', 'tren']) for (const [x, y] of L.rutas[k]) pon(x, y, 10);
  for (const m of L.minas) { const n = P.minas[m.id]?.n; if (n) pon(m.x, m.y, radioMina(n) + 12); }
  for (const m of L.muelles) pon(m.x - m.nx * 20, m.y - m.ny * 20, 34);
  for (const h of L.hornos) for (const u of [-22, 0, 22]) if (P.hornos[h.id]) pon(h.x + u, h.y, 26);
  for (const [x, y, r] of [...deVecinos(P.dia), ...huella(P.dia).map(([x, y, r]) => [x, y, r + 11])]) pon(x, y, r + 4);
  if (P.lineas.tranvia) for (const [x, y] of L.rutas.tranvia) pon(x, y, 12);
  for (const [k, q] of Object.entries(L.sitios)) if (P.lineas[k]) {
    if (q.a) { const l = Math.hypot(q.z[0] - q.a[0], q.z[1] - q.a[1]); for (let d = -52; d <= l + 52; d += 6) pon(q.a[0] + ((q.z[0] - q.a[0]) * d) / l, q.a[1] + ((q.z[1] - q.a[1]) * d) / l, k === 'puentev' ? 12 : 9); }
    else { const c = Math.cos(q.r), n = Math.sin(q.r); for (let u = -q.w / 2; u <= q.w / 2; u += 8) for (let v = -q.f / 2; v <= q.f / 2; v += 8) pon(q.x + u * c - v * n, q.y + u * n + v * c, 9); }
  }
  for (const c of L.calles) if (P.barrios.includes(c.b)) for (let i = 0; i <= 12; i++) pon(c.a[0] + ((c.z[0] - c.a[0]) * i) / 12, c.a[1] + ((c.z[1] - c.a[1]) * i) / 12, 10);
  return o;
}
/** Hasta dónde aprieta hoy cada barrio, mina y horno: ahí el campo se retira. [x, y, r, es mina u horno] */
export function presion(P) {
  const n = {}; for (const i of Object.keys(P.casas)) { const b = P.L.solares.get(+i)?.b; n[b] = (n[b] ?? 0) + 1; }
  return [...P.barrios.map((b) => [BARRIOS[b].x, BARRIOS[b].y, 95 + 2.1 * Math.min(110, n[b] ?? 0), 0]), ...P.L.minas.filter((m) => P.minas[m.id]?.n).map((m) => [m.x, m.y, radioMina(P.minas[m.id].n) + 46, 1]), ...P.L.hornos.filter((h) => P.hornos[h.id]?.n).map((h) => [h.x, h.y, 78, 1])];
}

const guardado = new WeakMap();
/** Lo que no cambia en toda la partida: prados, lindes y a qué caserío pertenece cada uno. */
export function campo(L) {
  if (guardado.has(L)) return guardado.get(L); const T = L.T, G = granjas(L), prados = new Map();
  for (let iy = Math.floor(T.y0 / LADO) - 1; iy <= T.y1 / LADO + 1; iy++) for (let ix = Math.floor(T.x0 / LADO) - 1; ix <= T.x1 / LADO + 1; ix++) {
    const [x, y] = centro(ix, iy); if (x < T.x0 + 30 || x > T.x1 - 30 || y < T.y0 + 30 || y > T.y1 - 30) continue; const k = clave(ix, iy), v = [];
    if (prado(x, y).k !== k) continue; // uno de esos retales que quedan sin centro
    for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.2832, c = Math.cos(a), s = Math.sin(a); let r = 6; while (r < 90 && prado(x + c * r, y + s * r).k === k) r += 6; let r0 = r - 6; for (let j = 0; j < 6; j++) { const m = (r0 + r) / 2; if (prado(x + c * m, y + s * m).k === k) r0 = m; else r = m; } v.push([x + c * r, y + s * r, prado(x + c * (r + .4), y + s * (r + .4)).k]); }
    const H = v.map((p) => T.altura(p[0], p[1])), h = T.altura(x, y), min = Math.min(h, ...H), max = Math.max(h, ...H); prados.set(k, { k, x, y, h, min, max, v, n: al(ix, iy, 5), m: al(ix, iy, 6), b: espesura(x, y, h) });
  }
  // cada caserío, con los prados de alrededor
  const libres = [...prados.values()].filter((p) => p.min > 2.7 && p.h < 135 && p.max - p.min < 30), PLAN = ['manzanal', 'prado', 'heno', 'maiz', 'prado', 'labrada', 'prado', 'heno'];
  G.forEach(([x, y], g) => { const l = libres.filter((p) => p.g === undefined && Math.hypot(p.x - x, p.y - y) < 128).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, 7); l.forEach((p, i) => { p.g = g; p.u = USO[p.max - p.min > 15 && i ? 'prado' : PLAN[(i + (azar(g * 3.7) * 3 | 0)) % PLAN.length]]; }); });
  for (const p of prados.values()) if (p.u === undefined) {
    const llano = p.max - p.min; if (p.min < 2.3 && p.h < 3) p.u = USO.monte; else if (p.b > .66) { p.u = USO.bosque; if (p.h > 26 && p.m < .5) p.pinar = 1897 + Math.round(p.n * 60); }
    else if (p.h > 60 || llano > 24) { p.u = USO.monte; if (p.h > 40 && p.m < .42) p.pinar = 1902 + Math.round(p.n * 58); } else p.u = USO[p.n < .16 ? 'maiz' : p.n < .28 ? 'labrada' : p.n < .5 ? 'heno' : 'prado'];
  }
  const o = { L, G, prados, huertas: G.map((g, i) => huerta(T, g, i)) }; guardado.set(L, o); return o;
}
/** La huerta, al lado más llano de la casa. */
function huerta(T, [x, y, r], i) { const c = Math.cos(r), s = Math.sin(r); let m = null; for (const [u, v, q] of [[-26, -2, 1.5708], [25, 3, 1.5708], [-2, 20, 0]]) { const X = x + u * c - v * s, Y = y + u * s + v * c, a = r + q, C = Math.cos(a), S = Math.sin(a), H = [[-7, -5], [7, -5], [7, 5], [-7, 5], [0, 0]].map(([p, w]) => T.altura(X + p * C - w * S, Y + p * S + w * C)), d = Math.max(...H) - Math.min(...H); if (Math.min(...H) > 2.4 && (!m || d < m.d)) m = { x: X, y: Y, r: a, d, g: i, h: Math.max(H[4], (H[0] + H[1] + H[2] + H[3]) / 4), sx: (H[1] + H[2] - H[0] - H[3]) / 28, sy: (H[2] + H[3] - H[0] - H[1]) / 20 }; } return m && m.d < 4.6 ? m : null; }

/** Los senderos, de caserío a caserío hasta dar con un camino. Va de uno en uno, que buscar paso lleva su rato. */
export function* sendas(L) {
  const { G } = campo(L), T = L.T, red = [...L.rutas.carros, ...L.rutas.sirga, ...L.rutas.subida].map((p) => [p[0], p[1]]), falta = new Set(G.map((_, i) => i)), S = [], cerca = (x, y) => { let m = null, d = 1e9; for (const q of red) { const e = Math.hypot(q[0] - x, q[1] - y); if (e < d) { d = e; m = q; } } return [d, m]; }, D = G.map((g) => cerca(g[0], g[1]));
  while (falta.size) {
    let i = -1; for (const j of falta) if (i < 0 || D[j][0] < D[i][0]) i = j; falta.delete(i); if (D[i][0] > 620) continue; const [x, y, r] = G[i], a = [x + Math.sin(r) * 13, y - Math.cos(r) * 13], c = camino(T, a, D[i][1], 'tierra', 12), nuevos = [[x, y]];
    if (c && c.every((p) => T.altura(p[0], p[1]) > 1.5)) { S.push(c); nuevos.push(...c); }
    red.push(...nuevos); for (const j of falta) for (const q of nuevos) { const e = Math.hypot(q[0] - G[j][0], q[1] - G[j][1]); if (e < D[j][0]) D[j] = [e, q]; } yield S;
  }
  return S;
}

/** El campo tal y como está hoy: qué uso tiene cada prado y qué hay puesto encima. o: lo ya construido. */
export function hoy(P, anyo, o = construido(P), S = []) {
  const L = P.L, T = L.T, C = campo(L), aprieta = presion(P), uso = new Uint8Array(CELDAS * CELDAS), r = { uso, seto: [], muro: [], almiar: [], huerta: [], manzano: [], oveja: [], vaca: [], G: C.G }, paso = new Ocupado(); for (const l of S) for (const [x, y] of l) paso.pon(x, y, 1);
  const sitio = new Ocupado(), cabe = (x, y, d) => !o.toca(x, y, d) && !sitio.toca(x, y, d) && T.altura(x, y) > 2.4, casas = new Ocupado(); for (const [x, y] of C.G) casas.pon(x, y, 15);
  for (const h of C.huertas) if (h && cabe(h.x, h.y, 7) && !aprieta.some(([x, y, d]) => Math.hypot(h.x - x, h.y - y) < d)) { r.huerta.push(h); sitio.pon(h.x, h.y, 9); }
  for (const p of C.prados.values()) {
    let u = p.u; if (p.pinar && anyo >= p.pinar) u = USO.pinar; const a = aprieta.find(([x, y, d]) => Math.hypot(p.x - x, p.y - y) < d + 30 && p.min > 1.6); if (a) u = a[3] ? USO.baldio : u === USO.bosque ? USO.bosque : p.n < .55 ? USO.huertos : USO.baldio; uso[p.k] = u; p.hoy = u;
  }
  const dentro = (p, i, f) => { const a = azar(p.k * .37 + i * 1.9) * 20, j = Math.floor(a), e = p.v[j], g = p.v[(j + 1) % 20], t = a - j, q = Math.sqrt(azar(p.k * .71 + i * 3.1)) * f; return [p.x + (e[0] + (g[0] - e[0]) * t - p.x) * q, p.y + (e[1] + (g[1] - e[1]) * t - p.y) * q]; };
  for (const p of C.prados.values()) if (p.g !== undefined && p.hoy === p.u) {
    const c = p.v; // el linde: muro de piedra en lo alto, seto en lo bajo, y abierto donde pasa el sendero
    for (let i = 0; i < 20; i++) { const a = c[i], b = c[(i + 1) % 20], v = C.prados.get(a[2]); if (a[2] !== b[2] || (v?.g !== undefined && v.hoy === v.u && v.k < p.k)) continue; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 4.6)), g = Math.atan2(b[1] - a[1], b[0] - a[0]), k = Math.max(p.h, v?.h ?? 0) > 46 || al(...deClave(Math.min(p.k, a[2])), 9) < .3 ? 'muro' : 'seto'; for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; if (paso.toca(x, y, 2) || casas.hay(x, y) || !cabe(x, y, 1.5)) continue; const w = l / n / 2, cs = Math.cos(g), sn = Math.sin(g), h0 = T.altura(x - cs * w, y - sn * w), h1 = T.altura(x + cs * w, y + sn * w); if (Math.min(h0, h1) < 2.2) continue; r[k].push([x, y, Math.min((h0 + h1) / 2, T.altura(x, y)), g, w * 2, Math.atan2(h1 - h0, w * 2)]); } }
    const libre = (x, y, d) => cabe(x, y, d) && !paso.toca(x, y, d) && !casas.toca(x, y, d) && prado(x, y).linde > .09;
    if (p.u === USO.heno) for (let i = 0; i < 9 && r.almiar.length < 400; i++) { const [x, y] = dentro(p, i, .8); if (i < 5 && libre(x, y, 3)) { r.almiar.push([x, y, T.altura(x, y), .85 + azar(p.k + i) * .4]); sitio.pon(x, y, 5); } }
    if (p.u === USO.manzanal) { const g = p.n * 3, cs = Math.cos(g), sn = Math.sin(g); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const x = p.x + (a * cs - b * sn) * 8.5, y = p.y + (a * sn + b * cs) * 8.5; if (azar(p.k + a * 7 + b * 31) < .86 && prado(x, y).k === p.k && libre(x, y, 3)) r.manzano.push([x, y, T.altura(x, y), 4.2 + azar(p.k * 3 + a + b * 9) * 1.4]); } }
    if (p.u === USO.prado) { const k = p.m < .62 ? 'oveja' : 'vaca', n = k === 'oveja' ? 5 + Math.floor(p.n * 7) : 2 + Math.floor(p.n * 3); let q = 0; for (let i = 0; i < 24 && q < n; i++) { const [x, y] = dentro(p, i, .62), d = k === 'oveja' ? 2.2 : 3.2; if (!libre(x, y, d + 1.6) || r[k].slice(r[k].length - q).some((e) => Math.hypot(e[0] - x, e[1] - y) < d * 2.2)) continue; r[k].push([x, y, azar(p.k + i * 5) * 6.28, p.k + i]); q++; } }
  }
  return r;
}
