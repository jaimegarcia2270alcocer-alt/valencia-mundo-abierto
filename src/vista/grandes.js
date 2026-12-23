// Las grandes obras del cauce: crecen con grúas y pilares, y si se paran se quedan en esqueleto. Eje largo en X, Z hacia el sur, suelo en Y=0.
import * as THREE from 'three';
import { GRANDES, sitioDe } from '../simulacion/grandes.js';
import { aMundo } from './geometria.js';

const HONDO = 6, BLANCO = '#f4f1e8', HORMIGON = '#cfcabd', CRISTAL = '#4d7889', AGUA = '#5fb0c4', PLAZA = '#ddd5c2', VERDE = '#5f8a3f', CORCHO = '#8a6a48';
const V = (p) => new THREE.Vector3(...p), azar = (n) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };

/** Junta piezas de colores en una sola malla y puede cortar todo lo que pase de cierta altura. */
class Obra {
  constructor() { this.pos = []; this.nor = []; this.col = []; }
  mete(g, color, f) {
    const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, n = q.attributes.normal, c = new THREE.Color(color); if (f) q.applyMatrix4(f);
    for (let i = 0; i < p.count; i++) { this.pos.push(p.getX(i), p.getY(i), p.getZ(i)); this.nor.push(n.getX(i), n.getY(i), n.getZ(i)); this.col.push(c.r, c.g, c.b); } return this;
  }
  lamina(color, f, nu, nv) {
    const pos = [], k = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...f(i / nu, j / nv));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; k.push(a, a + 1, c + 1, a, c + 1, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(k); g.computeVertexNormals(); return this.mete(g, color);
  }
  tubo(color, l, r, r2 = r, n = 10, lados = 4) {
    const c = l.length === 2 ? new THREE.LineCurve3(V(l[0]), V(l[1])) : new THREE.CatmullRomCurve3(l.map(V)), m = l.length === 2 ? 1 : n, g = new THREE.TubeGeometry(c, m, 1, lados), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = Math.floor(i / (lados + 1)) / m, o = c.getPointAt(t), k = r + (r2 - r) * t; p.setXYZ(i, o.x + (p.getX(i) - o.x) * k, o.y + (p.getY(i) - o.y) * k, o.z + (p.getZ(i) - o.z) * k); } return this.mete(g, color);
  }
  caja(color, x, y, z, a, b, c, giro = 0) { return this.mete(new THREE.BoxGeometry(a, b, c).rotateY(giro).translate(x, y + b / 2, z), color); }
  bola(color, x, y, z, a, b = a, c = a, giro = 0, fino = 14) { return this.mete(new THREE.SphereGeometry(1, fino, Math.ceil(fino * 0.7)).scale(a, b, c).rotateY(giro).translate(x, y, z), color); }
  disco(color, x, y, z, a, b = a) { return this.mete(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2).scale(a, 1, b).translate(x, y, z), color); }
  malla(mat, tope = Infinity) {
    let { pos, nor, col } = this;
    if (tope < Infinity) { const a = [], b = [], c = []; for (let i = 0; i < pos.length; i += 9) if ((pos[i + 1] + pos[i + 4] + pos[i + 7]) / 3 <= tope) for (let j = i; j < i + 9; j++) { a.push(pos[j]); b.push(nor[j]); c.push(col[j]); } pos = a; nor = b; col = c; }
    const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
  }
}
const naranjo = (o, x, z) => o.tubo(CORCHO, [[x, 0.5, z], [x, 3, z]], 0.25).bola('#48752f', x, 4.4, z, 2.1, 2, 2.1, 0, 8);

