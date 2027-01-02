// Coches aparcados y gente por las aceras. Solo existen cerca de donde se mira, así no cuesta más en una ciudad grande.
import { pasosNivel } from '../simulacion/vias.js';
import * as THREE from 'three';
import { Piezas } from './geometria.js';
import { TIPOS, ZONA } from '../simulacion/red.js';
import { chapa, COCHES as MODELOS, modelo, vehiculo } from './vehiculos.js';
import { andante, perro, persona, TIPOS_GENTE } from './figuras.js';

const azar = (n) => { const s = Math.sin(n * 78.233) * 43758.5453; return s - Math.floor(s); };
const CHAPA = ['#e9e4d6', '#d8d2c0', '#b63a2e', '#5b87a6', '#7f8f62', '#c99a3c', '#3f4a52', '#c9b48e', '#8c9aa0'], ROPA = ['#2f4a6b', '#7a3b2e', '#c9b48e', '#3d4247', '#8a9c50', '#b5533c', '#e9e4d6', '#5f5a78'];
const RADIO = 420, COCHES = 520, GENTE = 420, PERROS = 90; // GENTE: de cada figura, con «Bastantes»

/** El color de cada figura solo pinta lo que era blanco: ropa, lona o chapa. La piel y las ruedas se quedan como son. */
export const TINTE = ['#include <color_vertex>', '#include <color_vertex>\nif (min(color.r, min(color.g, color.b)) < .98) vColor.rgb = color.rgb;'];

import { marea } from './horas.js';

