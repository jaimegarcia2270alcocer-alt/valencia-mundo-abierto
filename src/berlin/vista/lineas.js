// Las bocas de metro y de tren en la acera, que se ven siempre, y las líneas pintadas sobre la ciudad, que se ven cuando se piden.
import * as THREE from 'three';
import { Piezas } from '../../vista/geometria.js';
import { conDetalle } from '../../vista/detalle.js';
import { TIPOS } from '../../simulacion/red.js';
import { LINEAS, lugar, paradas, trozo } from '../simulacion/lineas.js';
import { conNieve } from './texturas.js';

export class Lineas {
  constructor() { this.grupo = new THREE.Group(); this.mat = conNieve(conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'fino'), false, 'bocas'); this.raya = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.86, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }); this.clave = ''; this.ver = false; this.bocas = null; this.capa = null; }
  /** Al día con la partida. Devuelve si ha cambiado algo que dé sombra. */
  estado(P, arboles = []) {
    const L = paradas(P), k = `${P.red.cambio}|${this.ver}|${L.map((q) => q.l.map((x) => x.e[0]).join('')).join()}`; if (k === this.clave) return false; this.clave = k;
    for (const m of [this.bocas, this.capa]) if (m) { this.grupo.remove(m); m.geometry.dispose(); } this.bocas = this.capa = null; this.puestas = new Map(); const s = new Piezas(); for (const q of L) this.boca(s, P.red, q, arboles); if (s.pos.length) { this.bocas = s.malla(this.mat); this.bocas.castShadow = this.bocas.receiveShadow = true; this.grupo.add(this.bocas); }
    if (this.ver) { this.capa = this.rayas(P, L); this.grupo.add(this.capa); } return true;
  }
  /** La boca va en la acera de la calle abierta más cercana, lejos de los cruces. Sin calle, no hay boca. */
  boca(s, red, q, arboles) {
    let m = null; for (const t of red.tramos.values()) { if (t.largo < 46 || t.puente || t.alto) continue; const A = red.nodos.get(t.a), B = red.nodos.get(t.b), ux = (B.x - A.x) / t.largo, uy = (B.y - A.y) / t.largo, d = Math.max(20, Math.min(t.largo - 20, (q.x - A.x) * ux + (q.y - A.y) * uy)), x = A.x + ux * d, y = A.y + uy * d, l = Math.hypot(q.x - x, q.y - y); if (l < (m?.l ?? 70)) m = { l, x, y, ux, uy, t, d, w: TIPOS[t.tipo].medio, e: (q.x - x) * -uy + (q.y - y) * ux > 0 ? 1 : -1 }; }
    if (!m) return; const o = m.w + 1.05, cerca = arboles.filter((a) => Math.hypot(a.x - m.x, a.y - m.y) < 26), libre = (k) => { const x = m.x + m.ux * k - m.uy * o * m.e, y = m.y + m.uy * k + m.ux * o * m.e; return m.d + k > 14 && m.d + k < m.t.largo - 14 && cerca.every((a) => Math.hypot(a.x - x, a.y - y) > 4.4) && (this.puestas.get(m.t.id) ?? []).every((z) => Math.abs(z.d - m.d - k) > 9); }, k = [0, 4, -4, 7, -7, 11, -11, 15, -15].find(libre); if (k === undefined) return; // ni encima de un árbol ni de otra boca
    m.x += m.ux * k; m.y += m.uy * k; m.d += k; (this.puestas.get(m.t.id) ?? this.puestas.set(m.t.id, []).get(m.t.id)).push({ d: m.d, e: m.e, abre: q.l.some((x) => x.e === 'abierta' || x.e === 'paso') });
    const P = (a, b, h) => [m.x + m.ux * a - m.uy * (o + b) * m.e, m.y + m.uy * a + m.ux * (o + b) * m.e, h], cerrada = q.l.every((x) => x.e !== 'abierta' && x.e !== 'paso'), F = cerrada ? '#6d6a62' : '#8e9499', caja = (c, a, b, u, v, h0, h1) => { const g = Math.abs(v - b), z = (b + v) / 2; s.tinte(c).barra(P(a, z, (h0 + h1) / 2), P(u, z, (h0 + h1) / 2), g, h1 - h0); };
    for (const b of [-0.72, 0.72]) caja(F, -2.6, b - 0.07, 2.2, b + 0.07, 0.15, 1.15); caja(F, 2.1, -0.75, 2.25, 0.75, 0.15, 1.15); caja('#1c1d1f', -2.5, -0.65, 2.1, 0.65, 0.15, 0.2);
    if (cerrada) { for (let i = 0; i < 5; i++) caja(i % 2 ? '#8a7356' : '#9c8463', -2.5 + i * 0.93, -0.8, -1.66 + i * 0.93, 0.8, 1.13, 1.22); } else for (let i = 0; i < 4; i++) caja('#7d7b75', -2.4 + i * 0.55, -0.64, -1.9 + i * 0.55, 0.64, 0.2, 0.42 - i * 0.05);
    s.tinte('#4d5357').barra(P(2.5, 0, 0.1), P(2.5, 0, 3.9), 0.14); const c = q.clase === 'u' ? '#2456a6' : '#2f8a4c', C = cerrada ? '#5b6066' : c; s.tinte(C).barra(P(2.5, -0.62, 3.6), P(2.5, 0.62, 3.6), 0.2, 1.24); // el rótulo se lee por los dos lados
    if (!cerrada) for (const k of [-1, 1]) { const R = (b, h) => P(2.5 + k * 0.115, b, h), t = (a, b, h0, h1) => s.tinte('#f4f1e6').cuadro(R(a, h0), R(b, h0), R(b, h1), R(a, h1), [m.ux * k, m.uy * k, 0]); if (q.clase === 'u') { t(-0.36, -0.16, 3.25, 4); t(0.16, 0.36, 3.25, 4); t(-0.36, 0.36, 3.15, 3.33); } else { const z = k * m.e; t(-0.34, 0.34, 3.9, 4.04); t(-0.34, 0.34, 3.53, 3.67); t(-0.34, 0.34, 3.16, 3.3); t(z > 0 ? -0.34 : 0.18, z > 0 ? -0.18 : 0.34, 3.6, 4); t(z > 0 ? 0.18 : -0.34, z > 0 ? 0.34 : -0.18, 3.2, 3.6); } }
  }
  rayas(P, L) {
    const s = new Piezas(), H = 2, tira = (a, b, w, c, h = H) => { const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = (-(b.y - a.y) / l) * w, ny = ((b.x - a.x) / l) * w; s.tinte(c).cuadro([a.x - nx, a.y - ny, h], [b.x - nx, b.y - ny, h], [b.x + nx, b.y + ny, h], [a.x + nx, a.y + ny, h], [0, 0, 1]); }, disco = (q, r, c, h) => { s.tinte(c); for (let i = 0; i < 14; i++) { const a = i * 0.4488, b = a + 0.4488; s.cuadro([q.x, q.y, h], [q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, h], [q.x + Math.cos(b) * r, q.y + Math.sin(b) * r, h], [q.x, q.y, h], [0, 0, 1]); } };
    for (const l of LINEAS) for (let i = 0; i < l.p.length - 1; i++) { const e = trozo(P, l, i); if (e === 'sin') continue; const a = lugar(l.p[i]), b = lugar(l.p[i + 1]); if (e === 'va') { tira(a, b, 5.4, '#15181a'); tira(a, b, 3.6, l.color); continue; } const n = Math.max(3, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 17)), en = (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); for (let j = 0; j < n; j++) tira(en((j + 0.15) / n), en((j + (e === 'pasa' ? 0.75 : 0.4)) / n), e === 'pasa' ? 3 : 2.4, e === 'pasa' ? l.color : '#8b8f92'); }
    for (const q of L) { const e = q.l.every((x) => x.e === 'fantasma' || x.e === 'cerrada' || x.e === 'agua'); disco(q, q.l.length > 1 ? 12 : 9, '#15181a', H); disco(q, q.l.length > 1 ? 9 : 6.4, e ? '#4a4f54' : '#f4f1e6', H); } const m = s.malla(this.raya); m.renderOrder = 8; m.frustumCulled = false; return m;
  }
  cerca(cam, dist) { if (this.bocas) this.bocas.visible = dist < 900; void cam; }
}