const PIEZAS = {
  palau: { alto: 24, hace(o) {
    o.caja('#e6d9bd', 6, 0.9, 12, 104, 12, 34); for (let i = 0; i < 17; i++) for (const y of [3, 8]) o.caja('#3f5f6e', -42 + i * 6, y, 29.1, 3.2, 2.8, 0.3); o.caja('#d9c8a4', 18, 12, 14, 62, 9, 28).caja(HORMIGON, 6, 12.9, 12, 106, 0.8, 36);
    for (let i = 0; i <= 20; i++) o.tubo(BLANCO, [[-54 + i * 5.8, 0.9, -14], [-54 + i * 5.8, 12, -14]], 0.6, 0.6, 1, 6); o.caja(BLANCO, 4, 12, -10, 120, 1.4, 10);
    o.lamina(CRISTAL, (u, v) => [-42 + u * 92, 13.2 + 10 * Math.sin((v * Math.PI) / 2), -5 - 12 * Math.cos((v * Math.PI) / 2) + 0 * u], 46, 8);
    for (let i = 0; i <= 23; i++) o.tubo(BLANCO, [0, 0.25, 0.5, 0.75, 1].map((v) => [-42 + i * 4, 13.4 + 10 * Math.sin((v * Math.PI) / 2), -5 - 12.2 * Math.cos((v * Math.PI) / 2)]), 0.22, 0.22, 6, 3);
    o.lamina(CRISTAL, (u, v) => [-42 + u * 92, 23.2 - 10 * v, -5 + 6 * v], 2, 2);
    for (const s of [-46, 54]) o.bola(CRISTAL, s, 12, -8, 9, 8, 9, 0, 16);
    o.disco(AGUA, 4, 1.05, -30, 56, 9); for (let i = 0; i < 18; i++) naranjo(o, -56 + i * 7, i % 2 ? -42 : 38);
  } },
  ojo: { alto: 27, hace(o) {
    o.disco(AGUA, 0, 1.05, 0, 51, 43); const L = 47, W = 24, H = 25, casco = (k) => (u, v) => { const s = (u * 2 - 1) * 0.99, c = Math.max(0, 1 - s * s), a = (42 + v * 96) * (Math.PI / 180); return [s * L * k, 1 + H * k * c ** 0.6 * Math.sin(a), W * k * 1.25 * c ** 0.6 * Math.cos(a)]; };
    o.lamina(BLANCO, casco(1), 48, 14).lamina('#d8d4c8', casco(0.965), 48, 10).bola('#e9e2cf', 0, 5, 0, 15, 14, 15, 0, 28);
    for (const q of [-1, 1]) for (let i = 1; i < 20; i++) { const s = i / 10 - 1, c = 1 - s * s; o.tubo(BLANCO, [[s * L * 0.94, 1, q * W * 1.32 * c ** 0.6], [s * L, 1 + H * c ** 0.6 * 0.67, q * W * 0.93 * c ** 0.6]], 0.4, 0.3); }
    for (const q of [-1, 1]) o.lamina(CRISTAL, (u, v) => { const s = (u * 2 - 1) * 0.9, c = 1 - s * s; return [s * L * 0.95, 1 + v * H * c ** 0.6 * 0.63, q * W * c ** 0.6 * (1.24 - 0.32 * v)]; }, 30, 2);
  } },
  museu: { alto: 44, hace(o) {
    const L = 166, W = 58, H = 38, N = 13, paso = L / N, perfil = (t) => [W / 2 - t * W, 19 + (H - 19) * Math.sin(Math.min(1, t * 1.18) * Math.PI * 0.62)], pliegue = (x) => Math.abs((((x + L / 2) / paso) % 1) - 0.5) * 2;
    for (let i = 0; i <= N; i++) { const x = -L / 2 + i * paso;
      for (const s of [-1, 1]) { const x2 = x + s * paso * 0.5; if (Math.abs(x2) > L / 2 + 0.1) continue; o.tubo(BLANCO, [[x, 1, W / 2 + 14], [x + s * paso * 0.12, 10, W / 2 + 6], [x2, 19, W / 2]], 0.95, 0.5, 6).tubo(BLANCO, [[x, 1, -W / 2 - 7], [x2, perfil(1)[1], -W / 2]], 0.75, 0.45); }
      o.tubo(BLANCO, [0, 0.25, 0.5, 0.75, 1].map((t) => [x, perfil(t)[1] + 1.4, perfil(t)[0]]), 0.55, 0.55, 10); }
    o.lamina(BLANCO, (u, v) => { const x = -L / 2 + u * L, [z, y] = perfil(v); return [x, y + 5.5 * (1 - pliegue(x)) * (0.45 + 0.55 * v) + 0.6, z]; }, N * 4, 10);
    o.lamina(CRISTAL, (u, v) => [-L / 2 + u * L, 1 + 18.3 * v, W / 2 - 2 + 2 * v], 6, 2).lamina(CRISTAL, (u, v) => [-L / 2 + u * L, 1 + (perfil(1)[1] - 1) * v, -W / 2 - 5 + 5 * v], 6, 3);
    for (const s of [-1, 1]) o.lamina(CRISTAL, (u, v) => { const [z, y] = perfil(u); return [(s * L) / 2, y * v, z]; }, 14, 3);
    o.caja(AGUA, 0, 0.6, -W / 2 - 15, L, 0.5, 14);
  } },
  oceano: { alto: 30, hace(o) {
    const R = 21; o.lamina(BLANCO, (u, v) => { const a = u * Math.PI * 2, r = v * R, b = ((((a / (Math.PI / 4)) % 1) + 1) % 1 - 0.5) * (Math.PI / 4), p = r * Math.cos(b), q = r * Math.sin(b); return [r * Math.cos(a) - 38, Math.max(1, 7 + 0.016 * p * p - 0.165 * q * q), r * Math.sin(a) - 8]; }, 96, 9);
    o.disco(AGUA, -38, 1.05, -8, 30, 27).mete(new THREE.CylinderGeometry(12, 12, 6, 24, 1, true).translate(-38, 4, -8), CRISTAL);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI; o.tubo(BLANCO, Array.from({ length: 13 }, (_, k) => { const b = (k / 12) * Math.PI; return [36 + 17 * Math.cos(b) * Math.cos(a), 1 + 24 * Math.sin(b), 18 + 17 * Math.cos(b) * Math.sin(a)]; }), 0.2, 0.2, 18, 3); }
    for (const h of [0.25, 0.5, 0.75]) o.tubo(BLANCO, Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * Math.PI * 2, r = 17 * Math.sqrt(1 - h * h); return [36 + r * Math.cos(a), 1 + 24 * h, 18 + r * Math.sin(a)]; }), 0.2, 0.2, 28, 3);
    for (let i = 0; i < 6; i++) o.bola('#6d8f45', 36 + (azar(i) - 0.5) * 18, 5, 18 + (azar(i + 9) - 0.5) * 18, 3.6, 4, 3.6, 0, 8);
    for (const [x, z, a, b] of [[24, -24, 26, 13], [-10, 28, 22, 12], [60, -14, 11, 16]]) o.disco(PLAZA, x, 1.1, z, a + 2, b + 2).disco(AGUA, x, 1.25, z, a, b);
    for (const [x, z] of [[-2, -22], [4, 8], [58, 34], [-62, 28]]) o.lamina(BLANCO, (u, v) => { const a = u * Math.PI * 2, r = v * 10; return [x + r * Math.cos(a), 6.5 - 0.05 * r * r + 0.8 * Math.cos(a * 6) * v, z + r * Math.sin(a)]; }, 36, 4);
  } },
  opera: { alto: 72, hace(o) {
    const L = 66, W = 38, G = Math.PI / 180, casco = (k, H) => (u, g) => { const s = (u * 2 - 1) * 0.985, c = Math.max(0, 1 - s * s); return [s * L * k, 1 + H * c ** 0.55 * Math.sin(g * G) * (1 + 0.1 * s), W * k * c ** 0.72 * Math.cos(g * G)]; }, fuera = casco(1, 56), dentro = casco(0.86, 48);
    for (const a of [0, 1]) o.lamina(BLANCO, (u, v) => { const corte = 1 - 0.55 * Math.max(0, (u - 0.5) * 2) ** 1.6; return fuera(u, a ? 180 - v * 66 * corte : v * 66 * corte); }, 44, 9);
    o.lamina(CRISTAL, (u, v) => dentro(0.05 + u * 0.9, 8 + v * 164), 32, 12);
    for (const [y, k] of [[13, 0.93], [23, 0.86], [33, 0.76], [41, 0.62]]) o.lamina(HORMIGON, (u, v) => { const s = u * 2 - 1; return [s * L * k, y, W * k * 1.04 * Math.max(0, 1 - s * s) ** 0.72 * (1 - 2 * v)]; }, 28, 2);
    const eje = new THREE.CatmullRomCurve3([[-L * 1.1, 2, 0], [-L * 0.93, 36, 0], [-L * 0.4, 63, 0], [L * 0.2, 69, 0], [L * 0.72, 60, 0], [L * 1.06, 46, 0]].map(V));
    for (const alza of [1, -0.35]) o.lamina(BLANCO, (u, v) => { const p = eje.getPointAt(u), t = eje.getTangentAt(u), w = (3.5 + 6 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5)) * (1 - 0.75 * Math.max(0, u - 0.6) / 0.4), q = v * 2 - 1, c = alza * (1 - q * q) * 2.6; return [p.x - t.y * c, p.y + t.x * c, q * w]; }, 44, 6);
    o.disco(AGUA, 0, 1.05, 0, 73, 46);
  } },
  estadi: { alto: 40, hace(o) {
    const gol = (r) => (a) => { const c = Math.cos(a), s = Math.sin(a), n = 3; return r / (Math.abs(c) ** n + Math.abs(s) ** n) ** (1 / n); }, en = (a, A, B, y) => { const k = gol(1)(a); return [Math.cos(a) * k * A, y, Math.sin(a) * k * B]; };
    o.caja('#4f8f3a', 0, 0.9, 0, 104, 0.3, 68); for (let i = 0; i < 6; i++) o.caja('#5b9d43', -43 + i * 17.3, 1.2, 0, 8.6, 0.05, 68); for (const x of [-52, 0, 52]) o.caja('#f3f3ee', x, 1.3, 0, 0.5, 0.05, 68);
    const grada = (color, a0, y0, a1, y1) => o.lamina(color, (u, v) => en(u * Math.PI * 2, 58 + a0 + (a1 - a0) * v, 40 + a0 + (a1 - a0) * v, y0 + (y1 - y0) * v), 64, 1);
    for (let i = 0; i < 6; i++) grada(i % 2 ? '#c9682e' : '#d97c3c', i * 2.2, 2 + i * 2, i * 2.2 + 2.2, 4 + i * 2); grada(HORMIGON, 13.2, 14, 15, 17); for (let i = 0; i < 6; i++) grada(i % 2 ? '#c9682e' : '#d97c3c', 14 + i * 2.1, 17 + i * 2.6, 16.1 + i * 2.1, 19.6 + i * 2.6);
    for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, p = en(a, 92, 72, 1), q = en(a, 86, 66, 33); o.tubo(HORMIGON, [p, q], 0.8, 0.6).tubo(HORMIGON, [en(a, 72, 54, 14), q], 0.5); }
    for (const h of [9, 17, 25, 33]) o.lamina(HORMIGON, (u, v) => en(u * Math.PI * 2, 91 - h * 0.15 - v * 10, 71 - h * 0.15 - v * 10, h), 64, 1);
    o.lamina('#e8e6df', (u, v) => { const p = en(u * Math.PI * 2, 94 - 30 * v, 74 - 30 * v, 36 + 3 * Math.sin(v * 2)); return p; }, 72, 3);
  } },
  gulliver: { alto: 13, hace(o) {
    const piel = '#e0b48c', chaqueta = '#5f7fa8', camisa = '#ece4cf', panta = '#c9a45c', bota = '#6b4a33';
    o.disco('#d9bd86', 0, 1, 0, 45, 32).bola(piel, -34, 5, 0, 6.5, 6, 6).bola('#7a5236', -38.5, 5.2, 0, 5.5, 5.6, 6.6).bola(piel, -33, 11, 0, 1.2, 2, 1).lamina('#4a4038', (u, v) => { const a = u * Math.PI * 2, r = 3 + v * 7; return [-43 + r * 0.25 * Math.cos(a), 6 + r * Math.sin(a), r * Math.cos(a)]; }, 20, 1);
    o.bola(chaqueta, -14, 3.5, 0, 17, 7, 11.5).bola(camisa, -14, 5.5, 0, 15, 6, 5).bola(panta, 5, 3.5, 0, 9, 5.5, 9.5);
    for (const s of [-1, 1]) { o.tubo(chaqueta, [[-24, 5, s * 8], [-19, 4, s * 18], [-8, 2.5, s * 25]], 4, 2.6, 8, 8).bola(piel, -5, 2.4, s * 26.5, 3.6, 1.8, 2.8).tubo(panta, [[6, 4, s * 5], [20, 6, s * 9], [33, 2.8, s * 11]], 4.6, 3, 8, 8).bola(bota, 37, 4, s * 11.5, 4, 5, 3);
      for (let i = 0; i < 3; i++) o.lamina(['#d8453a', '#e8b43a', '#4aa0b8'][i], (u, v) => [-22 + i * 8 + v * 2.2, 8.6 * (1 - u) ** 1.3 + 1.1 + (v - 0.5) ** 2 * 2, s * (6 + u * 15)], 8, 3); }
    for (let i = 0; i < 5; i++) o.lamina(i % 2 ? '#d8453a' : '#e8b43a', (u, v) => [2 + u * 16, 9 * (1 - u) + 1.1, -5 + i * 2.2 + v * 1.8], 6, 1); for (let i = 0; i < 9; i++) naranjo(o, -40 + i * 10, i % 2 ? 31 : -31);
  } },
  paella: { alto: 25, hace(o) {
    const R = 60, H = 14; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; o.tubo('#5c6064', [[Math.cos(a) * 50, 0.9, Math.sin(a) * 50], [Math.cos(a + 0.15) * 46, H, Math.sin(a + 0.15) * 46]], 1.1, 0.9, 1, 6); }
    o.lamina('#8d9296', (u, v) => { const a = u * Math.PI * 2, r = R - 8 + v * 8; return [r * Math.cos(a), H + v * 7, r * Math.sin(a)]; }, 72, 2).lamina('#6f7478', (u, v) => [(R - 8) * v * Math.cos(u * Math.PI * 2), H, (R - 8) * v * Math.sin(u * Math.PI * 2)], 72, 1).mete(new THREE.TorusGeometry(R, 0.7, 6, 72).rotateX(Math.PI / 2).translate(0, H + 7, 0), '#b4b9bc');
    o.lamina('#dca02c', (u, v) => { const a = u * Math.PI * 2, r = v * (R - 3.4); return [r * Math.cos(a), H + 3.6 + 0.7 * Math.sin(r * 0.9 + a * 3) * Math.cos(a * 7) + 0.6 * (1 - v), r * Math.sin(a)]; }, 72, 16);
    for (const s of [-1, 1]) o.tubo('#b4b9bc', [[s * (R - 1), H + 6, -11], [s * (R + 8), H + 9, -8], [s * (R + 11), H + 9.5, 0], [s * (R + 8), H + 9, 8], [s * (R - 1), H + 6, 11]], 1.4, 1.4, 16, 6);
    for (let i = 0; i < 46; i++) { const a = azar(i) * 6.28, r = 8 + Math.sqrt(azar(i + 50)) * 42, x = r * Math.cos(a), z = r * Math.sin(a), g = azar(i + 90) * 3.1, y = H + 4.4; if (i % 3 === 0) o.tubo('#4d8a35', [[x - 5 * Math.cos(g), y + 0.5, z - 5 * Math.sin(g)], [x, y + 1, z], [x + 5 * Math.cos(g + 0.4), y + 0.5, z + 5 * Math.sin(g + 0.4)]], 0.9, 0.7, 5, 6); else if (i % 3 === 1) o.bola('#ece0b8', x, y + 0.3, z, 3.2, 1.2, 2, g, 10); else o.bola(i % 2 ? '#a5602c' : '#b87a42', x, y + 0.5, z, 4.6, 2.4, 3.2, g, 10); }
    o.tubo('#3f6a3a', [[-6, H + 6, -2], [2, H + 7, 1], [10, H + 6, 0]], 0.6, 0.3); for (let i = 0; i < 14; i++) o.tubo('#4f7d46', [[-5 + i, H + 6.5, 0], [-6 + i * 1.05, H + 7.5, i % 2 ? 2 : -2]], 0.25, 0.1);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.28; o.caja('#b5533a', 26 * Math.cos(a), 0.9, 26 * Math.sin(a), 3, 1, 1.4, -a); }
  } },
  bioparc: { alto: 22, hace(o) {
    o.disco('#c9a86a', 0, 1, 0, 107, 61).disco(AGUA, -20, 1.15, 12, 34, 16).disco(AGUA, 62, 1.15, -22, 18, 11); for (let i = 0; i < 26; i++) { const x = -96 + i * 7.7, s = i % 2 ? 1 : -1; o.bola(i % 3 ? '#b98a5a' : '#a67748', x, 2, s * (50 * Math.sqrt(Math.max(0.05, 1 - (x / 110) ** 2)) + azar(i) * 5), 7 + azar(i + 3) * 6, 5 + azar(i + 7) * 12, 6 + azar(i + 5) * 3, azar(i) * 3, 7); }
    for (const [x, z] of [[-70, -12], [10, -26], [38, 22], [82, 8], [-46, 38]]) { o.tubo('#9b7a5c', [[x, 0.8, z], [x, 9, z], [x, 13, z]], 3.6, 2.4, 4, 8); for (let k = 0; k < 7; k++) { const a = k * 0.9; o.tubo('#9b7a5c', [[x, 12, z], [x + 4 * Math.cos(a), 16, z + 4 * Math.sin(a)], [x + 7 * Math.cos(a), 17.5, z + 7 * Math.sin(a)]], 0.9, 0.3, 4).bola(VERDE, x + 7 * Math.cos(a), 18.4, z + 7 * Math.sin(a), 2.8, 1.5, 2.8, 0, 7); } }
    const pata = (x, z, h, c, w) => { for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) o.tubo(c, [[x + a * w, 1, z + b * w * 0.4], [x + a * w, 1 + h, z + b * w * 0.4]], 0.22 * w, 0.26 * w); };
    for (const [x, z, s] of [[-2, -20, 1], [6, -12, -1], [-58, 6, 1], [30, -34, -1]]) { pata(x, z, 3, '#d9a94e', 1); o.bola('#d9a94e', x, 4.7, z, 1.9, 1.1, 0.9, 0, 8).tubo('#c98f3a', [[x + s * 1.4, 5, z], [x + s * 2.8, 8.8, z]], 0.5, 0.3).bola('#d9a94e', x + s * 3.3, 9, z, 0.9, 0.4, 0.4, 0, 6); }
    for (const [x, z, s] of [[48, 2, 1], [54, 9, 1], [-84, 10, -1]]) { pata(x, z, 2, '#8d8780', 1.5); o.bola('#8d8780', x, 4.4, z, 3.3, 2.3, 1.9, 0, 9).bola('#857f78', x + s * 3.6, 5, z, 1.5, 1.6, 1.4, 0, 8).tubo('#857f78', [[x + s * 4.8, 4.8, z], [x + s * 5.8, 3, z], [x + s * 5.9, 1.4, z]], 0.5, 0.25, 5); }
    for (const [x, z] of [[-32, -36], [74, 30], [-90, -8]]) o.mete(new THREE.CylinderGeometry(4, 4, 4, 12).translate(x, 3, z), '#d6b98a').mete(new THREE.ConeGeometry(6.2, 6, 12).translate(x, 8, z), '#b0935a');
  } },
};
const ORDEN = { artes: ['ojo', 'museu', 'oceano', 'opera'] };

