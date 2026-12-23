// Lo que se mueve: gente, colas, cadenas de ladrillo, coches, tranvías y, en el bloqueo, un avión detrás de otro.
import * as THREE from 'three';
import { andante, persona } from '../../vista/figuras.js';
import { Piezas } from '../../vista/geometria.js';
import { chapa, vehiculo } from '../../vista/vehiculos.js';
import { TIPOS } from '../../simulacion/red.js';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), U = new THREE.Vector3(1, 1, 1), CERO = new THREE.Matrix4().makeScale(0, 0, 0);
const caja = (s, l, a, h0, h1, x, c, y = 0) => { const e = [[x - l / 2, y - a / 2], [x + l / 2, y - a / 2], [x + l / 2, y + a / 2], [x - l / 2, y + a / 2]]; s.tinte(c).paredes([e], h0, h1); s.tapa([e], h1); };
const CUERPO = {
  coche: 'menudo', coche2: 'berlina', camion: 'camion', tranvia: 'tranvia', // los mismos de Valencia
  avion: (s) => { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, b = a + 0.7854, C = Math.cos, S = Math.sin, m = (a + b) / 2; const P = (x, r, t) => [x, r * C(t), r * S(t) * 1.1]; s.tinte('#b9bdbf'); s.cuadro(P(7, 1.3, a), P(7, 1.3, b), P(-6, 1.2, b), P(-6, 1.2, a), [0, C(m), S(m)]); s.cuadro(P(9.5, 0.3, a), P(9.5, 0.3, b), P(7, 1.3, b), P(7, 1.3, a), [0.5, C(m), S(m)]); s.cuadro(P(-6, 1.2, a), P(-6, 1.2, b), P(-11, 0.25, b), P(-11, 0.25, a), [-0.2, C(m), S(m)]); } s.tinte('#a9adb0'); for (const [h, n] of [[-0.6, 1], [-0.75, -1]]) s.cuadro([3.4, -15, h + 0.8], [3.8, 0, h], [-0.6, 0, h], [1, -15, h + 0.8], [0, 0, n]), s.cuadro([3.8, 0, h], [3.4, 15, h + 0.8], [1, 15, h + 0.8], [-0.6, 0, h], [0, 0, n]); s.cuadro([-9, -5, 0.6], [-9, 5, 0.6], [-11, 5, 0.6], [-11, -5, 0.6], [0, 0, 1]); caja(s, 2.4, 0.2, 0.6, 4, -10, '#a9adb0'); for (const y of [-5, 5]) caja(s, 3.4, 1.2, -0.9, 0.5, 3.6, '#8e9294', y); },
};
const COLORES = [['#2b2e33', '#6b2c28', '#d8d2c2', '#3f5a72', '#7f8d8c', '#c9b46a', '#e6e3da'], ['#c8cbb8', '#9db0b8', '#d8cba8', '#b9a48c', '#8f9f8a', '#e2dfd2', '#a7b7c4']];
const SITIOS = 260;

