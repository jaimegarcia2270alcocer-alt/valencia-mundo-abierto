// Pasos a nivel: el firme entre los raíles, las barreras, las luces y quién tiene que esperar.
import * as THREE from 'three';
import { Piezas } from './geometria.js';
import { orto } from './trazos.js';
import { ANCHO_VIA, pasosNivel } from '../simulacion/vias.js';
import { TIPOS } from '../simulacion/red.js';

const N = 160;
/** Metros por la calle, desde el centro del cruce, hasta que deja de pisar la vía quien va por ese lado; m: ancho que ocupa. */
const margen = (p, m) => (ANCHO_VIA / 2 + 1.6) / Math.max(0.24, p.seno) + m * Math.max(0, Math.min(4, p.cot));
export class Pasos {
  constructor() {
    this.grupo = new THREE.Group(); this.l = []; this.cierra = new Map(); this.corta = new Map();
    const b = new Piezas(), o = orto(b, 0, 0, 0); for (let i = 0; i < 6; i++) o.caja(i / 6, -0.11, (i + 1) / 6, 0.11, -0.1, 0.1, i % 2 ? '#f6f3ea' : '#c8281e'); // un metro de brazo: se estira a lo ancho de la calle
    this.brazos = new THREE.InstancedMesh(b.malla(new THREE.MeshLambertMaterial({ vertexColors: true })).geometry, new THREE.MeshLambertMaterial({ vertexColors: true }), N); this.brazos.castShadow = true;
    const f = new Piezas(); orto(f, 0, 0, 0).caja(-0.24, -0.24, 0.24, 0.24, -0.24, 0.24, '#ffffff');
    this.focos = new THREE.InstancedMesh(f.malla(new THREE.MeshBasicMaterial()).geometry, new THREE.MeshBasicMaterial(), N * 2);
    for (const m of [this.brazos, this.focos]) { m.count = 0; m.frustumCulled = false; this.grupo.add(m); } this.focos.setColorAt(0, new THREE.Color('#300'));
  }

  /** Lo que no se mueve, dentro de las piezas de la vía. */
  dibujar(P, s) {
    this.l = pasosNivel(P).map((p) => ({ ...p, baja: 0, cerrado: false })); this.brazo = []; const { red } = P;
    for (const p of this.l) {
      const t = red.tramos.get(p.t), T = TIPOS[t.tipo], m = T.medio, M = margen(p, m), o = orto(s, p.x, p.y, p.r); p.M = M; p.largo = t.largo; p.nudos = [p.s < M + 7 && t.a, t.largo - p.s < M + 7 && t.b].filter(Boolean);
      if (t.tipo) for (const q of [-1, 1]) { // la acera sigue de lado a lado de la vía
        const e = ANCHO_VIA / 2 / Math.max(0.24, p.seno) + 0.6, u = (v, k) => Math.max(-p.s, Math.min(t.largo - p.s, v * p.cot + k * e)), [a, b] = [q * m, q * (m + 2.4)];
        const l = [o.en(u(a, -1), a), o.en(u(a, 1), a), o.en(u(b, 1), b), o.en(u(b, -1), b)]; s.tinte('#b7ad99').tapa([q > 0 ? l : l.reverse()], 0.235);
      }
      if (!t.tipo) { for (const q of [-1, 1]) aspa(o, q * (M + 1.5), -q * (m + 1), q); continue; }
      for (const q of [-1, 1]) { // q: por qué lado llegan los coches; su derecha es -q
        const u = q * (M + 0.9), v = q * (m + 0.9); if (q < 0 ? p.s < M + 3 : t.largo - p.s < M + 3) continue; // demasiado cerca del cruce: no cabe la barrera
        s.tinte('#f0ede2').tapa([[o.en(u + q * 1.2, 0), o.en(u + q * 1.9, 0), o.en(u + q * 1.9, q * (m - 0.6)), o.en(u + q * 1.2, q * (m - 0.6))]], 0.32);
        o.caja(u - 0.5, v - 0.5, u + 0.5, v + 0.5, 0, 1.25, '#d9d6cc', '#8d8d88'); aspa(o, u + q * 1.1, v + q * 0.5, q);
        const [x, y] = o.en(u, v), [fx, fy] = o.en(u + q * 1.42, v + q * 0.5); this.brazo.push({ p, x, y, r: p.r + (q > 0 ? -Math.PI / 2 : Math.PI / 2), a: m + 0.5, fx, fy, gx: -Math.sin(p.r) * 0.55, gy: Math.cos(p.r) * 0.55 });
      }
    }
    this.brazos.count = Math.min(N, this.brazo.length); this.focos.count = this.brazos.count * 2; this.cambia = true;
  }