export class Vida {
  constructor() {
    this.grupo = new THREE.Group(); this.sitio = null; this.paseantes = []; this.cuanta = 1;
    const mat = chapa();
    const crea = (s, n) => { const m = new THREE.InstancedMesh(s.malla(mat).geometry, mat, n); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); return m; };
    this.coches = Object.fromEntries(MODELOS.map((k) => [k, crea(vehiculo(k), COCHES)])); this.anda = andante({ serie: true }); this.fino = 70;
    const figura = (g, n) => { g.setAttribute('serie', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); const m = new THREE.InstancedMesh(g, this.anda, n); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); return m; };
    this.lejos = Array.from({ length: TIPOS_GENTE }, (_, k) => figura(persona(k, false).geometria(), Math.ceil(GENTE * 2.4))); this.cerca = Array.from({ length: TIPOS_GENTE }, (_, k) => figura(persona(k).geometria(), GENTE)); this.perros = figura(perro().geometria(), PERROS);
    this.gente = [...this.lejos, ...this.cerca, this.perros];
  }

  /** Reparte coches y paseantes por las calles con edificios que hay alrededor. */
  repartir(P, x, y) {
    const { red } = P, vecinos = new Map(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), uno = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
    for (const p of red.parcelas.values()) if (p.n && p.z !== ZONA.HUERTA && Math.abs(p.x - x) < RADIO + 60 && Math.abs(p.y - y) < RADIO + 60) vecinos.set(p.t, (vecinos.get(p.t) ?? 0) + 1);
    const hay = Math.min(1, P.pob / 400), motor = hay * Math.min(0.75, 0.07 + Math.max(0, P.anyo() - 1964) * 0.04, 0.08 + Math.max(0, (P.pibCap ?? 0) - 15000) / 60000 + Math.max(0, P.mes() - 0) / 700);
    const pasos = pasosNivel(P), van = Object.fromEntries(MODELOS.map((k) => [k, 0])), anyo = P.anyo(); let n = 0; this.paseantes = []; const cuantos = Array(TIPOS_GENTE).fill(0), tope = GENTE * this.cuanta, pocos = Math.min(1, this.cuanta), T = Math.max(0, Math.min(1, (P.anyo() - 1966) / 45)), peso = [0.33, 0.33 - T * 0.2, 0.12, 0.09 - T * 0.03, 0.12 - T * 0.1, T * 0.18, 0.01 + T * 0.2], suma = peso.reduce((a, b) => a + b, 0); let canes = 0;
    for (const [id, casas] of vecinos) {
      const t = red.tramos.get(id); if (!t || !t.tipo || t.puente) continue;
      const a = red.nodos.get(t.a), b = red.nodos.get(t.b), ux = (b.x - a.x) / t.largo, uy = (b.y - a.y) / t.largo, m = TIPOS[t.tipo].medio, da = red.despeje(t, t.a), db = red.despeje(t, t.b), lleno = Math.min(1, (casas * 26) / (t.largo * 2)), ra = Math.max(20, da + 5, db + 5);
      if (t.tipo < 3 && t.tipo && !t.peatonal) for (const l of [-1, 1]) for (let d = ra; d < t.largo - ra; d += 5.6) {
        const s = id * 31 + d * 7 + l; if (azar(s) > motor * (0.4 + lleno) || n >= COCHES * pocos || (t.pasos && pasos.some((p) => p.t === id && Math.abs(p.s - d) < 16))) continue;
        const k = l * (m - 1.05); M.compose(v.set(a.x + ux * d - uy * k, 0.28, -(a.y + uy * d + ux * k)), q.setFromAxisAngle(Y, Math.atan2(uy, ux) + (l > 0 ? Math.PI : 0) + (azar(s + 1) - 0.5) * 0.06), uno);
        const k2 = modelo(azar(s + 3), anyo), m2 = this.coches[k2]; m2.setMatrixAt(van[k2], M); m2.setColorAt(van[k2]++, c.set(CHAPA[Math.floor(azar(s + 2) * CHAPA.length)])); n++;
      }
      // tanta gente como pasa a pie por esa calle: la acera de la escuela se llena y la del polígono no
      const pasan = (t.pie ?? 0) / 9 + casas * 0.7, g = Math.min(Math.round(hay * pasan * (t.largo / 90) * Math.max(1, this.cuanta)), t.largo / (t.peatonal ? 0.8 : 1.6));
      for (let i = 0; i < g; i++) {
        const s = id * 17 + i; let z = azar(s + 6) * suma, k = 0; while (k < TIPOS_GENTE - 1 && z > peso[k]) z -= peso[k++]; if (cuantos[k] >= tope) continue;
        cuantos[k]++; c.set(ROPA[Math.floor(azar(s) * ROPA.length)]); const can = k !== 2 && k !== 3 && canes < PERROS * pocos && azar(s + 9) < 0.05; if (can) canes++;
        const lado = azar(s + 1) > 0.5 ? 1 : -1, ancho = t.peatonal ? lado * azar(s + 2) * (m - 1.4) : lado * (m + 0.55 + azar(s + 2) * 1.5), ini = t.peatonal ? 2 : Math.max(12, da + 2, db + 2); if (t.largo - ini * 2 < 4) continue;
        this.paseantes.push({ t: id, k, can, id: s % 997, rgb: [c.r, c.g, c.b], a, ux, uy, ini, l: t.largo - ini * 2, w: ancho, d: azar(s + 3) * (t.largo - ini * 2), v: (k === 3 ? 0.7 : 1) * (0.9 + azar(s + 4) * 0.6) * (azar(s + 5) > 0.5 ? 1 : -1), e: 0.94 + azar(s + 7) * 0.12 });
      }
    }
    for (const [k, m] of Object.entries(this.coches)) { m.count = van[k]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
  }

  mover(P, x, y, dt, distancia, camara, hora = null, cierra = null) {
    this.grupo.visible = distancia < 900; if (!this.grupo.visible) return;
    const s = this.sitio, clave = `${P.red.cambio}|${P.semana >> 3}|${Math.min(8, P.pob >> 6)}|${this.cuanta}`;
    if (!s || s.P !== P || s.clave !== clave || Math.hypot(s.x - x, s.y - y) > 110) { this.sitio = { P, x, y, clave }; this.repartir(P, x, y); }
    const ver = distancia < 620; for (const m of this.gente) m.visible = ver; if (!ver) return;
    this.anda.uniforms.paso.value += dt;
    const M = this.M ??= new THREE.Matrix4(), q = this.q ??= new THREE.Quaternion(), Y = this.Y ??= new THREE.Vector3(0, 1, 0), v = this.v ??= new THREE.Vector3(), e = this.e ??= new THREE.Vector3(), lejos = 1 + Math.max(0, distancia - 200) / 900;
    const ojo = camara?.position, vista = this.vista ??= new THREE.Frustum(), bola = this.bola ??= new THREE.Sphere(undefined, 3); if (camara) vista.setFromProjectionMatrix((this.pv ??= new THREE.Matrix4()).multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse));
    const n = this.n ??= new Map(), F = this.fino * this.fino, pon = (m, g) => { const j = n.get(m) ?? 0; if (j >= m.instanceMatrix.count) return; n.set(m, j + 1); M.toArray(m.instanceMatrix.array, j * 16); m.instanceColor.array.set(g.rgb, j * 3); m.geometry.attributes.serie.array[j] = g.id; }; n.clear();
    const calle = marea(hora).calle;
    for (const g of this.paseantes) {
      if (g.id / 997 > calle) continue; // de madrugada casi todos están en casa
      const espera = cierra?.get(g.t)?.some((p) => { const z = p.s + g.w * p.cot - g.ini - g.d, M = 7 / Math.max(0.24, p.seno); return p.cerrado && Math.abs(z) > M && Math.abs(z) < M + 2.5 && z * g.v > 0; }); // con la barrera bajada no se cruza
      const pilla = espera ? null : cierra?.get(g.t)?.find((p) => p.cerrado && Math.abs(p.s + g.w * p.cot - g.ini - g.d) < 7 / Math.max(0.24, p.seno)), corre = !!pilla; // si ya estaba cruzando, a correr
      if (pilla) { const c = pilla.s + g.w * pilla.cot - g.ini, M = 7 / Math.max(0.24, pilla.seno); let h = c > g.d ? -1 : 1; if (c + h * M < 0 || c + h * M > g.l) h = -h; g.v = Math.abs(g.v) * h; } // por el lado más corto que tenga salida
      if (corre) for (const p of cierra.get(g.t)) p.pisa = true;
      if (!espera) g.d += g.v * (corre ? 3.5 : 1) * dt; if (g.d < 0 || g.d > g.l) { g.v = -g.v; g.d = Math.max(0, Math.min(g.l, g.d)); }
      const d = g.ini + g.d, giro = Math.atan2(g.uy, g.ux) + (g.v < 0 ? Math.PI : 0), X = g.a.x + g.ux * d - g.uy * g.w, Z = -(g.a.y + g.uy * d + g.ux * g.w); if (ojo && !vista.intersectsSphere((bola.center.set(X, 1, Z), bola))) continue; M.compose(v.set(X, 0.16, Z), q.setFromAxisAngle(Y, giro), e.setScalar(g.e * lejos));
      // de cerca, la figura con manos, zapatos y nariz; de lejos, la sencilla
      const D = ojo ? (ojo.x - X) ** 2 + ojo.y ** 2 + (ojo.z - Z) ** 2 : 1e9; pon(D < F ? this.cerca[g.k] : this.lejos[g.k], g);
      if (g.can && D < 40000) { M.compose(v.set(X + Math.cos(giro) * 0.95 * lejos + Math.sin(giro) * -0.28, 0.16, Z - Math.sin(giro) * 0.95 * lejos - Math.cos(giro) * 0.28), q, e); pon(this.perros, g); }
    }
    for (const m of this.gente) { m.count = n.get(m) ?? 0; if (!m.count) continue; for (const a of [m.instanceMatrix, m.instanceColor, m.geometry.attributes.serie]) { a.clearUpdateRanges(); a.addUpdateRange(0, m.count * a.itemSize); a.needsUpdate = true; } }
  }
}