function grua(o, x, z, h, g) {
  const c = '#e0a92e', [dx, dz] = [Math.cos(g), Math.sin(g)]; for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) o.tubo(c, [[x + a, 0.8, z + b], [x + a, h, z + b]], 0.16, 0.16, 1, 3);
  for (let y = 3; y < h; y += 4) o.tubo(c, [[x - 1, y, z - 1], [x + 1, y + 3, z + 1]], 0.1, 0.1, 1, 3).tubo(c, [[x + 1, y, z - 1], [x - 1, y + 3, z + 1]], 0.1, 0.1, 1, 3);
  o.tubo(c, [[x - dx * 11, h, z - dz * 11], [x + dx * 38, h, z + dz * 38]], 0.55, 0.4, 1, 4).tubo('#4a4a48', [[x, h + 6, z], [x + dx * 30, h + 0.5, z + dz * 30]], 0.09, 0.09, 1, 3).tubo('#4a4a48', [[x, h + 6, z], [x - dx * 10, h + 0.5, z - dz * 10]], 0.09, 0.09, 1, 3).tubo(c, [[x, h, z], [x, h + 6, z]], 0.4, 0.2)
    .caja('#8a8a84', x - dx * 10, h - 3, z - dz * 10, 2.4, 2.6, 2.4).tubo('#3a3a38', [[x + dx * 26, h, z + dz * 26], [x + dx * 26, h * 0.45, z + dz * 26]], 0.08, 0.08, 1, 3);
}