  /** Baja las barreras cuando viene un tren. Devuelve por calle dónde hay que parar. */
  mover(trenes, dt, reloj) {
    const C = this.cierra; C.clear(); this.corta.clear(); let movido = this.cambia; this.cambia = false;
    for (const p of this.l) {
      p.lleno = p.pisa; p.pisa = false; p.cerrado = trenes.some((t) => { if (t.k !== p.k) return false; const q = (p.d - t.d) * t.sentido; return q > -(t.cola + 14) && q < 80 + p.M * 5 && !(t.espera > 1.5 && q > 6); });
      const antes = p.baja; p.baja = Math.max(0, Math.min(1, p.baja + (p.cerrado ? dt / 1.8 : -dt / 2.4))); if (antes !== p.baja) movido = true;
      if (p.cerrado || p.baja > 0.55) { if (!C.has(p.t)) C.set(p.t, []); C.get(p.t).push(p); for (const n of p.nudos) this.corta.set(n, p.t); } // sin sitio para la barrera, se espera antes del cruce
    }
    if (!this.brazos.count || (!movido && !this.l.some((p) => p.cerrado))) return;
    const M = this.M ??= new THREE.Matrix4(), q = this.q ??= new THREE.Quaternion(), q2 = this.q2 ??= new THREE.Quaternion(), v = this.v ??= new THREE.Vector3(), e = this.e ??= new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), c = this.c ??= new THREE.Color(), luz = reloj % 1 < 0.5;
    for (let i = 0; i < this.brazos.count; i++) {
      const b = this.brazo[i], sube = (1 - b.p.baja) * 1.42; q.setFromAxisAngle(Y, b.r).multiply(q2.setFromAxisAngle(Z, sube)); this.brazos.setMatrixAt(i, M.compose(v.set(b.x, 1.25, -b.y), q, e.set(b.a, 1, 1)));
      q.identity(); e.set(1, 1, 1); for (const k of [0, 1]) { const g = k ? 1 : -1; this.focos.setMatrixAt(i * 2 + k, M.compose(v.set(b.fx + b.gx * g, 2.45, -(b.fy + b.gy * g)), q, e)); this.focos.setColorAt(i * 2 + k, c.set(b.p.cerrado && luz === !!k ? '#ff2a1c' : '#3a0d0a')); }
    }
    this.brazos.instanceMatrix.needsUpdate = this.focos.instanceMatrix.needsUpdate = this.focos.instanceColor.needsUpdate = true;
  }
}
/** Señal: poste, luces y cruz de San Andrés. */
function aspa(o, u, v, q) {
  o.caja(u - 0.09, v - 0.09, u + 0.09, v + 0.09, 0, 3.6, '#6d7073'); o.caja(u - 0.1, v - 0.95, u + 0.1, v + 0.95, 2.1, 2.8, '#1d1f22');
  for (const k of [-1, 1]) for (let i = -3; i <= 3; i++) o.caja(u - 0.08 + q * 0.06, v + i * 0.27 - 0.17, u + 0.08 + q * 0.06, v + i * 0.27 + 0.17, 3.55 + k * i * 0.15 - 0.1, 3.55 + k * i * 0.15 + 0.1, Math.abs(i) % 2 ? '#c8281e' : '#f6f3ea');
}

/** Dónde tiene que parar quien va por la calle t en el sentido s; infinito si nada se lo impide. libre: hasta dónde llega el hueco de delante. */
/** Apunta quién está cruzando ahora mismo, para que el tren lo vea y frene. */
export function pisar(pasos, t, s, d) { for (const p of pasos.l) if (p.t === t.id && Math.abs((s > 0 ? d : t.largo - d) - p.s) < p.M + 3) p.pisa = true; }
/** El tren llega a un paso ocupado y tiene que esperar. */
export const frena = (pasos, t) => pasos.l.some((p) => { if (p.k !== t.k || !p.lleno) return false; const q = (p.d - t.d) * t.sentido; return q > 8 && q < p.M + 22; });
export const cortado = (pasos, t, nudo) => { const c = pasos.corta.get(nudo); return c !== undefined && c !== t.id; };
export function alto(pasos, t, s, d, libre = Infinity) {
  let para = Infinity;
  for (const p of pasos.l) { if (p.t !== t.id) continue; const c = s > 0 ? p.s : t.largo - p.s, entra = c - p.M - 3.4; if (entra < 1 || d > entra + 1) continue; if (p.cerrado || p.baja > 0.55 || libre < c + p.M + 4) para = Math.min(para, entra); } // tampoco se entra si no hay sitio para salir
  return para;
}
