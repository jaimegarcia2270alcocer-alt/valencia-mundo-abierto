// La Albufera de cerca: pueblos y barracas, barcas, cañas de la orilla, pinos de la Devesa, garzas y embarcaderos.
import * as THREE from 'three';
import { conDetalle, reloj } from './detalle.js';
import { garza, persona, posar } from './figuras.js';
import { Piezas } from './geometria.js';
import { esArrozal } from './huerta.js';
import { Camino, curva, orto } from './trazos.js';
import { TINTE } from './vida.js';

const azar = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const AGUA = -0.45, PARED = ['#f6f1e4', '#efe3c6', '#f4ead9', '#e9cfa6', '#dfe6e4', '#f1dcc8', '#ffffff'], CASCO = ['#2c5d4a', '#1f4f7a', '#8c2f22', '#35322d', '#c9a24a', '#4c7a86'];
const dentro = (a, x, y) => { let si = false; for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) if (a[i + 1] > y !== a[j + 1] > y && x < ((a[j] - a[i]) * (y - a[i + 1])) / (a[j + 1] - a[i + 1]) + a[i]) si = !si; return si; };
/** Dónde va cada embarcadero: se pega a la orilla más cercana a estos puntos. */
const PUERTOS = { palmar: [4080, -16800], pujol: [4250, -13300], silla: [-700, -15400], catarroja: [700, -11700] };

