// Coches aparcados y gente por las aceras. Solo existen cerca de donde se mira, así no cuesta más en una ciudad grande.
import * as THREE from 'three';
import { Piezas } from './geometria.js';
import { TIPOS, ZONA } from '../simulacion/red.js';
import { utilitario } from './coches.js';

const azar = (n) => { const s = Math.sin(n * 78.233) * 43758.5453; return s - Math.floor(s); };
const CHAPA = ['#e9e4d6', '#d8d2c0', '#b63a2e', '#5b87a6', '#7f8f62', '#c99a3c', '#3f4a52', '#c9b48e', '#8c9aa0'], ROPA = ['#2f4a6b', '#7a3b2e', '#c9b48e', '#3d4247', '#8a9c50', '#b5533c', '#e9e4d6', '#5f5a78'];
const RADIO = 420, COCHES = 520, GENTE = 420; // de cada una de las cuatro figuras

/** Figuras: hombre, mujer con falda, niño y señora con bolsas. «#ffffff» es la ropa, que cambia de color. */
export function persona(k) {
  const s = new Piezas(), e = k === 2 ? 0.68 : k === 1 ? 0.95 : 1;
  const caja = (x, y, w, d, h0, h1, c, w1 = w, d1 = d) => { const q = (a, b) => [[x - a / 2, y - b / 2], [x + a / 2, y - b / 2], [x + a / 2, y + b / 2], [x - a / 2, y + b / 2]], A = q(w, d), B = q(w1, d1); s.tinte(c); for (let i = 0; i < 4; i++) { const n = (i + 1) % 4, N = [[0, -1, 0], [1, 0, 0], [0, 1, 0], [-1, 0, 0]][i]; s.cuadro([...A[i], h0 * e], [...A[n], h0 * e], [...B[n], h1 * e], [...B[i], h1 * e], N); } s.tapa([B], h1 * e); };
  const pierna = k === 1 || k === 3 ? '#c99a7a' : '#4a4640', piel = '#c99a7a', pelo = ['#2f2620', '#3a2a1e', '#5a3d24', '#a9a49a'][k];
  for (const l of [-1, 1]) { caja(0, l * 0.1, 0.17, 0.15, 0, 0.8, pierna); caja(0.05, l * 0.1, 0.27, 0.15, 0, 0.09, '#26221f'); }
  if (k === 1 || k === 3) caja(0, 0, 0.42, 0.5, 0.46, 0.98, '#ffffff', 0.27, 0.34); else caja(0, 0, 0.24, 0.36, 0.78, 0.95, pierna);
  caja(0, 0, 0.23, 0.34, 0.92, 1.46, '#ffffff', 0.25, 0.44);
  for (const l of [-1, 1]) { caja(0, l * 0.27, 0.13, 0.11, 0.86, 1.42, k % 2 ? piel : '#ffffff'); if (k === 3) caja(0, l * 0.33, 0.3, 0.16, 0.42, 0.8, l > 0 ? '#c9762f' : '#7a8f5a'); }
  caja(0, 0, 0.1, 0.12, 1.44, 1.54, piel); caja(0.01, 0, 0.2, 0.18, 1.52, 1.74, piel); caja(-0.03, 0, 0.23, 0.22, 1.66, 1.79, pelo); if (k === 1) caja(-0.1, 0, 0.08, 0.2, 1.42, 1.72, pelo);
  return s;
}

/** El color de cada figura solo pinta lo que era blanco: ropa, lona o chapa. La piel y las ruedas se quedan como son. */
export const TINTE = ['#include <color_vertex>', '#include <color_vertex>\nif (min(color.r, min(color.g, color.b)) < .98) vColor.rgb = color.rgb;'];

/** Las piernas y los brazos se balancean en la tarjeta gráfica: mover a mil personas cuesta lo mismo que a una. */
export function andante() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.uniforms = { paso: { value: 0 } };
  m.onBeforeCompile = (s) => { s.uniforms.paso = m.uniforms.paso; s.vertexShader = s.vertexShader.replace(...TINTE).replace('#include <common>', '#include <common>\nuniform float paso;').replace('#include <begin_vertex>', `#include <begin_vertex>
    float vaiven = sin(paso * 7. + float(gl_InstanceID) * 2.4) * sign(position.z), abajo = 1. - smoothstep(.0, .85, position.y), brazo = step(.21, abs(position.z)) * step(.5, position.y) * (1. - smoothstep(.85, 1.4, position.y));
    transformed.x += vaiven * (abajo * .26 - brazo * .2); transformed.y += abs(cos(paso * 7. + float(gl_InstanceID) * 2.4)) * .035;`); };
  return m;
}

