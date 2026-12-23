// Lo que rueda por las obras nuevas: los tranvías y la barquilla del Puente Vizcaya. Se dibuja aparte de los barcos y los carros.
import * as THREE from 'three';
import { Piezas } from '../../vista/geometria.js';
import { ALTO_BARQUILLA, barquilla, coche } from './grandes.js';
import { Taller } from './taller.js';

const cuerpo = (f, mat) => { const C = {}, s = new Piezas(); f(new Taller(C, 0, 0, 0, 0)); for (const q of Object.values(C)) for (const k of ['pos', 'nor', 'uv', 'col']) for (const v of q[k]) s[k].push(v); const m = s.malla(mat); m.castShadow = m.receiveShadow = true; return m; };
/** La barquilla no sale si viene un barco: en la orilla el reloj se para hasta que pase. */
export function pasoBarquilla(t, dt, T) { const f = (t / 26) % 1, fin = f >= .84 || f < .16, n = t + dt, g = (n / 26) % 1; if (!T || !fin || !(g >= .16 && g < .84)) return n; const s0 = T.C.s.puente; return T.v.some((b) => { if (b.atado || b.B < 3) return false; const d = (s0 - b.s) * (Math.cos(b.g) > 0 ? 1 : -1), m = b.L / 2 + 9; return d > -m && d < m + b.vmax * T.ritmo * 21; }) ? t : n; }
export class Rodar {
  constructor(ciudad) { this.c = ciudad; this.grupo = new THREE.Group(); this.t = 0; const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), uno = cuerpo(coche, mat); this.coches = [0, 1, 2, 3].map((i) => (i ? new THREE.Mesh(uno.geometry, mat) : uno)); for (const m of this.coches) { m.castShadow = true; m.visible = false; m.rotation.order = 'YXZ'; this.grupo.add(m); } this.barca = cuerpo(barquilla, mat); this.barca.visible = false; this.grupo.add(this.barca); const { a, z } = ciudad.L.sitios.puentev; this.barca.rotation.y = Math.atan2(z[1] - a[1], z[0] - a[0]) - Math.PI / 2; }
  /** Van y vuelven, y en cada punta esperan a que suba el último, que siempre hay uno. */
  mover(P, dt, corre) {
    if (corre) this.t += dt; const L = this.c.L, R = L.rutas.tranvia, D = L.largos.tranvia, si = !!P.lineas.tranvia?.n, H = this.c.tramo, N = D.at(-1);
    this.coches.forEach((m, i) => { m.visible = si; if (!si) return; const v = 9, T = N / v + 8, f = (this.t + i * T * .5) % (2 * T), ida = f < T, s = Math.min(1, (ida ? f : f - T) * v / N), d = (ida ? s : 1 - s) * (N - 14) + 7; let j = m.j ?? 1; while (j < D.length - 1 && D[j] < d) j++; while (j > 1 && D[j - 1] > d) j--; m.j = j; const k = (d - D[j - 1]) / (D[j] - D[j - 1]), a = R[j - 1], b = R[j], h = H[j - 1] + (H[j] - H[j - 1]) * k, g = Math.atan2(b[1] - a[1], b[0] - a[0]); m.position.set(a[0] + (b[0] - a[0]) * k, h + .08, -(a[1] + (b[1] - a[1]) * k)); const q = g - Math.PI / 2 + (ida ? 0 : Math.PI); m.r = m.r === undefined ? q : m.r + Math.atan2(Math.sin(q - m.r), Math.cos(q - m.r)) * Math.min(1, dt * 5); m.rotation.y = m.r; m.rotation.x = Math.atan2(H[j] - H[j - 1], D[j] - D[j - 1]) * (ida ? 1 : -1); });
    const { a, z } = L.sitios.puentev, si2 = !!P.lineas.puentev?.n, l = Math.hypot(z[0] - a[0], z[1] - a[1]); this.barca.visible = si2; if (si2) { this.tb = pasoBarquilla(this.tb ?? 0, corre ? dt : 0, this.barcos); const f = (this.tb / 26) % 2, u = f < 1 ? f : 2 - f, s = THREE.MathUtils.smoothstep(u, .16, .84), v = 8.6 + (l - 17.2) * s; this.barca.position.set(a[0] + ((z[0] - a[0]) * v) / l, ALTO_BARQUILLA - .4, -(a[1] + ((z[1] - a[1]) * v) / l)); }
  }
}
