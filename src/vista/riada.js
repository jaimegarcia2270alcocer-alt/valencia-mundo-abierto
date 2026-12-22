// Lo que se ve del agua y de la tierra movida: diques, zanjas, compuertas, el mapa de por dónde entraría la riada y la riada misma.
import * as THREE from 'three';
import { conDetalle } from './detalle.js';
import { Piezas } from './geometria.js';
import { L } from '../simulacion/agua.js';
import { TIPOS } from '../simulacion/red.js';

const S = 4, LODO = [0.17, 0.105, 0.05], ESPUMA = [0.44, 0.34, 0.21];

export class Riada {
  constructor(terreno, boca) {
    this.t = terreno; this.boca = boca; this.grupo = new THREE.Group(); this.tierra = null; this.hueco = null; this.clave = ''; this.reloj = 0;
    this.matTierra = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'campo');
    const n = terreno.ondas.clone(); n.repeat.set(1, 1); n.needsUpdate = true; this.ola = n;
    this.matAgua = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, normalMap: n, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.3, metalness: 0.02, side: THREE.DoubleSide });
    this.agua = new THREE.Mesh(new THREE.BufferGeometry(), this.matAgua); this.agua.frustumCulled = false; this.agua.renderOrder = 1; this.agua.visible = false;
    const N = 1500, p = new Float32Array(N * 6); for (let i = 0; i < N; i++) { const x = (Math.random() - 0.5) * 2, y = Math.random(), z = (Math.random() - 0.5) * 2; p.set([x, y, z, x + 0.006, y + 0.05, z], i * 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.lluvia = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#c3ccd2', transparent: true, opacity: 0.34, depthWrite: false })); this.lluvia.frustumCulled = false; this.lluvia.visible = false; this.lluvia.renderOrder = 7;
    this.grupo.add(this.agua, this.lluvia);
  }

  quitar(k) { const m = this[k]; if (m) { this.grupo.remove(m); m.geometry.dispose(); if (m.userData.suyo) { m.material.map?.dispose(); m.material.dispose(); } this[k] = null; } }

  /** Rehace diques y zanjas si ha cambiado la tierra. */
  estado(P, R) {
    const clave = `${P.red.cambio}|${Object.keys(P.tierra).length}|${Object.values(P.tierra).reduce((a, b, i) => a + b * (i + 1), 0)}`; if (clave === this.clave) return; this.clave = clave;
    this.quitar('tierra'); this.quitar('hueco'); const s = new Piezas(), h = new Piezas(), T = P.tierra, a = L / 4, pl = L / S;
    for (const [q, alto] of Object.entries(T)) {
      const k = +q; if (R.tipo[k]) continue; const [cx, cy] = R.centro(k), x0 = cx - L / 2, y0 = cy - L / 2;
      let calle = 0; for (let j = 0; j < a; j++) for (let i = 0; i < a; i++) if (P.red.suelo[(Math.floor(k / R.w) * a + j) * P.red.ancho + (k % R.w) * a + i] === 2) calle++;
      if (calle > 4 && alto > 0) { this.compuerta(s, P, cx, cy, alto); continue; }
      const en = (i, j) => { // altura en cada esquina de la cuadrícula fina: baja a cero hacia donde no hay obra
        const vs = []; for (const dx of i === 0 ? [-1, 0] : i === S ? [0, 1] : [0]) for (const dy of j === 0 ? [-1, 0] : j === S ? [0, 1] : [0]) { const z = T[k + dx + dy * R.w] ?? 0; vs.push(Math.sign(z) === Math.sign(alto) ? z : 0); }
        return alto > 0 ? Math.min(...vs) : Math.max(...vs);
      };
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
        const z = [en(i, j), en(i + 1, j), en(i + 1, j + 1), en(i, j + 1)], P4 = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v], n) => [x0 + u * pl, y0 + v * pl, z[n] + (alto > 0 ? 0.25 : 0.02)]);
        const nx = (z[0] + z[3] - z[1] - z[2]) / (2 * pl), ny = (z[0] + z[1] - z[2] - z[3]) / (2 * pl), l = Math.hypot(nx, ny, 1), llano = Math.min(...z) === Math.max(...z);
        s.tinte(alto > 0 ? (llano ? '#c8b483' : ['#7d9148', '#88994f'][(i + j) % 2]) : llano ? '#8d7a55' : '#a58a5c').cuadro(...P4, [nx / l, ny / l, 1 / l]);
      }
      if (alto < 0) h.tapa([[[x0, y0], [x0 + L, y0], [x0 + L, y0 + L], [x0, y0 + L]]], 0.02);
    }
    if (s.pos.length) { this.tierra = s.malla(this.matTierra); this.tierra.receiveShadow = this.tierra.castShadow = true; this.grupo.add(this.tierra); }
    if (h.pos.length) { this.hueco = h.malla(this.boca); this.hueco.renderOrder = -20; this.grupo.add(this.hueco); }
  }

  /** Donde el dique cruza una calle hay una compuerta levantada, que se baja cuando viene el agua. */
  compuerta(s, P, x, y, alto) {
    const t = P.red.tramoEn(x, y, 24), A = t && P.red.nodos.get(t.a), B = t && P.red.nodos.get(t.b); if (!t) return; const l = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / l, uy = (B.y - A.y) / l, u = (x - A.x) * ux + (y - A.y) * uy, cx = A.x + ux * u, cy = A.y + uy * u, m = TIPOS[t.tipo].medio + 2.6, H = 5.6;
    const bloque = (w0, w1, z0, z1, g, color) => { const q = (w, d) => [cx - uy * w + ux * d, cy + ux * w + uy * d], a = [q(w0, -g), q(w1, -g), q(w1, g), q(w0, g)]; s.tinte(color).paredes([a], z0, z1); s.tapa([a], z1); };
    for (const k of [-1, 1]) { bloque(Math.min(k * m, k * (m + 1.8)), Math.max(k * m, k * (m + 1.8)), 0, H + 1.4, 1.1, '#cfc9bb'); bloque(Math.min(k * (m + 1.8), k * (L / 2 + 5)), Math.max(k * (m + 1.8), k * (L / 2 + 5)), 0, alto, 0.6, '#bdb7aa'); }
    bloque(-m, m, this.bajada ? 0.2 : H - 0.6, this.bajada ? alto : H + 0.9, 0.35, '#2d6f8c');
  }

  /** Mancha sobre el suelo con la hondura que alcanzaría el agua. */
  mapa(R, max) {
    this.quitar('mancha'); if (!max) return;
    const d = new Uint8Array(R.w * R.h * 4); for (let k = 0; k < R.w * R.h; k++) { const v = max[k]; if (R.tipo[k] || v < 0.2) continue; const u = Math.min(1, v / 2.2); d.set([40 + 190 * u, 150 - 110 * u, 225 - 170 * u, 120 + 90 * u], k * 4); }
    const t = new THREE.DataTexture(d, R.w, R.h); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    const m = this.mancha = new THREE.Mesh(new THREE.PlaneGeometry(R.w * L, R.h * L).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.userData.suyo = true; m.position.set(R.x0 + (R.w * L) / 2, 0.9, -(R.y0 + (R.h * L) / 2)); m.renderOrder = 2; this.grupo.add(m);
  }

  /** La sábana de agua: solo se hacen los triángulos de lo mojado, diez veces por segundo. */
  pintar(P, c, dt, camara, blanco, d) {
    const hay = !!c; if (hay !== this.bajada) { this.bajada = hay; this.clave = ''; } this.agua.visible = this.lluvia.visible = hay; if (!hay) return;
    this.reloj += dt; this.ola.offset.set(-this.reloj * 0.05, this.reloj * 0.03); const k = Math.max(160, Math.min(900, d * 0.8)); this.lluvia.scale.set(k, k * 0.8, k); this.lluvia.position.set(blanco.x, ((-this.reloj * 1.5) % 0.4) * k * 0.8, blanco.z);
    this.espera = (this.espera ?? 0) - dt; if (this.espera > 0) return; this.espera = 0.1;
    const { R, h, qx, qy, lo, hi } = c, { w, h: H, tipo } = R, T = P.tierra, n = w * H; this.id ??= new Int32Array(n); const id = this.id.fill(-1), pos = [], col = [], uv = [], ix = [];
    const fondo = (q) => (tipo[q] === 2 || (tipo[q] === 3 && c.plan) ? -6 : T[q] ?? 0), MOJA = 0.06;
    const punto = (q) => {
      if (id[q] >= 0) return id[q]; const [x, y] = R.centro(q), a = h[q], z = fondo(q); let nivel = z + a;
      if (a < MOJA) { let m = 0, s = 0; for (const o of [q - 1, q + 1, q - w, q + w]) if (h[o] >= MOJA) { s += fondo(o) + h[o]; m++; } nivel = m ? Math.min(z - 0.25, s / m) : z - 0.4; }
      const v = Math.min(1, Math.hypot(qx[q], qy[q]) / Math.max(0.3, a) / 3.2) ** 1.6; pos.push(x, nivel, -y); uv.push(x / 70, y / 70); for (let e = 0; e < 3; e++) col.push(LODO[e] + (ESPUMA[e] - LODO[e]) * v); col.push(a < MOJA ? 0 : Math.min(0.97, 0.6 + a * 0.8)); return (id[q] = pos.length / 3 - 1);
    };
    for (let j = 1; j < H - 2; j++) { const a = Math.max(1, Math.min(lo[j], lo[j + 1]) - 1), b = Math.min(w - 3, Math.max(hi[j], hi[j + 1])); for (let i = a; i <= b; i++) { const q = j * w + i; if (h[q] < MOJA && h[q + 1] < MOJA && h[q + w] < MOJA && h[q + w + 1] < MOJA) continue; const A = punto(q), B = punto(q + 1), C = punto(q + w + 1), D = punto(q + w); ix.push(A, B, C, A, C, D); } }
    const g = this.agua.geometry; g.dispose(); const f = this.agua.geometry = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); f.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); f.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); f.setIndex(ix); this.triangulos = ix.length / 3;
  }
}