export class Vida {
  constructor() {
    this.grupo = new THREE.Group(); this.sitio = null; this.paseantes = []; this.cuanta = 1;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const crea = (s, n) => { const m = new THREE.InstancedMesh(s.malla(mat).geometry, mat, n); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); return m; };
    this.coches = crea(utilitario(), COCHES); this.anda = andante(); this.gente = [0, 1, 2, 3].map((k) => { const m = new THREE.InstancedMesh(persona(k).malla(this.anda).geometry, this.anda, GENTE); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); return m; });
  }

  /** Reparte coches y paseantes por las calles con edificios que hay alrededor. */
  repartir(P, x, y) {
    const { red } = P, vecinos = new Map(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), uno = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
    for (const p of red.parcelas.values()) if (p.n && p.z !== ZONA.HUERTA && Math.abs(p.x - x) < RADIO + 60 && Math.abs(p.y - y) < RADIO + 60) vecinos.set(p.t, (vecinos.get(p.t) ?? 0) + 1);
    const hay = Math.min(1, P.pob / 400), motor = hay * Math.min(0.75, 0.08 + Math.max(0, (P.pibCap ?? 0) - 15000) / 60000 + Math.max(0, P.mes() - 0) / 700);
    let n = 0; this.paseantes = []; const cuantos = [0, 0, 0, 0], tope = GENTE * this.cuanta;
    for (const [id, casas] of vecinos) {
      const t = red.tramos.get(id); if (!t || !t.tipo || t.puente) continue;
      const a = red.nodos.get(t.a), b = red.nodos.get(t.b), ux = (b.x - a.x) / t.largo, uy = (b.y - a.y) / t.largo, m = TIPOS[t.tipo].medio, lleno = Math.min(1, (casas * 26) / (t.largo * 2)), ra = 20;
      if (t.tipo < 3 && t.tipo && !t.peatonal) for (const l of [-1, 1]) for (let d = ra; d < t.largo - ra; d += 5.6) {
        const s = id * 31 + d * 7 + l; if (azar(s) > motor * (0.4 + lleno) || n >= COCHES * this.cuanta) continue;
        const k = l * (m - 1.05); M.compose(v.set(a.x + ux * d - uy * k, 0.28, -(a.y + uy * d + ux * k)), q.setFromAxisAngle(Y, Math.atan2(uy, ux) + (l > 0 ? Math.PI : 0) + (azar(s + 1) - 0.5) * 0.06), uno);
        this.coches.setMatrixAt(n, M); this.coches.setColorAt(n, c.set(CHAPA[Math.floor(azar(s + 2) * CHAPA.length)])); n++;
      }
      // tanta gente como pasa a pie por esa calle: la acera de la escuela se llena y la del polígono no
      const pasan = (t.pie ?? 0) / 9 + casas * 0.7, g = Math.min(Math.round(hay * pasan * (t.largo / 90)), t.largo / (t.peatonal ? 0.8 : 1.6));
      for (let i = 0; i < g; i++) {
        const s = id * 17 + i, z = azar(s + 6), k = z < 0.42 ? 0 : z < 0.78 ? 1 : z < 0.9 ? 2 : 3; if (cuantos[k] >= tope) continue;
        const j = cuantos[k]++; this.gente[k].setColorAt(j, c.set(ROPA[Math.floor(azar(s) * ROPA.length)]));
        const lado = azar(s + 1) > 0.5 ? 1 : -1, ancho = t.peatonal ? lado * azar(s + 2) * (m - 1.4) : lado * (m + 0.55 + azar(s + 2) * 1.5), ini = t.peatonal ? 2 : 12;
        this.paseantes.push({ k, j, a, ux, uy, ini, l: t.largo - ini * 2, w: ancho, d: azar(s + 3) * (t.largo - ini * 2), v: (k === 3 ? 0.7 : 1) * (0.9 + azar(s + 4) * 0.6) * (azar(s + 5) > 0.5 ? 1 : -1), e: 0.94 + azar(s + 7) * 0.12 });
      }
    }
    this.coches.count = n; this.gente.forEach((m, k) => { m.count = cuantos[k]; });
    for (const m of [this.coches, ...this.gente]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }

  mover(P, x, y, dt, distancia) {
    this.grupo.visible = distancia < 900; if (!this.grupo.visible) return;
    const s = this.sitio, clave = `${P.red.cambio}|${P.semana >> 3}|${Math.min(8, P.pob >> 6)}|${this.cuanta}`;
    if (!s || s.P !== P || s.clave !== clave || Math.hypot(s.x - x, s.y - y) > 110) { this.sitio = { P, x, y, clave }; this.repartir(P, x, y); }
    const ver = distancia < 620; for (const m of this.gente) m.visible = ver; if (!ver) return;
    this.anda.uniforms.paso.value += dt;
    const M = this.M ??= new THREE.Matrix4(), q = this.q ??= new THREE.Quaternion(), Y = this.Y ??= new THREE.Vector3(0, 1, 0), v = this.v ??= new THREE.Vector3(), e = this.e ??= new THREE.Vector3(), lejos = 1 + Math.max(0, distancia - 200) / 900;
    for (const g of this.paseantes) {
      g.d += g.v * dt; if (g.d < 0 || g.d > g.l) { g.v = -g.v; g.d = Math.max(0, Math.min(g.l, g.d)); }
      const d = g.ini + g.d; M.compose(v.set(g.a.x + g.ux * d - g.uy * g.w, 0.16, -(g.a.y + g.uy * d + g.ux * g.w)), q.setFromAxisAngle(Y, Math.atan2(g.uy, g.ux) + (g.v < 0 ? Math.PI : 0)), e.setScalar(g.e * lejos)); this.gente[g.k].setMatrixAt(g.j, M);
    }
    for (const m of this.gente) m.instanceMatrix.needsUpdate = true;
  }
}
