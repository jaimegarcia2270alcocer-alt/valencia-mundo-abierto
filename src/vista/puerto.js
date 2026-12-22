// El puerto: tinglados, grúas, faro y barcos. Crece con las líneas que abre el jugador y, con los años, llegan los contenedores.
import * as THREE from 'three';
import { conDetalle } from './detalle.js';
import { Piezas } from './geometria.js';
import { Camino, curva, orto } from './trazos.js';
import { ATRAQUES, PATIO, TINGLADOS, barcos, conContenedores, orillas } from '../simulacion/vias.js';

const CICLO = 260, azar = (n) => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); };
const DENTRO = [[6400, -480], [5000, -600], [4400, -622], [4060, -598], [3890, -632], [3745, -712], [3610, -775]], SUR = [[6400, -2100], [5000, -1850], [4350, -1660], [4040, -1430], [3890, -1230]];
const CAJAS = ['#8c2f22', '#24507a', '#b9762a', '#3f6b49', '#8a8b86', '#6a2a3a', '#d0c9b6'];

export class Puerto {
  constructor(modelos) {
    this.grupo = new THREE.Group(); this.sello = ''; this.fijo = null; this.n = 0;
    this.obra = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'calle'); const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const crea = (g, n) => { const m = new THREE.InstancedMesh(g, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = true; this.grupo.add(m); return m; };
    this.m = { mercante: crea(modelos.mercante, 8), portacontenedores: crea(modelos.portacontenedores, 8) };
    this.rutas = ATRAQUES.map((a, i) => new Camino(curva([...(i > 5 ? SUR : DENTRO), [a.x + (i > 5 ? 45 : 0), a.y + (i > 5 ? -20 : 0)], [a.x, a.y]].filter((p, k, l) => !k || Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) > 1), 70)));
  }

  estado(P) {
    const n = barcos(P), caja = conContenedores(P), sello = `${n}|${caja}`; if (sello === this.sello) return; this.sello = sello; this.n = n; this.caja = caja;
    if (this.fijo) { this.grupo.remove(this.fijo); this.fijo.geometry.dispose(); }
    const s = new Piezas(); for (const [a, b, c, d] of orillas(P.red.mapa)) if (Math.min(b, d) > -2700 && Math.hypot(c - a, d - b) > 6) { const l = Math.hypot(c - a, d - b) / 2 + 1; orto(s, (a + c) / 2, (b + d) / 2, Math.atan2(d - b, c - a)).caja(-l, -1.6, l, 1.6, -0.5, 0.45, '#b7ae9d', '#cfc7b6'); } this.edificios(s, n, caja); this.fijo = s.malla(this.obra); this.fijo.castShadow = this.fijo.receiveShadow = true; this.grupo.add(this.fijo);
  }

  edificios(s, n, caja) {
    TINGLADOS.forEach((t, i) => { if (i > 1 && n < i + 1) return; this.tinglado(s, t); });
    { // edificio del reloj, faro y norays
      const o = orto(s, 3088, -742, 0.08); o.caja(-9, -22, 9, 22, 0, 12, '#efe3c8', '#b9643f'); o.caja(-9.3, -22.3, 9.3, 22.3, 10.6, 11.4, '#d9a441'); for (let v = -19; v < 20; v += 5.4) if (Math.abs(v) > 5) for (const z of [1.6, 6.4]) { o.caja(8.9, v - 1, 9.15, v + 1.2, z, z + 3, '#49606a'); o.caja(-9.15, v - 1, -8.9, v + 1.2, z, z + 3, '#49606a'); }
      o.caja(-5, -5, 5, 5, 12, 25, '#f4ead2', '#b9643f'); o.caja(-5.2, -2.4, 5.2, 2.4, 18, 22.8, '#fbfaf4'); o.caja(-5.3, -0.2, 5.3, 0.2, 19.6, 22, '#26282a'); o.caja(-3, -3, 3, 3, 25, 29, '#e8dcc0', '#1f5fa8');
      const f = [3672, -664]; for (let k = 0; k < 6; k++) { const r = 3.2 - k * 0.3, q = orto(s, ...f, 0.4); q.caja(-r, -r, r, r, k * 3.2, (k + 1) * 3.2, k % 2 ? '#c8342b' : '#f4f1e8'); } orto(s, ...f, 0.4).caja(-1.3, -1.3, 1.3, 1.3, 19.2, 21.6, '#ffe9a8', '#c8342b');
    }
    ATRAQUES.forEach((a, i) => {
      if (i >= Math.max(2, n)) return; const o = orto(s, a.x, a.y, a.r), lado = [1, -1, 1, -1, -1, -1, 1, 1][i], v = lado * 24, moderno = caja && i > 3; // el muelle queda a un lado del barco
      o.caja(-75, v - 5, 75, v + 5, -1, 0.7, '#a89f8c', '#b9b09d'); for (let u = -70; u <= 70; u += 14) o.caja(u - 0.5, v - lado * 4 - 0.5, u + 0.5, v - lado * 4 + 0.5, 0.7, 1.5, '#2f3437');
      if (moderno) for (const u of i % 2 ? [-26, 30] : [4]) this.portico(s, o, u, v, lado); else for (const u of [-38, 6, 44]) this.grua(s, o, u, v + lado * 2, lado, (azar(i * 7 + u) - 0.5) * 1.6);
      if (!moderno) for (let k = 0; k < 16; k++) { const u = -70 + azar(i * 31 + k) * 140, w = v + lado * (7 + azar(i * 17 + k) * 5), h = 0.9 + azar(k + i) * 1.4; o.caja(u - 1.3, w - 1, u + 1.3, w + 1, 0.2, h, ['#c98a3a', '#8a6a45', '#d8b06a', '#7b5a3a'][k % 4], '#e08a2c'); } // cajas de naranja
    });
    if (!caja) return;
    const o = orto(s, PATIO.x, PATIO.y, PATIO.r); o.caja(-PATIO.l / 2, -PATIO.a / 2, PATIO.l / 2, PATIO.a / 2, 0, 0.3, '#77797a');
    for (let u = -PATIO.l / 2 + 10, k = 0; u < PATIO.l / 2 - 18; u += u % 3 > 2 ? 22 : 14.5, k++) for (let w = 0; w < 12; w++) { if (w === 5 || w === 6) continue; const alto = Math.floor(azar(k * 13 + w * 5) * (2 + n * 0.4)); for (let z = 0; z < Math.min(5, alto); z++) { const c = CAJAS[Math.floor(azar(k * 7 + w * 3 + z * 11) * CAJAS.length)]; o.caja(u, -PATIO.a / 2 + 3 + w * 4.2, u + 12.2, -PATIO.a / 2 + 5.5 + w * 4.2, 0.3 + z * 2.6, 2.85 + z * 2.6, c); } }
  }

  /** Nave con arcos y hastiales en zigzag, como los tinglados de 1910. */
  tinglado(s, { x, y, r, l, a }) {
    const o = orto(s, x, y, r), H = l / 2, W = a / 2, P = (u, v, z) => [...o.en(u, v), z], c = Math.cos(r), q = Math.sin(r);
    for (const v of [-W, W]) for (let u = -H; u < H - 1; u += 10) { o.caja(u - 0.5, v - 0.5, u + 0.5, v + 0.5, 0, 6.4, '#efe0bf'); o.caja(u + 0.5, v - 0.3, u + 9.5, v + 0.3, 4.6, 6.4, '#e9d5ab'); o.caja(u + 0.5, v - 0.35, u + 9.5, v + 0.35, 5.6, 6, '#d9822b'); if (Math.round(u / 10) % 3 === 0) o.caja(u + 0.6, v - 0.15, u + 9.4, v + 0.15, 0, 4.6, '#7a5236'); }
    for (const w of [-1, 1]) s.tinte('#b9643f').cuadro(P(-H - 1, w * (W + 1.2), 6.2), P(H + 1, w * (W + 1.2), 6.2), P(H + 1, 0, 11), P(-H - 1, 0, 11), [q * -w * 0.4, c * w * 0.4, 0.9]);
    for (const e of [-1, 1]) { const u = e * H; s.tinte('#f3e6c8').cuadro(P(u, -W, 0), P(u, W, 0), P(u, W, 6.4), P(u, -W, 6.4), [c * e, q * e, 0]); s.cuadro(P(u, -W, 6.4), P(u, W, 6.4), P(u, 2.2, 12.6), P(u, -2.2, 12.6), [c * e, q * e, 0]); o.caja(u + e * 0.1 - 0.15, -3, u + e * 0.1 + 0.15, 3, 8, 10.6, '#1f5fa8'); o.caja(u + e * 0.1 - 0.12, -4, u + e * 0.1 + 0.12, 4, 0, 5, '#6b4a33'); }
  }

  grua(s, o, u, v, lado, giro) { // de pórtico, de las de gancho
    const P = (a, b, z) => [...o.en(a, b), z], c = '#4c6a5c'; for (const a of [-2.6, 2.6]) for (const b of [-2.4, 2.4]) s.tinte(c).barra(P(u + a, v + b, 0.7), P(u + a * 0.8, v + b * 0.8, 9), 0.55); o.caja(u - 2.8, v - 2.6, u + 2.8, v + 2.6, 9, 9.8, c); o.caja(u - 1.7, v - 1.9, u + 1.7, v + 2.1, 9.8, 13, '#cfc7b2', '#8a3a2a');
    const L = 20, du = Math.sin(giro) * L, dv = -lado * Math.cos(giro) * L, a = P(u, v, 12), b = P(u + du, v + dv, 25); s.tinte('#5f8070').barra(a, b, 0.7, 0.9); s.tinte('#3a4a44').barra(P(u, v, 13), P(u, v, 17), 0.4); s.barra(P(u, v, 17), b, 0.14); s.barra(b, P(u + du, v + dv, 9), 0.12); s.tinte('#8a6a45').barra(P(u + du, v + dv, 7.4), P(u + du, v + dv, 9), 2);
  }

  portico(s, o, u, v, lado) { // para contenedores
    const P = (a, b, z) => [...o.en(a, v + lado * b), z], c = '#1f5fa8', B = (a, b, g, h = g, k = c) => s.tinte(k).barra(P(...a), P(...b), g, h);
    for (const a of [u - 8, u + 8]) { for (const b of [-3, 15]) B([a, b, 0.7], [a, b, 32], 1.2); B([a, -3, 12], [a, 15, 12], 1); B([a, -3, 31], [a, 15, 13], 0.6); B([a, -3, 32], [a, 15, 32], 1.1); }
    for (const b of [-3, 15]) { B([u - 8, b, 12], [u + 8, b, 12], 1); B([u - 8, b, 32], [u + 8, b, 32], 1.1); } for (const a of [u - 2.5, u + 2.5]) B([a, -36, 32.5], [a, 26, 32.5], 0.9, 1.6); for (let b = -34; b < 26; b += 6) B([u - 2.5, b, 32.5], [u + 2.5, b, 32.5], 0.4);
    B([u, 2, 33], [u, 2, 45], 1); B([u, 2, 45], [u, -30, 33], 0.35, 0.35, '#e9e6de'); B([u, 2, 45], [u, 24, 33], 0.35, 0.35, '#e9e6de'); o.caja(u - 3, v + lado * 17 - 3, u + 3, v + lado * 17 + 3, 33, 37, '#f0ede4', '#c8342b'); B([u, -14, 31], [u, -14, 20], 0.2, 0.2, '#333'); B([u - 6, -14, 19], [u + 6, -14, 19], 2.4, 2.6, '#b9762a');
  }

  mover(t, distancia) {
    const M = this.M4 ??= new THREE.Matrix4(), q = this.q ??= new THREE.Quaternion(), v = this.v ??= new THREE.Vector3(), e = this.e ??= new THREE.Vector3(1, 1, 1), Y = this.Y ??= new THREE.Vector3(0, 1, 0), n = { mercante: 0, portacontenedores: 0 };
    for (let i = 0; i < this.n; i++) {
      const a = ATRAQUES[i], c = this.rutas[i], T = (t + 95 + i * 67) % CICLO, k = this.caja && i > 1 && i !== 3 ? 'portacontenedores' : 'mercante', S = (x) => x * x * (3 - 2 * x); let d, r;
      const gira = (p, w, f) => p + Math.atan2(Math.sin(w - p), Math.cos(w - p)) * f, proa = (z) => c.en(z)[2], alinea = Math.cos(a.r - proa(c.largo - 60)) > 0 ? a.r : a.r + Math.PI;
      if (T < 80) { const f = 1 - (1 - T / 80) ** 1.8; d = c.largo * f; r = gira(proa(d), alinea, S(Math.max(0, (T - 66) / 14))); } // llega y se arrima
      else if (T < 170) { d = c.largo; r = alinea; } else if (T < 182) { d = c.largo; r = gira(alinea, proa(c.largo - 80) + Math.PI, S((T - 170) / 12) * 0.35); } // carga y descarga
      else { const f = ((T - 182) / 78) ** 1.7; d = c.largo * (1 - f); const fin = proa(Math.min(c.largo - 80, d)) + Math.PI, de = gira(alinea, proa(c.largo - 80) + Math.PI, 0.35); r = gira(de, fin, S(Math.min(1, (T - 182) / 26))); }
      const [x, y] = c.en(d); M.compose(v.set(x, 0.4 + Math.sin(t * 0.7 + i) * 0.12, -y), q.setFromAxisAngle(Y, r), e); this.m[k].setMatrixAt(n[k]++, M);
    }
    for (const [k, m] of Object.entries(this.m)) { m.count = n[k]; m.instanceMatrix.needsUpdate = true; }
    void distancia;
  }
}
