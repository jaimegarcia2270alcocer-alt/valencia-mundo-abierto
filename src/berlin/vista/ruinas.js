// Lo que quedaba en 1945 donde el plano todavía no tiene calle: montones de cascote, cimientos, algún muro suelto y bordillos que marcan por dónde se pasaba.
// Son pocas piezas y sin gente. Se van retirando año a año, y al abrir una calle desaparece todo lo que había en ella.
import * as THREE from 'three';
import { fundirCapas } from '../../vista/geometria.js';
import { TIPOS } from '../../simulacion/red.js';
import { Taller } from './edificios.js';
import { alBorde, trazado } from './trazado.js';
import { abierta } from '../simulacion/propias.js';

const CELDA = 480, azar = (n) => { const s = Math.sin(n * 78.233 + 1.7) * 43758.5453; return s - Math.floor(s); }, elige = (l, n) => l[Math.floor(azar(n) * l.length) % l.length];
const LAD = ['#c99a88', '#b98876', '#d3a792', '#b07f6e'], REVOCO = ['#efe3c8', '#e2d3b4', '#e8dcc6', '#d8c6a6', '#cfc6b6'], CASCOTE = ['#d2c0ac', '#c4b3a4', '#cfb69e', '#bcaea4'], PIEDRA = ['#c9c5ba', '#d3cec1', '#b9b6ae'];
/** Cuánto queda por recoger: todo en 1945, la mitad hacia 1950 y nada en 1956. */
export const queda = (anyo) => Math.max(0, Math.min(1, (1956 - anyo) / 10.5)) ** 1.25;
/** Qué hay en un solar del plano: nada en la mayoría, y más en unas manzanas que en otras. El segundo número decide cuándo se retira. */
export function resto(id, x = 0, y = 0) { const n = azar(id * 1.31) / (0.75 + 0.65 * Math.sin(x * 0.0085 + 1) * Math.sin(y * 0.0098 + 2)), t = azar(id * 4.7 + 2); return n < 0.2 ? ['monton', t] : n < 0.27 ? ['cimientos', t] : n < 0.35 ? ['muro', t] : n < 0.37 ? ['chimenea', t] : null; }

