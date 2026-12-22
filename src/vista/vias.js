// Trenes, tranvías, bocas de metro, estaciones y aeropuerto: todo lo que se mueve por un camino fijo.
import * as THREE from 'three';
import { conDetalle } from './detalle.js';
import { Piezas } from './geometria.js';
import { COLOR_LINEA } from './calles.js';
import { AEROPUERTO, ANCHO_VIA, ESTACIONES, VIAS } from '../simulacion/vias.js';
import { rutaLinea } from '../simulacion/trafico.js';

const CARRIL = 2.6; // del eje de la vía doble al centro de cada vía
/** Esquinas suavizadas y puntos cada pocos metros, para que el tren no gire de golpe. */
function curva(pts, r = 90) {
  const l = [pts[0]];
  for (let i = 1; i + 1 < pts.length; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], A = Math.hypot(a[0] - b[0], a[1] - b[1]), C = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, A * 0.45, C * 0.45), p = [b[0] + ((a[0] - b[0]) / A) * k, b[1] + ((a[1] - b[1]) / A) * k], q = [b[0] + ((c[0] - b[0]) / C) * k, b[1] + ((c[1] - b[1]) / C) * k];
    for (let j = 0; j <= 6; j++) { const t = j / 6, u = 1 - t; l.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); }
  }
  l.push(pts.at(-1)); return l;
}
class Camino {
  constructor(l) { this.l = l; this.s = [0]; for (let i = 1; i < l.length; i++) this.s.push(this.s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); this.largo = this.s.at(-1); }
  /** Punto y dirección a d metros del principio. */
  en(d) { const { l, s } = this; d = Math.max(0, Math.min(this.largo - 0.01, d)); let a = 0, b = s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (s[m] <= d) a = m; else b = m; } const t = (d - s[a]) / (s[a + 1] - s[a]), g = Math.atan2(l[a + 1][1] - l[a][1], l[a + 1][0] - l[a][0]); return [l[a][0] + (l[a + 1][0] - l[a][0]) * t, l[a][1] + (l[a + 1][1] - l[a][1]) * t, g]; }
}

const orto = (s, x, y, r) => { const c = Math.cos(r), q = Math.sin(r), en = (u, v) => [x + u * c - v * q, y + u * q + v * c]; return { caja(u0, v0, u1, v1, h0, h1, color, techo) { const p = [en(u0, v0), en(u1, v0), en(u1, v1), en(u0, v1)]; s.tinte(color).paredes([p], h0, h1); s.tinte(techo ?? color).tapa([p], h1); }, en }; };

function raya(s, l, d, m, h, color) { // tira a una distancia fija del eje
  s.tinte(color);
  for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue; const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, P = (p, k) => [p[0] + nx * k, p[1] + ny * k, h]; s.cuadro(P(a, d - m), P(b, d - m), P(b, d + m), P(a, d + m), [0, 0, 1]); }
}