/** Tejado a dos aguas a lo largo de u, con alero. */
function tejado(o, s, u0, v0, u1, v1, h, alto, color, hastial) {
  const m = (v0 + v1) / 2, e = 0.35, q = (u, v, z) => [...o.en(u, v), z], [a, b] = o.en(0, 1).map((v, i) => v - o.en(0, 0)[i]), l = (v1 - v0) / 2 + e, n = Math.hypot(l, alto);
  s.tinte(color); s.cuadro(q(u0 - e, v0 - e, h - 0.2), q(u1 + e, v0 - e, h - 0.2), q(u1 + e, m, h + alto), q(u0 - e, m, h + alto), [(-a * alto) / n, (-b * alto) / n, l / n]); s.cuadro(q(u1 + e, v1 + e, h - 0.2), q(u0 - e, v1 + e, h - 0.2), q(u0 - e, m, h + alto), q(u1 + e, m, h + alto), [(a * alto) / n, (b * alto) / n, l / n]);
  s.tinte(hastial); const [c, d] = o.en(1, 0).map((v, i) => v - o.en(0, 0)[i]); for (const [u, k] of [[u0, -1], [u1, 1]]) { const N = [c * k, d * k, 0]; s.vertice(...q(u, k > 0 ? v0 : v1, h), N); s.vertice(...q(u, k > 0 ? v1 : v0, h), N); s.vertice(...q(u, m, h + alto), N); }
}
function casa(baja) {
  const s = new Piezas(), o = orto(s, 0, 0, 0), h = baja ? 3.7 : 6.6, W = '#4b5a60', M = '#6b4a30';
  o.caja(-5.35, -5.2, 5.35, 5.2, 0, h, '#ffffff'); tejado(o, s, -5.35, -5.2, 5.35, 5.2, h, 2, '#b8643f', '#ffffff'); o.caja(-5.4, 5.16, 5.4, 5.3, 0, 0.8, '#8fa7ab');
  for (const v of [5.2, -5.2]) { const f = v > 0 ? [v, v + 0.08] : [v - 0.08, v]; if (v > 0) o.caja(-0.65, f[0], 0.65, f[1] + 0.06, 0, 2.5, M); for (const z of baja ? [1.1] : [1.1, 4.1]) for (const u of [-3.6, 2.4]) { o.caja(u - 0.1, f[0], u + 1.3, f[1], z - 0.1, z + 1.5, '#d8cdb8'); o.caja(u, f[0], u + 1.2, f[1] + 0.05, z, z + 1.4, W); } }
  o.caja(-5.75, 5.3, 5.75, 9.6, -0.1, 0.07, '#a89f8d'); o.caja(-5.75, -7, 5.75, -5.2, -0.1, 0.05, '#8f8a68');
  if (!baja) o.caja(-1.6, 5.2, 1.6, 6, 3.3, 3.45, '#cfc4ae'); o.caja(2.6, -2, 3.3, -1.2, h + 0.6, h + 2.9, '#c98b63'); return s;
}
/** La barraca: paredes encaladas, cubierta de paja muy empinada y la cruz. */
function barraca() {
  const s = new Piezas(), o = orto(s, 0, 0, Math.PI / 2), P = '#a08a58';
  o.caja(-5.6, -2.9, 5.6, 2.9, 0, 2.5, '#fbf8ef'); tejado(o, s, -5.6, -2.9, 5.6, 2.9, 2.5, 4.3, P, '#f3ecd9'); o.caja(-5.9, -0.16, 5.9, 0.16, 6.65, 6.95, '#7d6b42');
  o.caja(5.7, -5.75, 9.6, 5.75, -0.1, 0.07, '#a89f8d'); o.caja(5.6, -0.6, 5.7, 0.6, 0, 2.1, '#3f6b7a'); o.caja(5.6, 1.4, 5.68, 2.2, 1, 1.8, '#4b5a60'); o.caja(5.55, -0.07, 5.7, 0.07, 6.9, 8.3, '#5b4a33'); o.caja(5.55, -0.42, 5.7, 0.42, 7.6, 7.75, '#5b4a33'); return s;
}
function iglesia() {
  const s = new Piezas(), o = orto(s, 0, 0, 0), B = '#f1e4c6', T = '#b8643f'; o.caja(-20, -10, 14, 10, -0.1, 0.08, '#b5ab97'); o.caja(-13, -6, 11, 6, 0, 9, B); tejado(o, s, -13, -6, 11, 6, 9, 3, T, B); o.caja(-14.2, -5.4, -13, 5.4, 0, 12, '#e8d6b0'); o.caja(-14.3, -1.2, -14.2, 1.2, 0, 3.6, '#5b4028');
  o.caja(-14.6, 2.6, -10.4, 6.8, 0, 17, B, T); o.caja(-14.8, 2.4, -10.2, 7, 12.4, 12.9, '#d8c08e'); for (const [u0, v0, u1, v1] of [[-14.65, 4, -10.35, 5.4], [-13.2, 2.55, -11.8, 6.85]]) o.caja(u0, v0, u1, v1, 13.4, 16, '#3a352d');
  for (let i = 0; i < 6; i++) { const R = 1.7 * (1 - i / 6); orto(s, -12.5, 4.7, 0).caja(-R, -R, R, R, 17 + i * 0.42, 17.42 + i * 0.42, '#2f6ea3'); }
  const C = [6, 0]; for (let i = 0; i < 9; i++) { const R = 4.6 * Math.sqrt(1 - (i / 9) ** 2); for (const g of [0, Math.PI / 4]) orto(s, ...C, g).caja(-R * 0.74, -R * 0.74, R * 0.74, R * 0.74, 11.2 + i * 0.5, 11.7 + i * 0.5, '#2f6ea3'); } orto(s, ...C, 0).caja(-3.6, -3.6, 3.6, 3.6, 8, 11.2, '#e8d6b0'); return s;
}
/** Casco de fondo plano, como los de la Albufera, con proa y popa levantadas. */
function casco(s, L, B, tapado = true) {
  const N = 12, a = (t) => B * Math.sqrt(Math.max(0.02, 1 - Math.abs(t) ** 2.6)), h = (t) => 0.42 + 0.34 * t * t, p = (i, k) => { const t = (i / N) * 2 - 1; return [(t * L) / 2, k * a(t), h(t)]; };
  for (let i = 0; i < N; i++) for (const k of [-1, 1]) { const A = p(i, k), C = p(i + 1, k), f = (q) => [q[0] * 0.94, q[1] * 0.72, -0.18]; s.tinte('#ffffff').cuadro(...(k > 0 ? [C, A, f(A), f(C)] : [A, C, f(C), f(A)]), [0, k * 0.9, 0.2]); s.tinte('#d8c49a').cuadro(...(k > 0 ? [A, C, [C[0], C[1] * 0.86, C[2]], [A[0], A[1] * 0.86, A[2]]] : [C, A, [A[0], A[1] * 0.86, A[2]], [C[0], C[1] * 0.86, C[2]]]), [0, 0, 1]); }
  if (tapado) { s.tinte('#8a6b45'); for (let i = 0; i < N; i++) { const A = p(i, 0.86), C = p(i + 1, 0.86); s.cuadro([A[0], -A[1], 0.2], [C[0], -C[1], 0.2], [C[0], C[1], 0.2], [A[0], A[1], 0.2], [0, 0, 1]); } }
  return s;
}
function paseo() { const s = casco(new Piezas(), 10.5, 1.35), G = [0, 1, 2, 3, 5, 6]; for (const u of [-3, -1.8, -0.6, 0.6, 1.8]) { orto(s, u, 0, 0).caja(-0.18, -1, 0.18, 1, 0.2, 0.62, '#a07a4a'); for (const v of [-0.55, 0.55]) if (azar(u * 7 + v) > 0.15) posar(s, persona(G[Math.floor(azar(u * 3 + v * 11) * 6)], false), u, v, v > 0 ? 0.3 : -0.2, { muslo: 1.5, rodilla: 1.5, alto: -0.2, ropa: ['#e9dcc0', '#b8473a', '#4a7a9a', '#d9a441', '#6a8a5a', '#f4f1e8'][Math.floor(azar(u + v * 5) * 6)] }); } posar(s, persona(4, false), -4.2, 0.2, 0, { alto: 0.2, brazo: 0.5, ropa: '#e8e2d2', bajo: '#3a4a5a' }); s.barra([-4.7, 0, 0.9], [-3.9, 0.3, 1.2], 0.06); return s; }
function percha() { const s = casco(new Piezas(), 7.2, 0.85); posar(s, persona(0, false), -2.2, 0, 0, { alto: 0.2, brazo: 1.3, codo: 0.5, tronco: 0.12, ropa: '#dfe4e2', bajo: '#4a4238' }); s.tinte('#c9ad72').barra([-3.4, 0.32, -0.6], [-1, 0.32, 3.9], 0.07); s.tinte('#6f7f6a'); for (const [u, v] of [[0.6, 0.1], [1.5, -0.2], [2.3, 0.15]]) orto(s, u, v, u).caja(-0.35, -0.28, 0.35, 0.28, 0.2, 0.55, '#7b7a58'); return s; }
/** Vela latina: triángulo inclinado que cuelga de una verga larga. */
function vela() {
  const s = casco(new Piezas(), 8.4, 1.05); posar(s, persona(4, false), -2.8, 0.2, 0, { alto: 0.05, muslo: 1.4, rodilla: 1.4, brazo: 0.9, ropa: '#e4d8bd' }); s.tinte('#7a5c3a').barra([0.6, 0, 0.2], [0.6, 0, 5.6], 0.13); const a = [3.4, 0.1, 1], b = [-2.9, 0.1, 8.2], c = [-2.7, 0.9, 1.3]; s.barra(a, b, 0.11);
  const N = 6, V = (i, j) => { const p = (k) => a[k] + ((b[k] - a[k]) * i) / N, q = (k) => a[k] + ((c[k] - a[k]) * i) / N, t = j / N; return [p(0) + (q(0) - p(0)) * t, p(1) + (q(1) - p(1)) * t + Math.sin(t * Math.PI) * (i / N) * 0.9, p(2) + (q(2) - p(2)) * t]; }; s.tinte('#f3ead2'); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) s.cuadro(V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1), [0, 1, 0.1]); return s;
}