/** Montón de cascote: una loma irregular, con ladrillos sueltos alrededor que solo se ven de cerca. */
function monton(t, F, u, v, r, h, s) {
  const N = 9, an = (i, k) => { const a = (i % N) * 0.6981 + azar(s) * 6, q = r * k * (0.8 + azar(s + (i % N) * 1.9 + k * 7) * 0.45); return [u + Math.cos(a) * q * 1.25, v + Math.sin(a) * q]; }, z = (i, k) => (k > 0.9 ? 0.02 : h * (k > 0.45 ? 0.62 : 0.94) * (0.78 + azar(s * 2 + (i % N) * 3.1 + k) * 0.44)), c = elige(CASCOTE, s), M = [1, 0.6, 0.22];
  for (let j = 0; j < 2; j++) for (let i = 0; i < N; i++) t.agua('escombro', c, [...an(i, M[j]), z(i, M[j])], [...an(i + 1, M[j]), z(i + 1, M[j])], [...an(i + 1, M[j + 1]), z(i + 1, M[j + 1])], [...an(i, M[j + 1]), z(i, M[j + 1])]);
  for (let i = 0; i < N; i++) t.tri('escombro', c, [...an(i, M[2]), z(i, M[2])], [...an(i + 1, M[2]), z(i + 1, M[2])], [u, v, h], [0, 0, 1]);
  for (let i = 0; i < 9; i++) { const a = azar(s + i * 5.3) * 6.3, q = r * (0.7 + azar(s + i * 2.2) * 0.75), x = u + Math.cos(a) * q * 1.2, y = v + Math.sin(a) * q, w = 0.3 + azar(s + i) * 0.5; F.bloque(x, y, x + w, y + w * 0.6, 0, 0.18 + w * 0.5, 'liso', elige(LAD, s + i), { techo: 'liso', cTecho: elige(LAD, s + i + 3) }); }
  if (azar(s * 3) < 0.45) t.barra('liso', '#5d5046', [u - r * 0.7, v, h * 0.35], [u + r * 0.75, v + 1.2, h * 1.25], 0.24); // una viga que asoma
}
/** Paño de fachada que se quedó en pie: machones, huecos de ventana sin nada detrás y el remate mordido. */
function muro(t, F, p) {
  const s = t.m, n = 3 + Math.floor(azar(s) * 3), A = 3.5, u0 = -13 + azar(s * 2) * (26 - n * A - 1.3), v0 = -12.3, v1 = -11.75, c = elige(azar(s * 6.7) < 0.68 ? REVOCO : LAD, s * 3), alto = Array.from({ length: n + 1 }, (_, i) => Math.max(2.2, (4.2 + azar(s * 1.7) * 7.5) * (0.45 + azar(s + i * 2.3) * 0.75))), O = { techo: 'escombro', cTecho: c, piso: 5.5, bah: 5.5 };
  for (let i = 0; i <= n; i++) { const u = u0 + i * A; t.bloque(u, v0, u + 1.3, v1, 0, alto[i], 'sorda', c, O); if (i === n) break; const m = Math.min(alto[i], alto[i + 1]), a = u + 1.3, b = u + A; if (azar(s + i * 9) < 0.8) t.bloque(a, v0, b, v1, 0, Math.min(m, 1.1), 'sorda', c, O); for (let h = 3.1; h < m - 0.4; h += 3.8) t.bloque(a, v0, b, v1, h, Math.min(m, h + 1.7), 'sorda', c, O); }
  monton(t, F, u0 + n * 1.7, -8.4, 3.2 + azar(s * 5) * 1.6, 1 + azar(s * 7), s + 4);
}
/** La planta de una casa que ya no está: los cimientos a ras de suelo, con sus cuartos. */
function cimientos(t, F, p) {
  const s = t.m, c = elige(LAD, s), B = (a, b, x, y, h) => t.bloque(a, b, x, y, 0, h, 'sorda', c, { techo: 'escombro', cTecho: elige(CASCOTE, s), piso: 5.5, bah: 5.5 }), h = (i) => 0.35 + azar(s + i * 3.7) * 0.75;
  B(-12, -12.3, -3.5, -11.8, h(1)); B(-1.5, -12.3, 9, -11.8, h(2)); B(-12, -11.8, -11.5, -2, h(3)); B(11.5, -8, 12, -0.6, h(4)); B(-8, -1.1, 12, -0.6, h(5)); B(-3.7, -11.8, -3.2, -4, h(6)); if (azar(s * 6) < 0.6) B(4, -8, 4.5, -1.1, h(7)); if (azar(s * 4) < 0.55) monton(t, F, 6.5, -5 + azar(s) * 2, 2.2, 0.8, s + 9);
}
/** La chimenea, que siempre aguantaba más que la casa. */
function chimenea(t, F) { const s = t.m, h = 8 + azar(s) * 5, c = elige(LAD, s); t.bloque(-1.1, -6.6, 1.1, -5.6, 0, h, 'sorda', c, { techo: 'liso', cTecho: '#3a2f2b', piso: 5.5, bah: 5.5 }); t.bloque(1.1, -6.6, 4.4, -6.1, 0, h * 0.4, 'sorda', c, { techo: 'escombro', cTecho: c, piso: 5.5, bah: 5.5 }); monton(t, F, 0.5, -4, 4, 1.5, s); }
const PIEZA = { monton: (t, F) => { const s = t.m; monton(t, F, -3 + azar(s) * 6, -4 + azar(s * 2) * 6, 3.6 + azar(s * 3) * 3.2, 1.1 + azar(s * 4) * 1.7, s); if (azar(s * 8) < 0.35) monton(t, F, 7, 5, 2.6, 0.9, s + 11); }, muro, cimientos, chimenea };