function vagon(largo, ancho, color, franja, ventanas) {
  const s = new Piezas(), o = orto(s, 0, 0, 0), a = largo / 2, b = ancho / 2;
  o.caja(-a + 1, -b + 0.3, a - 1, b - 0.3, 0.3, 0.9, '#24262a'); o.caja(-a, -b, a, b, 0.9, 1.9, color); o.caja(-a + 0.02, -b + 0.02, a - 0.02, b - 0.02, 1.9, 2.8, ventanas); o.caja(-a, -b, a, b, 2.8, 3.5, franja, '#c9c6ba'); return s;
}
const mercancias = () => { const s = new Piezas(), o = orto(s, 0, 0, 0); o.caja(-5.6, -1.1, 5.6, 1.1, 0.3, 1, '#26282b'); o.caja(-5.4, -1.3, 5.4, 1.3, 1, 3.3, '#ffffff', '#d8d2c2'); return s; };
const locomotora = () => { const s = new Piezas(), o = orto(s, 0, 0, 0); o.caja(-7, -1.4, 7, 1.4, 0.4, 1.1, '#1f2226'); o.caja(-6.8, -1.3, 4.6, 1.3, 1.1, 3.3, '#2f6b4a', '#23513a'); o.caja(4.6, -1.35, 6.8, 1.35, 1.1, 2.3, '#e0b83a'); o.caja(4.6, -1.3, 6.2, 1.3, 2.3, 3.5, '#93a8b0', '#2f6b4a'); return s; };
function avion() {
  const s = new Piezas(); { const pon = s.cuadro.bind(s); s.cuadro = (a, b, c, d, n) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), k = (u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2]; return k < 0 ? pon(d, c, b, a, n) : pon(a, b, c, d, n); }; } // la cara buena, siempre hacia fuera
  const n = 10, c = (x, r, h) => Array.from({ length: n }, (_, i) => [x, r * Math.cos((i / n) * 6.283), h + r * Math.sin((i / n) * 6.283)]), aros = [c(17, 0.3, 3.2), c(14, 1.5, 3.4), c(10, 1.9, 3.5), c(-9, 1.9, 3.5), c(-17, 0.5, 4.4)];
  for (let k = 0; k + 1 < aros.length; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = ((i + 0.5) / n) * 6.283; s.tinte(Math.sin(a) > 0.1 && Math.sin(a) < 0.5 ? '#6d8a99' : '#f4f3ee').cuadro(aros[k][i], aros[k][j], aros[k + 1][j], aros[k + 1][i], [0, Math.cos(a), Math.sin(a)]); }
  for (const q of [-1, 1]) { s.tinte('#d5d6d2'); for (const h of [2.7, 3]) s.cuadro([4, q * 1.6, h], [-1, q * 16, h + 0.6], [-4, q * 16, h + 0.6], [-3, q * 1.6, h], [0, 0, h > 2.8 ? 1 : -1]); s.cuadro([-14, q * 0.4, 4.6], [-17, q * 6, 4.9], [-18.5, q * 6, 4.9], [-17, q * 0.4, 4.6], [0, 0, 1]); s.tinte('#c0452c'); s.cuadro([-12.5, q * 0.12, 5], [-17, q * 0.12, 9.6], [-18.8, q * 0.12, 9.6], [-17, q * 0.12, 5], [0, q, 0]); orto(s, 1, q * 6, 0).caja(-1.6, -0.7, 1.6, 0.7, 1.4, 2.7, '#a9acac'); }
  return s;
}