export class Lago {
  constructor(mapa, red, modelos, matArbol) {
    this.mapa = mapa; this.grupo = new THREE.Group(); this.grande = mapa.lago?.length ? mapa.lago.reduce((a, b) => (a[0].length > b[0].length ? a : b))[0] : []; this.sello = ''; this.sitio = null; this.fijo = null; this.modelos = modelos; this.plantas = 1;
    const mat = (p) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, ...p }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace(...TINTE); }; return m; };
    this.mat = mat(); this.obra = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'calle');
    this.G = { casa: casa(false), baja: casa(true), barraca: barraca(), iglesia: iglesia() }; this.pueblo = new THREE.Group(); this.grupo.add(this.pueblo); this.pueblos(red);
    const crea = (g, n, m = this.mat) => { const i = new THREE.InstancedMesh(g, m, n); i.count = 0; i.frustumCulled = false; i.receiveShadow = true; i.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(i); return i; };
    this.barcas = { paseo: crea(paseo().malla(this.mat).geometry, 26), percha: crea(percha().malla(this.mat).geometry, 14), vela: crea(vela().malla(this.mat).geometry, 6) };
    this.pinos = crea(modelos['pino-lejos'], 5200, matArbol); this.pinos.castShadow = true; this.canas = crea(this.mata(), 9000, this.junco()); const g = new Piezas(); posar(g, garza(), 0, 0, 0); this.garzas = crea(g.malla(this.mat).geometry, 60);
    this.aves = crea(this.ave(), 70, this.vuelo()); this.muelles = Object.fromEntries(Object.entries(PUERTOS).map(([k, p]) => [k, this.orilla(...p)])); this.caminos();
  }

  /** Una malla por pueblo y tipo de casa: los que no se ven no se dibujan. */
  pueblos(red) {
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), e = new THREE.Vector3(), c = new THREE.Color();
    for (const l of red.pueblos) { const de = new Map(); for (const h of l) { const k = h.tipo === 'casa' ? (h.k > 0.55 ? 'casa' : 'baja') : h.tipo; if (!de.has(k)) de.set(k, []); de.get(k).push(h); }
      for (const [k, hs] of de) { const m = new THREE.InstancedMesh((this.G[k].geo ??= this.G[k].malla(this.mat).geometry), this.mat, hs.length); hs.forEach((h, i) => { const t = 0.97 + h.k * 0.06; m.setMatrixAt(i, M.compose(v.set(h.x, 0, -h.y), q.setFromAxisAngle(Y, h.r), e.set(1, t, 1))); m.setColorAt(i, c.set(k === 'barraca' || k === 'iglesia' ? '#ffffff' : PARED[Math.floor(azar(h.k * 991) * PARED.length)])); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); this.pueblo.add(m); } }
  }

  /** Mata de cañas: hojas largas en abanico. */
  mata() { const p = [], n = [], c = [], col = new THREE.Color(); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.75 * ((i * 0.618) % 1), x = Math.cos(a) * r, z = Math.sin(a) * r, h = 1.9 + 1.1 * ((i * 0.37) % 1), b = a + 1.3, u = Math.cos(a) * 0.45, w = Math.sin(a) * 0.45, d = 0.07; p.push(x - Math.cos(b) * d, 0, z - Math.sin(b) * d, x + Math.cos(b) * d, 0, z + Math.sin(b) * d, x + u, h, z + w); n.push(0, 1, 0, 0, 1, 0, 0.3, 0.9, 0.2); for (const k of ['#74803f', '#74803f', i % 3 ? '#b9c277' : '#dcc592']) { col.set(k); c.push(col.r, col.g, col.b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; }
  junco() { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.uniforms.reloj = reloj; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float reloj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 st = instanceMatrix[3].xyz; transformed.x += sin(reloj * 1.3 + st.x * .11 + st.z * .07) * position.y * position.y * .035;'); }; return m; }
  ave() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0.35, 0, 0, -0.35, 0, 0, 0, 0, 0.85, 0.35, 0, 0, 0, 0, -0.85, -0.35, 0, 0, 0.55, 0.02, 0, -0.5, 0.02, 0.09, -0.5, 0.02, -0.09], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(9).fill([0, 1, 0]).flat(), 3)); return g; }
  vuelo() { const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.uniforms.reloj = reloj; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float reloj;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += abs(position.z) * sin(reloj * 9. + float(gl_InstanceID) * 1.7) * .55;'); }; return m; }

  /** Punto de la orilla más cercano, con la dirección hacia dentro del agua. */
  orilla(x, y) {
    const a = this.grande; let m = [Infinity]; for (let i = 0; i < a.length; i += 2) { const j = (i + 2) % a.length, dx = a[j] - a[i], dy = a[j + 1] - a[i + 1], L = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((x - a[i]) * dx + (y - a[i + 1]) * dy) / L)), X = a[i] + dx * u, Y = a[i + 1] + dy * u, d = Math.hypot(X - x, Y - y); if (d < m[0] && L > 9) { let r = Math.atan2(dx, -dy); if (!dentro(a, X + Math.cos(r) * 12, Y + Math.sin(r) * 12)) r += Math.PI; if (this.hondo(X + Math.cos(r) * 150, Y + Math.sin(r) * 150, 90)) m = [d, X, Y, r]; } } return m.slice(1);
  }

  hondo(x, y, r = 45) { const { lago } = this.mapa; for (let i = 0; i < 9; i++) { const a = i * 0.785, X = i === 8 ? x : x + Math.cos(a) * r, Y = i === 8 ? y : y + Math.sin(a) * r; if (!lago.some((p) => dentro(p[0], X, Y)) || lago.some((p) => p.slice(1).some((h) => dentro(h, X, Y)))) return false; } return true; }
  recto(a, b, r = 30) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 35); for (let i = 1; i < n; i++) if (!this.hondo(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, r)) return false; return true; }

  /** Un paseo por el agua para cada embarcadero, y rondas de pescadores y de velas. */
  caminos() {
    const vuelta = (cx, cy, R, s) => { const l = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + azar(s) * 6; for (let k = 1; k > 0.15; k -= 0.12) { const p = [cx + Math.cos(a) * R * k * (0.75 + azar(s + i) * 0.4), cy + Math.sin(a) * R * k * (0.75 + azar(s + i) * 0.4)]; if (this.hondo(...p) && (!l.length || this.recto(l.at(-1), p))) { l.push(p); break; } } } return l.length > 3 && this.recto(l.at(-1), l[0]) ? new Camino(curva([...l, l[0]], 60).filter((p, i, t) => !i || Math.hypot(p[0] - t[i - 1][0], p[1] - t[i - 1][1]) > 0.5)) : null; };
    this.paseos = {}; for (const [k, [x, y, r]] of Object.entries(this.muelles)) { this.paseos[k] = []; for (let i = 0; i < 24 && this.paseos[k].length < 4; i++) { const D = 150 + i * 30, a = r + (azar(i * 7 + x) - 0.5) * 1.1, c = vuelta(x + Math.cos(a) * D, y + Math.sin(a) * D, 100 + azar(i) * 170, i * 13 + x); if (c) this.paseos[k].push(c); } }
    this.rondas = []; for (let i = 0; i < 160 && this.rondas.length < 16; i++) { const a = this.grande, x = 400 + azar(i * 3) * 4200, y = -17300 + azar(i * 5 + 1) * 5600; if (dentro(a, x, y)) { const c = vuelta(x, y, 110 + azar(i + 9) * 170, i * 17); if (c) this.rondas.push(c); } }
  }

  /** Embarcaderos, compuertas y color del agua: lo que cambia cuando decides. */
  estado(P, agua) {
    if (!this.grande.length) return; const A = P.albufera, q = A.agua / 100, C = new THREE.Color(q < 0.5 ? '#6b7a35' : '#5f8f8b'); agua.color.copy(C.lerp(new THREE.Color(q < 0.5 ? '#5f8f8b' : '#5b9fae'), q < 0.5 ? q * 2 : (q - 0.5) * 2)); this.A = A;
    const sello = `${A.obras.join()}|${A.mia !== null}`; if (sello === this.sello) return; this.sello = sello; if (this.fijo) { this.grupo.remove(this.fijo); this.fijo.geometry.dispose(); }
    const s = new Piezas(), T = '#8a6a43'; for (const [k, [x, y, r]] of Object.entries(this.muelles)) if (A.obras.includes(k) || k === 'palmar') {
      const o = orto(s, x, y, r), hecho = A.obras.includes(k), L = hecho ? 26 : 9; o.caja(-3, -1, L, 1, 0.12, 0.26, T); for (let u = 0; u <= L; u += 4) for (const v of [-0.9, 0.9]) o.caja(u - 0.1, v - 0.1, u + 0.1, v + 0.1, -1.6, 0.95, '#5e4730');
      if (hecho) { for (const u of [10, 18, 25]) for (const v of [-6, 0.9]) o.caja(u, v, u + 1, v + 5.1, 0.12, 0.24, T); o.caja(-0.2, -3.4, 4.4, -1.1, 0.12, 0.26, T); o.caja(0.6, -3.1, 3.8, -1.3, 0.26, 2.5, '#f4ead2', '#b8643f'); o.caja(3.8, -2.8, 3.86, -1.6, 1.1, 2.1, '#3a4a50'); for (let i = 0; i < 4; i++) o.caja(5 + i * 5.5, 1.02, 5.1 + i * 5.5, 1.12, 0.26, 3, '#4a4a44'); }
    }
    const c = A.obras.includes('hierro') ? '#4d6470' : '#7a5c3a', [gx, gy, gr] = this.muelles.pujol; { const o = orto(s, gx - Math.cos(gr + 1.57) * 60, gy - Math.sin(gr + 1.57) * 60, gr + Math.PI / 2); for (let i = 0; i < 5; i++) { o.caja(-10 + i * 5, -0.7, -9.2 + i * 5, 0.7, -1.4, 3.2, '#cdbf9f'); if (i < 4) o.caja(-9.2 + i * 5, -0.12, -5 + i * 5, 0.12, -1.2, 1.1, c); } o.caja(-10.4, -0.9, 11.2, 0.9, 3.2, 3.5, '#b7a988'); }
    this.fijo = s.malla(this.obra); this.fijo.castShadow = this.fijo.receiveShadow = true; this.grupo.add(this.fijo);
  }

  /** Pinos y cañas alrededor de donde se mira. */
  sembrar(red, x, y) {
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), e = new THREE.Vector3(), c = new THREE.Color(), k = this.plantas, R = 620 * k; let n = 0, m = 0, g = 0;
    const caja = (a) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); y0 = Math.min(y0, a[i + 1]); y1 = Math.max(y1, a[i + 1]); } return x < x1 + R && x > x0 - R && y < y1 + R && y > y0 - R; };
    const pinares = this.mapa.pinar.filter((p) => caja(p[0])), F = 9.5; if (pinares.length) for (let i = Math.floor((x - R) / F); i <= (x + R) / F; i++) for (let j = Math.floor((y - R) / F); j <= (y + R) / F && n < 5200; j++) {
      const s = i * 57 + j * 131, X = (i + azar(s)) * F, Z = (j + azar(s + 1)) * F; if (azar(s + 2) < 0.22 || Math.hypot(X - x, Z - y) > R || !pinares.some((p) => dentro(p[0], X, Z) && !p.slice(1).some((h) => dentro(h, X, Z))) || [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].some(([a, b]) => red.que(X + a, Z + b))) continue;
      this.pinos.setMatrixAt(n, M.compose(v.set(X, 0, -Z), q.setFromAxisAngle(Y, azar(s + 3) * 6.3), e.setScalar(6 + azar(s + 4) * 4.5))); this.pinos.setColorAt(n++, c.setScalar(0.8 + azar(s + 5) * 0.3));
    }
    for (const p of this.mapa.lago) if (caja(p[0])) for (const a of p) for (let i = 0; i < a.length; i += 2) { const j = (i + 2) % a.length, L = Math.hypot(a[j] - a[i], a[j + 1] - a[i + 1]); if (Math.hypot(a[i] - x, a[i + 1] - y) > R + L) continue; for (let d = 0; d < L && m < 8900; d += 1.5) { const s = i * 91 + d * 7.3, X = a[i] + ((a[j] - a[i]) * d) / L + (azar(s) - 0.5) * 3.4, Z = a[i + 1] + ((a[j + 1] - a[i + 1]) * d) / L + (azar(s + 1) - 0.5) * 3.4; if (azar(Math.floor((i * 91 + d) / 40)) < 0.18 || Math.hypot(X - x, Z - y) > R || [2, 4, 7].includes(red.que(X, Z)) || Object.values(this.muelles).some(([u, w]) => Math.hypot(u - X, w - Z) < 30)) continue; this.canas.setMatrixAt(m, M.compose(v.set(X, -0.4, -Z), q.setFromAxisAngle(Y, azar(s + 2) * 6), e.setScalar(1 + azar(s + 3) * 0.7))); this.canas.setColorAt(m++, c.setScalar(0.85 + azar(s + 4) * 0.3)); } }
    for (let i = 0; i < 400 && g < 60; i++) { const X = x + (azar(i * 3 + Math.floor(x / 200)) - 0.5) * 700, Z = y + (azar(i * 5 + Math.floor(y / 200)) - 0.5) * 700; if (!esArrozal(X, Z) || red.que(X, Z)) continue; this.garzas.setMatrixAt(g, M.compose(v.set(X, 0, -Z), q.setFromAxisAngle(Y, azar(i) * 6), e.setScalar(1.15))); this.garzas.setColorAt(g++, c.set('#ffffff')); }
    for (const [o, l] of [[this.pinos, n], [this.canas, m], [this.garzas, g]]) { o.count = l; o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; }
  }

  mover(P, x, y, dt, d, noche = 0) {
    this.grupo.visible = y < -3600 || d > 2200; if (!this.grupo.visible || !this.grande.length) return false; const cerca = d < 1900 && y < -4000; let nuevo = false; for (const m of [this.pinos, this.canas]) m.visible = cerca && this.plantas > 0; this.garzas.visible = d < 500; const s = this.sitio;
    if (cerca && this.plantas && (!s || s.c !== P.red.cambio || s.k !== this.plantas || Math.hypot(s.x - x, s.y - y) > 150)) { this.sitio = { x, y, c: P.red.cambio, k: this.plantas }; this.sembrar(P.red, x, y); nuevo = true; }
    this.t = (this.t ?? 900) + dt; const M = this.M ??= new THREE.Matrix4(), q = this.q ??= new THREE.Quaternion(), E = this.E ??= new THREE.Euler(), v = this.v ??= new THREE.Vector3(), e = this.e ??= new THREE.Vector3(), c = this.c ??= new THREE.Color(), n = { paseo: 0, percha: 0, vela: 0 }, A = P.albufera, ver = d < 3400, gordo = 1 + Math.max(0, d - 500) / 900;
    for (const k in this.barcas) this.barcas[k].visible = ver; this.aves.visible = d < 1500; if (!ver) return nuevo;
    const pon = (k, camino, i, vel, r = 0) => { const [X, Z, g] = camino.en((this.t * vel + i * 137) % camino.largo), m = this.barcas[k]; if (n[k] >= m.instanceMatrix.count) return; const o = 2.4 * ((i % 3) - 1); M.compose(v.set(X - Math.sin(g) * o, AGUA + Math.sin(this.t * 1.1 + i) * 0.05, -(Z + Math.cos(g) * o)), q.setFromEuler(E.set(Math.sin(this.t * 0.9 + i * 2) * 0.03 + r, g, 0, 'YXZ')), e.setScalar(gordo)); m.setMatrixAt(n[k], M); m.setColorAt(n[k]++, c.set(CASCO[i % CASCO.length])); };
    const amarra = (k, l, i) => { const [X, Y, g] = this.muelles[l], u = 13.5 + 7.4 * (i % 2), w = i % 4 < 2 ? 3.6 : -3.6, m = this.barcas[k]; if (n[k] >= m.instanceMatrix.count || !this.A?.obras.includes(l)) return; M.compose(v.set(X + Math.cos(g) * u - Math.sin(g) * w, AGUA, -(Y + Math.sin(g) * u + Math.cos(g) * w)), q.setFromEuler(E.set(0, g + Math.PI / 2, 0, 'YXZ')), e.setScalar(1)); m.setMatrixAt(n[k], M); m.setColorAt(n[k]++, c.set(CASCO[(i * 5 + 1) % CASCO.length])); };
    const pesca = Math.round(3 + (A.voz.palmar / 100) * 8), puertos = A.obras.filter((k) => this.paseos[k]?.length); if (noche < 0.6) for (let i = 0; i < pesca; i++) if (this.rondas.length) pon('percha', this.rondas[i % this.rondas.length], i, 0.8);
    if (puertos.length) { for (let i = 0; i < A.barcas; i++) { const k = puertos[i % puertos.length], l = this.paseos[k]; if (noche > 0.6 || (i % 5 === 4 && i > 3)) amarra('paseo', k, i >> 1); else pon('paseo', l[i % l.length], i * 3, 1.7); } }
    if (A.voz.palmar > 45 && noche < 0.6) for (let i = 0; i < 5; i++) if (this.rondas.length) pon('vela', this.rondas[(i * 3 + 1) % this.rondas.length], i + 5, 2, 0.07);
    for (const k in n) { const m = this.barcas[k]; m.count = n[k]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
    if (this.aves.visible) { const N = noche > 0.6 ? 0 : Math.round((A.voz.patos / 100) * 70); for (let i = 0; i < N; i++) { const b = Math.floor(i / 9), a = this.t * 0.055 * (b % 2 ? 1 : -1) + b * 1.3, R = 130 + b * 40, l = i % 9, f = l - 4, X = x + Math.cos(a) * R + Math.abs(f) * 2.6 * Math.sin(a) + f * 2.2 * Math.cos(a), Z = y + Math.sin(a) * R - Math.abs(f) * 2.6 * Math.cos(a) + f * 2.2 * Math.sin(a); M.compose(v.set(X, 26 + b * 6 + Math.sin(this.t + i) * 0.6, -Z), q.setFromEuler(E.set(0, a + (b % 2 ? Math.PI / 2 : -Math.PI / 2), 0)), e.setScalar(1.1)); this.aves.setMatrixAt(i, M); this.aves.setColorAt(i, c.set(b % 2 ? '#4a4438' : '#f1efe8')); } this.aves.count = N; this.aves.instanceMatrix.needsUpdate = this.aves.instanceColor.needsUpdate = true; }
    return nuevo;
  }
}