export class Vida {
  constructor() {
    this.grupo = new THREE.Group(); this.cuanta = 1; this.andan = andante({}); this.quietos = andante({ quieto: true }); this.gente = []; this.paran = [];
    for (let k = 0; k < 7; k++) { const g = persona(k, false).geometria(), a = new THREE.InstancedMesh(g, this.andan, 40), q = new THREE.InstancedMesh(g, this.quietos, 60); for (const m of [a, q]) { m.frustumCulled = false; m.count = 0; this.grupo.add(m); } a.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.gente.push(a); this.paran.push(q); }
    this.coches = {}; for (const [k, f] of Object.entries(CUERPO)) { const suyo = typeof f === 'string', s = suyo ? vehiculo(f) : new Piezas(); if (!suyo) f(s); const m = s.malla(suyo ? chapa() : new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), i = new THREE.InstancedMesh(m.geometry, m.material, { coche: 130, coche2: 130, camion: 26, tranvia: 14, avion: 24 }[k]); i.count = 0; i.frustumCulled = false; this.grupo.add(i); this.coches[k] = i; }
    this.pasos = []; this.trafico = []; this.t = 0;
  }
  poner(P, frontera) {
    this.red = P.red; const T = [...P.red.tramos.values()]; for (const t of T) { const A = P.red.nodos.get(t.a), B = P.red.nodos.get(t.b); t.cruza = frontera.tr.some((q) => { const d = (B.x - A.x) * q.uy - (B.y - A.y) * q.ux; if (Math.abs(d) < 1) return false; const u = ((q.x - A.x) * q.uy - (q.y - A.y) * q.ux) / d, v = ((q.x - A.x) * (B.y - A.y) - (q.y - A.y) * (B.x - A.x)) / d; return u >= 0 && u <= 1 && v >= 0 && v <= q.L; }); }
    this.tramos = T; this.lados = new Map(); for (const p of P.red.parcelas.values()) if (!this.lados.has(p.t)) this.lados.set(p.t, p.l); for (const t of T) if (!this.lados.has(t.id)) this.lados.set(t.id, t.l); for (const l of Object.values(this.trafico)) for (const c of l) if (!P.red.tramos.has(c.t.id) || P.red.tramos.get(c.t.id) !== c.t) l.length = 0; this.cerca_ = null; this.pasos = this.pasos.filter((g) => P.red.tramos.get(g.t.id) === g.t);
  }
  estado(P) {
    const a = 1945.5 + P.mes / 12; this.anyo = a; this.muro = !P.unida && P.muro === 1; this.vuelan = P.bloqueo > 0; const metros = (this.tramos ?? []).reduce((s, t) => s + t.largo, 0), llena = Math.min(1, metros / 45000), autos = Math.min(metros / 260, (a < 1949 ? 26 : a < 1955 ? 60 : a < 1965 ? 90 : 120) * Math.sqrt(llena)) * this.cuanta; this.conTranvia = [0, 1].map((l) => P.A[l].tranvia > 0 || (!!P.unida && P.A[1 - l].tranvia > 0)); this.cupo = { coche: Math.round(autos * 0.45), coche2: Math.round(autos * 0.55), camion: Math.ceil(Math.min(metros / 700, (a < 1950 ? 24 : 16) * llena) * this.cuanta), tranvia: this.conTranvia.some(Boolean) ? Math.round((a < 1967 ? 14 : 8) * Math.max(0.3, llena) * this.cuanta) : 0 }; this.P = P; this.quietud = '';
  }
  nuevo(que) { const k = que === 'coche2' ? 'coche' : que, T = this.tramos, este = k === 'tranvia' && this.anyo > 1967; for (let i = 0; i < 60; i++) { const t = T[Math.floor(Math.random() * T.length)]; if (t.largo < 40 || (k === 'tranvia' && (t.tipo < 2 || t.tipo > 3 || !this.conTranvia[this.lados.get(t.id) ? 1 : 0])) || (k === 'camion' && t.tipo < 2 && this.tramos.length > 40) || (this.muro && t.cruza) || (este && !this.lados.get(t.id))) continue; const l = this.lados.get(t.id) ? 1 : 0; if (k === 'coche' && l && Math.random() < (que === k ? 0.2 : 0.8)) continue; /* en el Este, sobre todo utilitarios */ return { k, t, s: Math.random() * t.largo, d: Math.random() < 0.5 ? 1 : -1, v: (k === 'tranvia' ? 8 : k === 'camion' ? 9 : 12) * (0.8 + Math.random() * 0.4), c: new THREE.Color(k === 'tranvia' ? (l ? '#d8c89a' : '#d9b23a') : k === 'camion' ? '#5d6552' : COLORES[l][Math.floor(Math.random() * 7)]) }; } return null; }
  mover(dt, foco, dist, corre) {
    this.t += dt; if (!this.tramos || !this.P) return; const R = this.red;
    // tráfico por toda la ciudad
    for (const k of ['coche', 'coche2', 'camion', 'tranvia']) { const l = (this.trafico[k] ??= []); while (l.length < this.cupo[k]) { const c = this.nuevo(k); if (!c) break; l.push(c); } l.length = Math.min(l.length, this.cupo[k]); const m = this.coches[k]; m.visible = dist < 2300; let n = 0;
      if (m.visible) for (const c of l) { if (corre) { c.s += c.d * c.v * dt; if (c.s < 0 || c.s > c.t.largo) { const nodo = R.nodos.get(c.d > 0 ? c.t.b : c.t.a), op = nodo.tramos.map((i) => R.tramos.get(i)).filter((t) => t !== c.t && !(this.muro && t.cruza) && (k[1] === 'o' || (k === 'camion' && this.tramos.length <= 40) || (t.tipo > 1 && (k !== 'tranvia' || (t.tipo < 4 && this.conTranvia[this.lados.get(t.id) ? 1 : 0]))))), t = op[Math.floor(Math.random() * op.length)]; if (!t) { c.d *= -1; c.s = Math.max(0, Math.min(c.t.largo, c.s)); } else { c.d = t.a === nodo.id ? 1 : -1; c.s = c.d > 0 ? 0 : t.largo; c.t = t; } } }
        const A = R.nodos.get(c.t.a), B = R.nodos.get(c.t.b), ux = (B.x - A.x) / c.t.largo, uy = (B.y - A.y) / c.t.largo, w = TIPOS[c.t.tipo].medio, o = (k === 'tranvia' ? Math.min(3, w * 0.35) + (c.t.tipo === 3 ? 2.6 : 0) : w * 0.55) * c.d; V.set(A.x + ux * c.s + uy * o, 0.28, -(A.y + uy * c.s - ux * o)); Q.setFromAxisAngle(Y, Math.atan2(uy, ux) + (c.d < 0 ? Math.PI : 0)); m.setMatrixAt(n, M.compose(V, Q, U)); m.setColorAt(n, c.c); n++; }
      m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    // el puente aéreo
    const av = this.coches.avion; av.count = this.vuelan && this.pista ? 24 : 0; for (let i = 0; i < av.count; i++) { const f = (this.t * 0.012 + i / 24) % 1, [px, py] = this.pista, x = px - 4200 + 8400 * f, h = f < 0.5 ? 4 + Math.max(0, 0.475 - f) * 1500 : 4 + Math.max(0, f - 0.525) * 1500; V.set(x, h, -(py + (f < 0.5 ? 34 : -34) * 1)); Q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), f < 0.475 ? 0.03 : f > 0.525 ? 0.17 : 0); av.setMatrixAt(i, M.compose(V, Q, new THREE.Vector3(1.9, 1.9, 1.9))); } if (av.count) av.instanceMatrix.needsUpdate = true;
    this.andar(dt, foco, dist, corre);
  }
  /** La gente solo existe alrededor de donde se mira. */
  andar(dt, foco, dist, corre) {
    const ver = dist < 620, R = this.red; for (const m of [...this.gente, ...this.paran]) m.visible = ver; if (!ver) return; this.andan.uniforms.paso.value = this.t; this.quietos.uniforms.paso.value = this.t; const n = Array(7).fill(0);
    const cerca = this.cerca_?.x === Math.round(foco.x / 60) && this.cerca_?.y === Math.round(foco.y / 60) ? this.cerca_.l : (this.cerca_ = { x: Math.round(foco.x / 60), y: Math.round(foco.y / 60), l: this.tramos.filter((t) => { const A = R.nodos.get(t.a), B = R.nodos.get(t.b); return Math.hypot((A.x + B.x) / 2 - foco.x, (A.y + B.y) / 2 - foco.y) < SITIOS; }) }).l, N = Math.round(Math.min(cerca.reduce((s, t) => s + t.largo, 0) / 11, this.anyo < 1947 ? 110 : 170) * this.cuanta);
    if (cerca.length) while (this.pasos.length < N) { const t = cerca[Math.floor(Math.random() * cerca.length)]; this.pasos.push({ t, s: Math.random() * t.largo, d: Math.random() < 0.5 ? 1 : -1, l: Math.random() < 0.5 ? 1 : -1, v: 1 + Math.random() * 0.6, k: Math.floor(Math.random() * 7), o: Math.random() * 1.4 }); } this.pasos.length = Math.min(this.pasos.length, N);
    for (const g of this.pasos) { if (corre) g.s += g.d * g.v * dt; const A = R.nodos.get(g.t.a), B = R.nodos.get(g.t.b); if (g.s < 1 || g.s > g.t.largo - 1) { g.d *= -1; if (!cerca.includes(g.t)) g.fuera = 1; } if (g.fuera || (!cerca.includes(g.t) && Math.random() < 0.02)) { const t = cerca[Math.floor(Math.random() * cerca.length)]; if (t) Object.assign(g, { t, s: Math.random() * t.largo, fuera: 0 }); continue; } const ux = (B.x - A.x) / g.t.largo, uy = (B.y - A.y) / g.t.largo, o = (TIPOS[g.t.tipo].medio + 0.7 + g.o) * g.l; if (n[g.k] >= 40) continue; V.set(A.x + ux * g.s - uy * o, 0.14, -(A.y + uy * g.s + ux * o)); Q.setFromAxisAngle(Y, Math.atan2(uy, ux) + (g.d < 0 ? Math.PI : 0)); this.gente[g.k].setMatrixAt(n[g.k]++, M.compose(V, Q, U)); this.gente[g.k].setColorAt?.(n[g.k] - 1, color(g)); }
    this.gente.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    const q = `${this.cerca_.x},${this.cerca_.y},${Math.floor(this.t / 4)}`; if (q !== this.quietud) { this.quietud = q; this.colas(foco); }
  }
  colas(foco) {
    const P = this.P, L = P.unida ? null : P.lados, n = Array(7).fill(0), pon = (x, y, r, i) => { const k = (i * 5 + (x | 0)) % 7, K = k < 0 ? k + 7 : k; if (n[K] >= 60) return; V.set(x, 0.16, -y); Q.setFromAxisAngle(Y, r); this.paran[K].setMatrixAt(n[K], M.compose(V, Q, U)); this.paran[K].setColorAt(n[K]++, color({ k: K, o: (i * 0.37) % 1.4 })); };
    for (const p of P.red.parcelas.values()) { if (Math.hypot(p.x - foco.x, p.y - foco.y) > SITIOS) continue; const c = Math.cos(p.r), s = Math.sin(p.r), en = (u, v) => [p.x + u * c - v * s, p.y + u * s + v * c], l = L?.[p.l]; let g = 0;
      if (p.m === 1) for (let i = 0; i < 7; i++) pon(...en(-9 + i * 1.7, -14.2 + (i % 2) * 0.5), p.r + (i % 2 ? 1.4 : -1.4), i + p.id); else if (l && !p.obra && !p.d) { if (p.k === 'tienda') g = Math.round((l.cola_ ?? 0) * 22); else if (p.k === 'comedor') g = 12; else if (p.k === 'comercio' && P.mes < 36) g = 8; else if (p.k === 'cine') g = 5; } for (let i = 0; i < g; i++) pon(...en(10 - i * 0.85, -14.4 + Math.sin(i * 1.9) * 0.16), p.r, i + p.id); }
    this.paran.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  }
}
const ROPA = ['#4a4640', '#5d564a', '#3c4650', '#6a5f52', '#73705f', '#59463c', '#88806e', '#4f5a4c'].map((c) => new THREE.Color(c)), ALEGRE = ['#a8423a', '#3f6f94', '#d2b25a', '#5c8a62', '#e2ddcf', '#74506e', '#2f3440', '#c2784a'].map((c) => new THREE.Color(c)); export const epoca = { v: 0 };
const color = (g) => { const i = Math.floor(g.o * 100 + g.k * 3) % 8; return (g.o * 10) % 1 < epoca.v ? ALEGRE[i] : ROPA[i]; };