export class Ruinas {
  constructor(edificios) { this.e = edificios; this.grupo = new THREE.Group(); this.celdas = new Map(); this.clave = ''; }
  /** Reparte, una sola vez, qué hay en cada solar y en cada calle del plano que siga sin abrir. */
  repartir(mapa, vedado) {
    const Z = trazado(mapa), k = (x, y) => `${Math.floor(x / CELDA)},${Math.floor(y / CELDA)}`, mete = (x, y, q) => { const c = k(x, y); (this.sitios.get(c) ?? this.sitios.set(c, []).get(c)).push(q); }; this.sitios = new Map(); this.mapa = mapa;
    for (const p of Z.parcelas.values()) { const r = resto(p.id, p.x, p.y); if (r && !vedado(p.x, p.y)) mete(p.x, p.y, { p, que: r[0], t: r[1], calle: p.t }); }
    for (const t of Z.tramos.values()) { const A = Z.nodos.get(t.a), B = Z.nodos.get(t.b), x = (A.x + B.x) / 2, y = (A.y + B.y) / 2; if (!t.puente && azar(t.id * 2.9) < 0.75) mete(x, y, { tr: t, A, B, t: azar(t.id * 6.1), calle: t.id }); }
  }
  /** Rehace solo los trozos donde algo ha cambiado. Devuelve si hay que repasar las sombras. */
  estado(P, vedado) {
    const anyo = 1945.5 + P.mes / 12, f = queda(anyo), clave = `${Math.floor(P.mes / 2)}|${P.red.cambio}`; if (this.mapa !== P.mapa) { this.repartir(P.mapa, vedado); this.clave = ''; } if (clave === this.clave) return false; this.clave = clave; let cambia = false;
    for (const [c, l] of this.sitios) { const hay = l.filter((q) => q.t < f && !abierta(P.red, q.calle) && !this.pisada(P, q)), k = `${hay.length}:${hay.reduce((s, q) => s + q.calle, 0)}`, v = this.celdas.get(c); if (v?.k === k) continue; for (const m of v?.m ?? []) { this.grupo.remove(m); m.geometry.dispose(); } cambia = true; this.celdas.set(c, { k, m: this.hacer(hay) }); }
    return cambia;
  }
  /** Si una calle trazada a mano, o sus solares, ocupan ese resto. */
  pisada(P, q) {
    if (!P.m.propias) return false; const R = P.red, en = (x, y) => alBorde(R, x, y) < 9 || (R.porParcela.get(R.lugar(x, y)) ?? []).some((p) => p.id >= 1e6 && Math.hypot(p.x - x, p.y - y) < 20); if (q.p) return en(q.p.x, q.p.y);
    const n = Math.ceil(q.tr.largo / 14); for (let i = 1; i < n; i++) if (en(q.A.x + ((q.B.x - q.A.x) * i) / n, q.A.y + ((q.B.y - q.A.y) * i) / n)) return true; return false;
  }
  hacer(hay) {
    const C = {}, D = {}; for (const q of hay) if (q.p) PIEZA[q.que](new Taller(C, q.p), new Taller(D, q.p), q.p); else this.bordillos(C, D, q);
    return [C, D].map((c, i) => { const m = fundirCapas(c, this.e.capa, this.e.mat); if (!m) return null; m.castShadow = !i; m.receiveShadow = true; m.userData.fino = i; m.geometry.computeBoundingSphere(); this.grupo.add(m); return m; }).filter(Boolean);
  }
  /** Una calle que ya no se usa: bordillo a trozos, corros de adoquín entre la hierba y una farola doblada. */
  bordillos(C, D, { tr, A, B }) {
    const L = tr.largo, p = { x: A.x, y: A.y, r: Math.atan2(B.y - A.y, B.x - A.x), id: tr.id, s: tr.id * 0.77, d: 0 }, t = new Taller(C, p), F = new Taller(D, p), w = TIPOS[tr.tipo].medio, s = tr.id * 1.37;
    for (const e of [-1, 1]) for (let u = 9, i = 0; u < L - 12; i++) { const l = 4 + azar(s + i * 2.1 + e) * 11, z = Math.min(L - 9, u + l); if (azar(s + i * 5.7 + e * 3) < 0.62) t.bloque(u, e * w - 0.17, z, e * w + 0.17, 0, 0.2, 'liso', elige(PIEDRA, s + i), { techo: 'liso', cTecho: elige(PIEDRA, s + i + 1) }); u = z + 1 + azar(s + i) * 9; }
    for (let u = 12, i = 0; u < L - 12; u += 9 + azar(s + i) * 16, i++) { const v = (azar(s + i * 3.3) - 0.5) * w * 1.3, R = 1.6 + azar(s + i * 4.1) * 2.6; for (let j = 0; j < 14; j++) { const a = azar(s + i * 7 + j * 1.3) * 6.3, q = Math.sqrt(azar(s + i * 3 + j * 2.7)) * R, x = u + Math.cos(a) * q * 1.7, y = v + Math.sin(a) * q; (j < 5 ? t : F).tapa('liso', elige(PIEDRA, s + i + j), x - 0.55, y - 0.32, x + 0.55, y + 0.32, 0.05 + j * 0.002); } }
    if (azar(s * 2.2) < 0.4 && L > 50) { const u = L * (0.3 + azar(s) * 0.4), v = w + 1; t.barra('liso', '#4a4f4c', [u, v, 0], [u + 0.5, v, 3.4], 0.2); t.barra('liso', '#4a4f4c', [u + 0.5, v, 3.4], [u + 2.6, v - 0.5, 4.3], 0.16); }
  }
  cerca(cam, ver) { for (const { m } of this.celdas.values()) for (const q of m) { const s = q.geometry.boundingSphere; q.visible = s.center.distanceTo(cam) - s.radius < (q.userData.fino ? Math.min(ver, 330) : 1500); } }
}