export class Transportes {
  constructor(matSuelo) {
    this.grupo = new THREE.Group(); this.fijo = null; this.sello = ''; this.t = 0;
    this.suelo = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'calle');
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const crea = (s, n) => { const m = new THREE.InstancedMesh(s.malla(this.mat).geometry, this.mat, n); m.count = 0; m.frustumCulled = false; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); return m; };
    this.m = { loco: crea(locomotora(), 12), vagon: crea(mercancias(), 90), coche: crea(vagon(16, 2.7, '#2f5d86', '#e9e4d4', '#33424c'), 60), tranvia: crea(vagon(11, 2.4, '#f2efe6', '#c8342b', '#3b4a54'), 90), avion: crea(avion(), 5) };
    this.trenes = []; this.tranvias = [];
  }

  /** Vías, estaciones, raíles, bocas y pista. Solo se rehace cuando cambia algo. */
  estado(P) {
    const h = P.hechos, lineas = P.lineas.map((l) => `${l.tipo ?? ''}${l.paradas.join('.')}x${l.buses}`).join('|'), sello = `${h.filter((k) => VIAS[k] || ['aeropuerto', 'internacional', 'viajeros'].includes(k)).join()}/${lineas}/${lineas.match(/metro|tranvia/) ? P.red.cambio : 0}/${P.enCurso && (VIAS[P.enCurso.id] || P.enCurso.id === 'aeropuerto') ? P.enCurso.id : ''}`;
    if (sello === this.sello) return false; this.sello = sello;
    if (this.fijo) { this.grupo.remove(this.fijo); this.fijo.geometry.dispose(); }
    const s = new Piezas(), { red } = P; this.trenes = []; this.tranvias = [];
    this.caminos = {};
    for (const [k, pts] of Object.entries(VIAS)) {
      const obra = P.enCurso?.id === k; if (!h.includes(k) && !obra) continue;
      const l = curva(pts), c = new Camino(l), M = ANCHO_VIA / 2; this.caminos[k] = c;
      raya(s, l, 0, M, 0.33, obra ? '#b59a6c' : '#8d8577'); if (obra) continue;
      for (let i = 1; i < l.length; i++) { // sobre el cauce, un puente
        const n = Math.ceil(Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]) / 12); let a = null;
        for (let j = 0; j <= n; j++) { const p = [l[i - 1][0] + ((l[i][0] - l[i - 1][0]) * j) / n, l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * j) / n], hondo = red.base[red.celda(...p)] === 5 || red.que?.(...p) === 5; if (hondo && !a) a = p; if (a && (!hondo || j === n)) { const g = Math.atan2(p[1] - a[1], p[0] - a[0]), L = Math.hypot(p[0] - a[0], p[1] - a[1]) + 24, o = orto(s, (a[0] + p[0]) / 2, (a[1] + p[1]) / 2, g); for (const q of [-1, 1]) o.caja(-L / 2, q * M - 0.4, L / 2, q * M + 0.4, -1.4, 1.5, '#8a4b33'); for (let u = -L / 2 + 14; u < L / 2 - 10; u += 24) o.caja(u - 1.5, -M, u + 1.5, M, -6, 0.2, '#c9b791'); a = null; } }
      }
      for (let d = 1; d < c.largo; d += 2.4) { const [x, y, g] = c.en(d), nx = -Math.sin(g), ny = Math.cos(g), ux = Math.cos(g) * 0.32, uy = Math.sin(g) * 0.32; s.tinte('#5a4a3a'); for (const q of [-CARRIL, CARRIL]) { const A = [x + nx * (q - 1.3), y + ny * (q - 1.3)], B = [x + nx * (q + 1.3), y + ny * (q + 1.3)]; s.cuadro([A[0] - ux, A[1] - uy, 0.4], [A[0] + ux, A[1] + uy, 0.4], [B[0] + ux, B[1] + uy, 0.4], [B[0] - ux, B[1] - uy, 0.4], [0, 0, 1]); } }
      for (const q of [-CARRIL, CARRIL]) for (const w of [-0.8, 0.8]) raya(s, l, q + w, 0.09, 0.52, '#d9d9d6');
      for (const [x, y, g] of ESTACIONES[k] ?? []) this.estacion(s, x, y, (g * Math.PI) / 180, k === 'trengrau' && y > -400);
      const n = k === 'trengrau' ? 1 : 2; for (let i = 0; i < n; i++) this.trenes.push({ c, d: (c.largo * i) / n, sentido: i % 2 ? -1 : 1, carga: !h.includes('viajeros') || i % 2 === 0, espera: 0, n: k.length + i });
      if (h.includes('viajeros') && n === 1) this.trenes.push({ c, d: c.largo * 0.6, sentido: -1, carga: false, espera: 0, n: 9 });
    }
    P.lineas.forEach((l, i) => {
      if (l.tipo === 'tranvia') {
        const r = rutaLinea(P, l).map((n) => red.nodos.get(n)); if (r.length < 2) return;
        const pts = curva(r.map((n) => [n.x, n.y]), 14), c = new Camino(pts);
        for (const q of [-1.7, 1.7]) { raya(s, pts, q, 1.25, 0.37, '#a7a294'); for (const w of [-0.7, 0.7]) raya(s, pts, q + w, 0.12, 0.42, '#5d6063'); }
        for (let k = 0; k < Math.min(8, l.buses * 2); k++) this.tranvias.push({ c, d: (c.largo * k) / Math.max(1, l.buses * 2), sentido: k % 2 ? -1 : 1, espera: 0, color: COLOR_LINEA[i % COLOR_LINEA.length] });
      }
      if (l.tipo) for (const n of l.paradas) { const o = red.nodos.get(n); if (o) this.parada(s, o, l.tipo, COLOR_LINEA[i % COLOR_LINEA.length], red); }
    });
    if (h.includes('aeropuerto') || P.enCurso?.id === 'aeropuerto') this.pista(s, h);
    this.conAviones = h.includes('aeropuerto') ? (h.includes('internacional') ? 4 : 1) : 0;
    this.fijo = s.pos.length ? s.malla(this.suelo) : null; if (this.fijo) { this.fijo.receiveShadow = this.fijo.castShadow = true; this.grupo.add(this.fijo); }
    return true;
  }

  estacion(s, x, y, r, grande) {
    const o = orto(s, x, y, r), L = grande ? 34 : 22; // fachada clara con banda de azulejo naranja, y andenes con marquesina
    o.caja(-L, 8, L, 22, 0, 9, '#ead9b4', '#b9643f'); o.caja(-L - 0.1, 7.9, L + 0.1, 22.1, 7.2, 8.2, '#d9822b'); o.caja(-7, 6.8, 7, 23, 0, 14, '#f1e4c6', '#b9643f'); o.caja(-4, 6.6, 4, 6.8, 9, 12, '#3f7d94');
    for (const q of [-7, 7]) { o.caja(q - 2, 6.6, q + 2, 8, 14, 17.5, '#f1e4c6', '#d9822b'); }
    for (let u = -L + 5; u < L; u += 7) if (Math.abs(u) > 8) o.caja(u - 1.4, 7.7, u + 1.4, 8, 1.5, 5.6, '#4b5a5c');
    for (const v of [6.6, -8.6]) { o.caja(-L - 14, v - 1.8, L + 14, v + 1.8, 0, 1, '#cfc4ab'); o.caja(-L, v - 2, L, v + 2, 5.2, 5.6, '#6e4b38'); for (let u = -L + 2; u <= L; u += 10) o.caja(u - 0.2, v - 0.2, u + 0.2, v + 0.2, 1, 5.2, '#3b4644'); }
  }

  parada(s, n, tipo, color, red) {
    const t = red.tramos.get(n.tramos[0]); if (!t) return;
    const q = red.nodos.get(t.a === n.id ? t.b : t.a), r = Math.atan2(q.y - n.y, q.x - n.x), m = Math.max(...n.tramos.map((i) => [2.5, 4, 8, 14, 3.2][red.tramos.get(i).tipo] ?? 5)), o = orto(s, n.x, n.y, r);
    if (tipo === 'metro') { const u = m + 9, v = m + 2.5; o.caja(u - 4, v - 1.6, u + 4, v + 1.6, 0.1, 0.3, '#2a2c2f'); for (const k of [-1.7, 1.7]) o.caja(u - 4, v + k - 0.15, u + 4, v + k + 0.15, 0.3, 1.5, color); o.caja(u - 4.2, v - 1.8, u - 3.9, v + 1.8, 0.3, 1.5, color); o.caja(u + 4.4, v - 0.2, u + 4.8, v + 0.2, 0, 5, '#3a3d40'); o.caja(u + 3.4, v - 0.3, u + 5.8, v + 0.3, 5, 7.2, '#ffffff'); o.caja(u + 3.8, v - 0.35, u + 5.4, v + 0.35, 5.5, 6.7, color); return; }
    const u = m + 14; for (const v of [-m + 1.4, m - 1.4]) { o.caja(u - 9, v - 1.1, u + 9, v + 1.1, 0.2, 0.7, '#d8d2c2'); o.caja(u - 4, v - 1.1, u + 4, v + 1.1, 3.6, 3.8, color); for (const k of [-3.6, 3.6]) o.caja(u + k - 0.12, v - 0.12, u + k + 0.12, v + 0.12, 0.7, 3.6, '#4a4f52'); }
  }

  pista(s, h) {
    const { x, y, r } = AEROPUERTO, o = orto(s, x, y, r), gris = h.includes('aeropuerto') ? '#6b6d70' : '#b59a6c', plano = (u0, v0, u1, v1, z, c) => s.tinte(c).tapa([[o.en(u0, v0), o.en(u1, v0), o.en(u1, v1), o.en(u0, v1)]], z);
    plano(-820, -90, 820, 240, 0.12, '#9aa460'); plano(-780, -24, 780, 24, 0.24, gris); plano(-500, 64, 520, 82, 0.24, gris); for (const u of [-480, 0, 500]) plano(u - 10, 24, u + 10, 64, 0.23, gris); plano(-130, 82, 200, 160, 0.24, gris);
    if (!h.includes('aeropuerto')) return;
    for (let u = -740; u < 740; u += 46) plano(u, -0.8, u + 24, 0.8, 0.3, '#f2f0e8'); for (const e of [-1, 1]) for (let v = -18; v <= 18; v += 6) plano(e * 770 - 14, v - 1.2, e * 770 + 14, v + 1.2, 0.3, '#f2f0e8');
    const L = h.includes('internacional') ? 130 : 46; o.caja(-L + 40, 162, L + 40, 192, 0, 11, '#e6ddca', '#a9a69b'); o.caja(-L + 40.5, 161.6, L + 39.5, 162, 3, 9.5, '#4d6f80'); o.caja(-L + 20, 176, -L + 28, 184, 0, 30, '#efe8d8'); o.caja(-L + 17, 173, -L + 31, 187, 30, 35, '#42616f', '#d9d2c0');
    for (const u of [230, 290]) { o.caja(u, 100, u + 48, 150, 0, 15, '#b9bcb6', '#8d9a9c'); }
  }

  mover(dt, distancia) {
    this.grupo.visible = distancia < 5000; this.t += dt;
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), n = { loco: 0, vagon: 0, coche: 0, tranvia: 0, avion: 0 }, C = this.color ??= new THREE.Color(), tam = Math.min(1.9, 1 + distancia / 1900);
    const pon = (k, x, y, h, g, color = '#ffffff', giro) => { const m = this.m[k], i = n[k]; if (i >= m.instanceMatrix.count) return; q.setFromAxisAngle(Y, g); if (giro) q.multiply(giro); m.setMatrixAt(i, M4.compose(v.set(x, h, -y), q, e.setScalar(tam))); m.setColorAt(i, C.set(color)); n[k]++; };
    const COL = ['#8a4b33', '#a08a5a', '#5d6b73', '#7b6a4c', '#94613a'], avanza = (t, vel, largo, parada) => { if (t.espera > 0) { t.espera -= dt; return; } t.d += vel * t.sentido * dt; if (t.d > t.c.largo - 4) { t.d = t.c.largo - 4; t.sentido = -1; t.espera = parada; } else if (t.d < 4) { t.d = 4; t.sentido = 1; t.espera = parada; } };
    for (const t of this.trenes) {
      avanza(t, 20, 0, 6); const lado = CARRIL * -t.sentido, piezas = t.carga ? 9 : 6, L = (t.carga ? 12.2 : 16.8) * tam;
      for (let k = 0; k < piezas; k++) { const d = t.d - t.sentido * k * L; if (d < 2 || d > t.c.largo - 2) continue; const [x, y, g] = t.c.en(d), nx = -Math.sin(g) * lado, ny = Math.cos(g) * lado, G = g + (t.sentido < 0 ? Math.PI : 0); pon(k ? (t.carga ? 'vagon' : 'coche') : 'loco', x + nx, y + ny, 0.5, G, k && t.carga ? COL[(k * 3 + t.n) % 5] : undefined); }
    }
    for (const t of this.tranvias) { avanza(t, 9, 0, 4); for (let k = 0; k < 3; k++) { const d = t.d - t.sentido * k * 11.4 * tam; if (d < 1 || d > t.c.largo - 1) continue; const [x, y, g] = t.c.en(d), l = 1.7 * -t.sentido; pon('tranvia', x - Math.sin(g) * l, y + Math.cos(g) * l, 0.4, g + (t.sentido < 0 ? Math.PI : 0)); } }
    const A = AEROPUERTO, ca = Math.cos(A.r), sa = Math.sin(A.r);
    for (let i = 0; i < this.conAviones; i++) { // aterriza, rueda y despega: un ciclo de 90 segundos
      const f = ((this.t + i * 23) % 92) / 92, u = f < 0.42 ? -5200 + (f / 0.42) * 4600 : f < 0.58 ? -600 + ((f - 0.42) / 0.16) * 900 : 300 + ((f - 0.58) / 0.42) ** 1.4 * 6200, h = f < 0.42 ? (0.42 - f) / 0.42 * 720 : f < 0.62 ? 0 : ((f - 0.62) / 0.38) ** 1.3 * 900, z = f > 0.45 && f < 0.62 ? 0 : 1;
      this.eje ??= new THREE.Vector3(0, 0, 1); pon('avion', A.x + u * ca, A.y + u * sa, h, A.r, '#ffffff', z && (this.gq ??= new THREE.Quaternion()).setFromAxisAngle(this.eje, f < 0.42 ? 0.05 : 0.16));
    }
    for (const [k, m] of Object.entries(this.m)) { m.count = n[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
}
