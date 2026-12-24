// Hierba de verdad cerca de la cámara: mechones que se mueven con el viento. Solo en Ultra y Realista.
import * as THREE from 'three';
import { TIPOS } from '../../simulacion/red.js';
import { nieve, otono } from './texturas.js';
import { reloj } from '../../vista/detalle.js';

const azar = (n) => { const s = Math.sin(n * 71.3 + 3.7) * 43758.5453; return s - Math.floor(s); }, LADO = 9;
export class Hierba {
  constructor() {
    this.max = 26000; this.celdas = new Map(); this.densa = 0; this.lejos = 0; this.donde = ''; this.pend = [];
    const pos = [], alt = [], nor = [], v = (x, y, z) => { pos.push(x, y, z); alt.push(y); nor.push(0, 1, 0); }; // ocho briznas por mechón
    for (let i = 0; i < 8; i++) { const a = azar(i) * 6.28, r = azar(i * 3) * 0.42, h = 0.55 + azar(i * 5) * 0.5, x = Math.cos(a) * r, z = Math.sin(a) * r, d = azar(i * 7) * 6.28, w = 0.05, c = Math.cos(d) * w, s = Math.sin(d) * w, ix = Math.cos(a) * 0.22, iz = Math.sin(a) * 0.22; v(x - c, 0, z - s); v(x + c, 0, z + s); v(x + ix, h, z + iz); }
    const g = new THREE.BufferGeometry(); for (const [k, l, n] of [['position', pos, 3], ['normal', nor, 3], ['alto', alt, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l, n));
    const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { reloj, nieve, otono }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float alto; uniform float reloj; varying float vAlto, vTono;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 raiz = instanceMatrix[3].xyz; vAlto = alto; vTono = fract(sin(dot(raiz.xz, vec2(12.98, 78.2))) * 43758.5); float viento = sin(reloj * 1.7 + raiz.x * .09 + raiz.z * .06) * .5 + sin(reloj * 3.1 + raiz.x * .4) * .2; transformed.x += viento * alto * alto * .28;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float nieve, otono; varying float vAlto, vTono;').replace('#include <color_fragment>', 'vec3 verde = mix(vec3(.13, .17, .05), vec3(.30, .27, .12), clamp(vTono * .8 + otono * .4, 0., 1.)); diffuseColor.rgb = verde * (.8 + vAlto * .8); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .66, .70), clamp(nieve * 1.2, 0., .8) * vAlto);');
    };
    this.malla = new THREE.InstancedMesh(g, mat, this.max); this.malla.count = 0; this.malla.frustumCulled = false; this.malla.receiveShadow = true; this.grupo = new THREE.Group(); this.grupo.add(this.malla); this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Vector3(); this.p = new THREE.Vector3(); this.y = new THREE.Vector3(0, 1, 0);
  }
  /** n: mechones por casilla de nueve metros; lejos: hasta dónde. */
  poner(n, lejos) { this.densa = n; this.lejos = lejos; this.vaciar(); }
  vaciar() { this.celdas.clear(); this.donde = ''; }
  libre(P, casas, x, y) {
    const R = P.red, c = R.celda(x, y); if (c < 0 || R.base[c] === 5) return false; const L = R.lugar(x, y); for (const t of R.porTramo.get(L) ?? []) if (R.proyectar(t, x, y).d < TIPOS[t.tipo].medio + 3.4) return false;
    for (const p of casas) { const dx = x - p.x, dy = y - p.y; if (dx * dx + dy * dy > 400) continue; const k = Math.cos(p.r), s = Math.sin(p.r); if (Math.abs(dx * k + dy * s) < 13.4 && Math.abs(-dx * s + dy * k) < 13.4) return false; } return true;
  }
  mover(P, ojo, foco, dist, ed, tapado) {
    const ver = this.densa && dist < 420 && nieve.value < 0.35; this.malla.visible = !!ver; if (!ver) return;
    const cx = Math.floor(foco.x / LADO), cy = Math.floor(foco.y / LADO), k = `${cx},${cy}`, R = Math.ceil(this.lejos / LADO), t0 = performance.now();
    if (k !== this.donde) { this.donde = k; this.pend = []; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) if (i * i + j * j <= R * R && !this.celdas.has(`${cx + i},${cy + j}`)) this.pend.push([cx + i, cy + j, i * i + j * j]); this.pend.sort((a, b) => b[2] - a[2]); this.rehacer = true; if (this.celdas.size > 6000) { this.celdas.clear(); this.donde = ''; } }
    while (this.pend.length && performance.now() - t0 < 2.5) { const [i, j] = this.pend.pop(), l = [], X = (i + 0.5) * LADO, Y = (j + 0.5) * LADO, casas = ed.ocupan(X, Y); for (let n = 0; n < this.densa; n++) { const s = i * 131.7 + j * 57.3 + n * 9.1, x = (i + azar(s)) * LADO, y = (j + azar(s * 1.7 + 4)) * LADO; if (this.libre(P, casas, x, y) && !tapado(x, y)) l.push(x, y, 0.75 + azar(s * 2.3) * 0.8, azar(s * 3.1) * 6.28); } this.celdas.set(`${i},${j}`, l); this.rehacer = true; }
    if (!this.rehacer || (this.pend.length && this.turno++ % 6)) return; this.rehacer = false; this.turno = 1; let n = 0;
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const l = this.celdas.get(`${cx + i},${cy + j}`); if (!l) continue; const f = i * i + j * j > R * R * 0.45 ? 8 : 4; for (let q = 0; q < l.length && n < this.max; q += f) { this.e.setScalar(l[q + 2] * (f === 8 ? 1.25 : 1)); this.q.setFromAxisAngle(this.y, l[q + 3]); this.malla.setMatrixAt(n++, this.m.compose(this.p.set(l[q], 0.1, -l[q + 1]), this.q, this.e)); } }
    this.malla.count = n; this.malla.instanceMatrix.needsUpdate = true; void ojo;
  }
}