/** La malla de una parte: el suelo, lo que ya está en pie y, si falta, pilares, valla y grúas. */
export function modelo(pieza, a, b, t, mat, quieta) {
  const g = new THREE.Group(), D = PIEZAS[pieza], base = new Obra(), o = new Obra();
  base.caja(t < 1 ? '#b79f78' : PLAZA, 0, 0.35, 0, a, 0.5, b); D.hace(o); g.add(base.malla(mat));
  if (t >= 1) { g.add(o.malla(mat)); return g; }
  const alto = D.alto * t; if (t > 0.02) g.add(o.malla(mat, alto)); const w = new Obra();
  if (pieza !== 'estadi') for (let x = -a * 0.36; x <= a * 0.37; x += 15) for (let z = -b * 0.3; z <= b * 0.31; z += 15) if ((x / (a * 0.4)) ** 2 + (z / (b * 0.36)) ** 2 < 1) { const h = Math.max(2, Math.min(alto + 3 + azar(x + z) * 4, D.alto * 0.9)); w.caja(HORMIGON, x, 0.8, z, 1, h, 1); for (const s of [-0.3, 0.3]) w.tubo('#8a5a3a', [[x + s, h, z + s], [x + s, h + 2.2, z + s]], 0.07, 0.07, 1, 3); }
  for (const [n, z] of [[Math.floor(a / 6), -b / 2 + 0.6], [Math.floor(a / 6), b / 2 - 0.6]]) for (let i = 0; i < n; i++) w.caja(i % 2 ? '#c9c4b6' : '#7f98a5', -a / 2 + 3 + i * 6, 0.8, z, 5.8, 2.2, 0.15);
  for (const x of [-a / 2 + 0.6, a / 2 - 0.6]) for (let i = 0; i < Math.floor(b / 6); i++) w.caja(i % 2 ? '#c9c4b6' : '#7f98a5', x, 0.8, -b / 2 + 3 + i * 6, 0.15, 2.2, 5.8);
  grua(w, a * 0.42, -b * 0.36, D.alto + 16, quieta ? 0.6 : 2.4); if (a > 120) grua(w, -a * 0.4, b * 0.38, D.alto + 24, quieta ? 0.6 : -0.7);
  for (let i = 0; i < 9; i++) w.caja(i % 3 ? '#a8a192' : '#c58f4e', a * 0.42 - i * 2.6, 0.8, b * 0.42, 2, 1 + azar(i) * 1.6, 3);
  if (quieta) for (let i = 0; i < 40; i++) w.bola('#7d8a45', (azar(i) - 0.5) * a * 0.9, 0.9, (azar(i + 40) - 0.5) * b * 0.9, 0.9, 1 + azar(i) * 1.4, 0.9, 0, 5);
  g.add(w.malla(mat)); return g;
}

