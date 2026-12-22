// Coches aparcados y gente por las aceras. Solo existen cerca de donde se mira, así no cuesta más en una ciudad grande.
import * as THREE from 'three';
import { Piezas } from './geometria.js';
import { TIPOS, ZONA } from '../simulacion/red.js';
import { utilitario } from './coches.js';

const azar = (n) => { const s = Math.sin(n * 78.233) * 43758.5453; return s - Math.floor(s); };
const CHAPA = ['#e9e4d6', '#d8d2c0', '#b63a2e', '#5b87a6', '#7f8f62', '#c99a3c', '#3f4a52', '#c9b48e', '#8c9aa0'], ROPA = ['#2f4a6b', '#7a3b2e', '#c9b48e', '#3d4247', '#8a9c50', '#b5533c', '#e9e4d6', '#5f5a78'];
const RADIO = 420, COCHES = 520, GENTE = 260;

function persona() {
  const s = new Piezas(), caja = (x, y, w, d, h0, h1, c) => { const q = [[x - w / 2, y - d / 2], [x + w / 2, y - d / 2], [x + w / 2, y + d / 2], [x - w / 2, y + d / 2]]; s.tinte(c).paredes([q], h0, h1); s.tapa([q], h1); };
  caja(0, 0.12, 0.2, 0.18, 0, 0.85, '#4a4640'); caja(0, -0.12, 0.2, 0.18, 0, 0.85, '#4a4640'); caja(0, 0, 0.28, 0.5, 0.85, 1.45, '#ffffff'); caja(0, 0, 0.24, 0.22, 1.48, 1.75, '#c99a7a');
  return s;
}

export class Vida {
  constructor() {
    this.grupo = new THREE.Group(); this.sitio = null; this.paseantes = []; this.cuanta = 1;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const crea = (s, n) => { const m = new THREE.InstancedMesh(s.malla(mat).geometry, mat, n); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); return m; };
    this.coches = crea(utilitario(), COCHES); this.gente = crea(persona(), GENTE);
  }

  /** Reparte coches y paseantes por las calles con edificios que hay alrededor. */
  repartir(P, x, y) {
    const { red } = P, vecinos = new Map(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), uno = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
    for (const p of red.parcelas.values()) if (p.n && p.z !== ZONA.HUERTA && Math.abs(p.x - x) < RADIO + 60 && Math.abs(p.y - y) < RADIO + 60) vecinos.set(p.t, (vecinos.get(p.t) ?? 0) + 1);
    const hay = Math.min(1, P.pob / 400), motor = hay * Math.min(0.75, 0.08 + Math.max(0, (P.pibCap ?? 0) - 15000) / 60000 + Math.max(0, P.mes() - 0) / 700);
    let n = 0; this.paseantes = [];
    for (const [id, casas] of vecinos) {
      const t = red.tramos.get(id); if (!t || !t.tipo || t.puente) continue;
      const a = red.nodos.get(t.a), b = red.nodos.get(t.b), ux = (b.x - a.x) / t.largo, uy = (b.y - a.y) / t.largo, m = TIPOS[t.tipo].medio, lleno = Math.min(1, (casas * 26) / (t.largo * 2)), ra = 20;
      if (t.tipo < 3 && t.tipo) for (const l of [-1, 1]) for (let d = ra; d < t.largo - ra; d += 5.6) {
        const s = id * 31 + d * 7 + l; if (azar(s) > motor * (0.4 + lleno) || n >= COCHES * this.cuanta) continue;
        const k = l * (m - 1.05); M.compose(v.set(a.x + ux * d - uy * k, 0.28, -(a.y + uy * d + ux * k)), q.setFromAxisAngle(Y, Math.atan2(uy, ux) + (l > 0 ? Math.PI : 0) + (azar(s + 1) - 0.5) * 0.06), uno);
        this.coches.setMatrixAt(n, M); this.coches.setColorAt(n, c.set(CHAPA[Math.floor(azar(s + 2) * CHAPA.length)])); n++;
      }
      for (let i = 0, g = Math.round(hay * casas * 0.9 * (t.tipo === 2 ? 1.6 : 1)); i < g && this.paseantes.length < GENTE * this.cuanta; i++) {
        const s = id * 17 + i; this.gente.setColorAt(this.paseantes.length, c.set(ROPA[Math.floor(azar(s) * ROPA.length)]));
        this.paseantes.push({ a, ux, uy, l: t.largo - 24, k: (azar(s + 1) > 0.5 ? 1 : -1) * (m + 0.9 + azar(s + 2) * 1.1), d: azar(s + 3) * (t.largo - 24), v: (0.9 + azar(s + 4) * 0.7) * (azar(s + 5) > 0.5 ? 1 : -1) });
      }
    }
    this.coches.count = n; this.gente.count = this.paseantes.length;
    for (const m of [this.coches, this.gente]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }

  mover(P, x, y, dt, distancia) {
    this.grupo.visible = distancia < 900; if (!this.grupo.visible) return;
    const s = this.sitio, clave = `${P.red.cambio}|${P.semana >> 3}|${Math.min(8, P.pob >> 6)}|${this.cuanta}`;
    if (!s || s.P !== P || s.clave !== clave || Math.hypot(s.x - x, s.y - y) > 110) { this.sitio = { P, x, y, clave }; this.repartir(P, x, y); }
    this.gente.visible = distancia < 520; if (!this.gente.visible) return;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), uno = new THREE.Vector3(1, 1, 1);
    this.paseantes.forEach((g, i) => {
      g.d += g.v * dt; if (g.d < 0 || g.d > g.l) { g.v = -g.v; g.d = Math.max(0, Math.min(g.l, g.d)); }
      const d = 12 + g.d; M.compose(v.set(g.a.x + g.ux * d - g.uy * g.k, 0.14 + Math.abs(Math.sin(g.d * 3)) * 0.05, -(g.a.y + g.uy * d + g.ux * g.k)), q.setFromAxisAngle(Y, Math.atan2(g.uy, g.ux) + (g.v < 0 ? Math.PI : 0)), uno); this.gente.setMatrixAt(i, M);
    });
    this.gente.instanceMatrix.needsUpdate = true;
  }
}
