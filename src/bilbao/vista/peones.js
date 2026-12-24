// Gente que va y viene por muelles y astillero: un solo dibujo para todos.
import * as THREE from 'three';
import { materialBarcos } from './barcos/material.js';
import { Modelo } from './barcos/modelo.js';

const azar = (n) => { const s = Math.sin(n * 91.7 + 1.3) * 43758.5453; return s - Math.floor(s); }, ROPA = ['#8a94a4', '#a08a70', '#7d8a78', '#b3a78f', '#b86a5a', '#d8cfb8', '#6f7a86'].map((c) => new THREE.Color(c));
/** Una persona en blanco, para teñirla. pose como en Modelo.hombre. saco: lleva algo al hombro. */
export function figura(pose = 0, saco = 0, laton = 0) { const m = new Modelo(2); m.hombre(0, 0, 0, { ropa: '#ffffff', bajo: '#b8b0a4', gorro: '#8a8478', mira: Math.PI, pose }); if (saco) m.tubo('#d8c9a0', [-.5, -.12, 1.62], [.42, -.12, 1.7], .2, .2, 6); if (laton) { m.tubo('#ffcf5a', [0, -.2, 1.5], [0, -.75, 1.56], .05, .2, 7); } return m.geometria(); }
export class Peones {
  constructor(max = 220) { const mat = materialBarcos(); this.max = max; this.m = [0, 1].map((s) => { const q = new THREE.InstancedMesh(figura(0, s), mat, max); q.count = 0; q.frustumCulled = false; q.castShadow = true; return q; }); this.t = 0; this.l = []; }
  /** rondas: [{ a: [x, y, h], z: [x, y, h], n, saco }]. Cada uno va cargado y vuelve de vacío. */
  poner(rondas) { this.l = []; rondas.forEach((r, j) => { for (let i = 0; i < r.n; i++) { const s = j * 13 + i * 3.7, l = Math.hypot(r.z[0] - r.a[0], r.z[1] - r.a[1]); this.l.push({ r, l, d: azar(s) * 2, v: .85 + azar(s + 1) * .5, o: (azar(s + 2) - .5) * 1.6 * (r.e ?? 1), c: ROPA[Math.floor(azar(s + 5) * ROPA.length)], k: azar(s + 7) }); } }); }
  mover(dt, corre, camara, ver, cuanta = 1) {
    if (corre) this.t += dt; const M = this._m ??= new THREE.Matrix4(), Q = this._q ??= new THREE.Quaternion(), V = this._v ??= new THREE.Vector3(), U = this._u ??= new THREE.Vector3(1, 1, 1), Y = this._y ??= new THREE.Vector3(0, 1, 0), n = [0, 0], R = Math.min(520, ver * .45), c = camara.position; if (this.quietos !== corre) { this.quietos = corre; }
    for (const p of this.l) { if (p.k > cuanta) continue; const { a, z, saco } = p.r; if (Math.hypot(c.x - a[0], c.y, c.z + a[1]) > R + p.l) continue; const f = (p.d + (this.t * p.v) / Math.max(4, p.l)) % 2, ida = f < 1, k = Math.min(1, Math.max(0, ((ida ? f : 2 - f) - .08) / .84)), nx = -(z[1] - a[1]) / (p.l || 1), ny = (z[0] - a[0]) / (p.l || 1), o = p.o + (ida ? .45 : -.45) * (p.r.e ?? 1), x = a[0] + (z[0] - a[0]) * k + nx * o, y = a[1] + (z[1] - a[1]) * k + ny * o, h = a[2] + (z[2] - a[2]) * k, anda = f > .08 && f < .92 || f > 1.08 && f < 1.92, r = Math.atan2(z[1] - a[1], z[0] - a[0]) + (ida ? 0 : Math.PI), i = saco && ida ? 1 : 0; if (n[i] >= this.max) continue; Q.setFromAxisAngle(Y, r + Math.PI / 2 + (anda ? Math.sin(this.t * 7 * p.v + p.d * 9) * .1 : 0)); M.compose(V.set(x, h + (anda ? Math.abs(Math.sin(this.t * 5.5 * p.v + p.d * 7)) * .06 : 0), -y), Q, U); this.m[i].setMatrixAt(n[i], M); this.m[i].setColorAt(n[i], p.c); n[i]++; }
    this.m.forEach((m, i) => { m.count = n[i]; m.visible = n[i] > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  }
}