export class Grandes {
  constructor(mapa) { this.mapa = mapa; this.grupo = new THREE.Group(); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.55, metalness: 0.04 }); this.hechas = {}; }
  estado(P) {
    const O = P.grandes?.obras ?? {}; for (const k in this.hechas) if (!O[k]) this.quita(k);
    for (const [k, o] of Object.entries(O)) {
      const n = GRANDES[k].partes.length, paso = o.hecho >= 1 ? 1 : Math.floor(o.hecho * n * 12) / (n * 12), sello = `${paso}/${o.quieta}`; if (this.hechas[k]?.sello === sello) continue; this.quita(k);
      const g = new THREE.Group(); for (const q of sitioDe(this.mapa, k)) { const i = Math.max(0, ORDEN[k]?.indexOf(q.pieza) ?? 0), t = Math.max(0, Math.min(1, paso * n - i)), m = modelo(q.pieza, q.a, q.b, paso >= 1 ? 1 : Math.min(t, t >= 1 ? 1 : 0.95), this.mat, o.quieta); m.position.copy(aMundo(q.x, q.y, -HONDO)); m.rotation.y = q.r; g.add(m); }
      this.hechas[k] = { sello, g }; this.grupo.add(g);
    }
  }
  quita(k) { const h = this.hechas[k]; if (!h) return; this.grupo.remove(h.g); h.g.traverse((m) => m.geometry?.dispose()); delete this.hechas[k]; }
}
