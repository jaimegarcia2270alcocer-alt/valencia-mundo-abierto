// Trenes, tranvías, bocas de metro, estaciones y aeropuerto: todo lo que se mueve por un camino fijo.
import { Carteles } from './salidas.js';
import { TIPOS } from '../simulacion/red.js';
import * as THREE from 'three';
import { conDetalle } from './detalle.js';
import { Piezas } from './geometria.js';
import { COLOR_LINEA } from './calles.js';
import { Camino, curva, orto } from './trazos.js';
import { Aeropuerto } from './aeropuerto.js';
import { Puerto } from './puerto.js';
import { frena, Pasos } from './pasos.js';
import { ANCHO_VIA, VIAS } from '../simulacion/vias.js';
import { PARKING, viasDe } from '../simulacion/sitios.js';
import { rutaLinea } from '../simulacion/trafico.js';

const CARRIL = 2.6; // del eje de la vía doble al centro de cada vía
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
export class Transportes {
  constructor(modelos) {
    this.grupo = new THREE.Group(); this.aeropuerto = new Aeropuerto(modelos); this.puerto = new Puerto(modelos); this.carteles = new Carteles(); this.grupo.add(this.aeropuerto.grupo, this.puerto.grupo, this.carteles.grupo); this.fijo = null; this.sello = ''; this.t = 0;
    this.suelo = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'calle');
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const crea = (s, n) => { const m = new THREE.InstancedMesh(s.malla(this.mat).geometry, this.mat, n); m.count = 0; m.frustumCulled = false; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); return m; };
    this.m = { loco: crea(locomotora(), 12), vagon: crea(mercancias(), 90), coche: crea(vagon(16, 2.7, '#2f5d86', '#e9e4d4', '#33424c'), 60), tranvia: crea(vagon(11, 2.4, '#f2efe6', '#c8342b', '#3b4a54'), 90) };
    this.trenes = []; this.tranvias = []; this.pasos = new Pasos(); this.grupo.add(this.pasos.grupo);
  }

  /** Vías, estaciones, raíles, bocas y pista. Solo se rehace cuando cambia algo. */
  estado(P) {
    this.aeropuerto.estado(P); this.puerto.estado(P); this.carteles.estado(P);
    const h = P.hechos, lineas = P.lineas.map((l) => `${l.tipo ?? ''}${l.paradas.join('.')}x${l.buses}`).join('|'), sello = `${h.filter((k) => VIAS[k] || k === 'viajeros').join()}/${lineas}/${lineas.match(/metro|tranvia/) || h.some((k) => VIAS[k]) ? P.red.cambio : 0}/${P.enCurso && (VIAS[P.enCurso.id]) ? P.enCurso.id : ''}/${JSON.stringify(P.sitios ?? {})}`;
    if (sello === this.sello) return false; this.sello = sello;
    if (this.fijo) { this.grupo.remove(this.fijo); this.fijo.geometry.dispose(); }
    const s = new Piezas(), { red } = P; const antes = new Map(this.trenes.map((t) => [t.id, t])); this.trenes = []; this.tranvias = [];
    this.caminos = {}; this.sitios = []; // bocas y paradas: ahí no va un árbol
    for (const [k, pts] of Object.entries(viasDe(P))) {
      const obra = P.enCurso?.id === k; if (!h.includes(k) && !obra) continue;
      const l = curva(pts), c = new Camino(l), M = ANCHO_VIA / 2; this.caminos[k] = c;
      raya(s, l, 0, M, 0.18, obra ? '#b59a6c' : '#8d8577'); if (obra) continue;
      for (let i = 1; i < l.length; i++) { // sobre el cauce, un puente
        const n = Math.ceil(Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]) / 12); let a = null;
        for (let j = 0; j <= n; j++) { const p = [l[i - 1][0] + ((l[i][0] - l[i - 1][0]) * j) / n, l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * j) / n], hondo = red.base[red.celda(...p)] === 5 || red.que?.(...p) === 5; if (hondo && !a) a = p; if (a && (!hondo || j === n)) { const g = Math.atan2(p[1] - a[1], p[0] - a[0]), L = Math.hypot(p[0] - a[0], p[1] - a[1]) + Math.min(24, 2 + Math.hypot(p[0] - a[0], p[1] - a[1]) * 0.15), o = orto(s, (a[0] + p[0]) / 2, (a[1] + p[1]) / 2, g); for (const q of [-1, 1]) o.caja(-L / 2, q * M - 0.4, L / 2, q * M + 0.4, -1.4, 1.5, '#8a4b33'); for (let u = -L / 2 + 14; u < L / 2 - 10; u += 24) o.caja(u - 1.5, -M, u + 1.5, M, -6, 0.2, '#c9b791'); a = null; } }
      }
      for (let d = 1; d < c.largo; d += 2.4) { const [x, y, g] = c.en(d), nx = -Math.sin(g), ny = Math.cos(g), ux = Math.cos(g) * 0.32, uy = Math.sin(g) * 0.32; s.tinte('#5a4a3a'); for (const q of [-CARRIL, CARRIL]) { const A = [x + nx * (q - 1.3), y + ny * (q - 1.3)], B = [x + nx * (q + 1.3), y + ny * (q + 1.3)]; s.cuadro([A[0] - ux, A[1] - uy, 0.21], [A[0] + ux, A[1] + uy, 0.21], [B[0] + ux, B[1] + uy, 0.21], [B[0] - ux, B[1] - uy, 0.21], [0, 0, 1]); } }
      for (const q of [-CARRIL, CARRIL]) for (const w of [-0.8, 0.8]) raya(s, l, q + w, 0.09, 0.37, '#d9d9d6');
      for (const [x, y, g, L] of P.estaciones[k] ?? []) this.estacion(s, x, y, g, L);
      const n = k === 'trengrau' ? 1 : 2; for (let i = 0; i < n; i++) this.trenes.push({ id: `${k}${i}`, k, cola: 0, c, d: (c.largo * i) / n, sentido: i % 2 ? -1 : 1, carga: !h.includes('viajeros') || i % 2 === 0, espera: 0, n: k.length + i });
      if (h.includes('viajeros') && n === 1) this.trenes.push({ id: `${k}v`, k, cola: 0, c, d: c.largo * 0.6, sentido: -1, carga: false, espera: 0, n: 9 });
    }
    for (const q of P.sitios?.parking ?? []) this.parking(s, q);
    for (const t of this.trenes) { const o = antes.get(t.id); if (o) Object.assign(t, { d: o.d, sentido: o.sentido, espera: o.espera }); } // al tocar una calle los trenes no vuelven al principio
    this.pasos.dibujar(P, s);
    P.lineas.forEach((l, i) => {
      if (l.tipo === 'tranvia') {
        const r = rutaLinea(P, l).map((n) => red.nodos.get(n)); if (r.length < 2) return;
        const pts = curva(r.map((n) => [n.x, n.y]), 14), c = new Camino(pts);
        for (const q of [-1.7, 1.7]) { raya(s, pts, q, 1.25, 0.37, '#a7a294'); for (const w of [-0.7, 0.7]) raya(s, pts, q + w, 0.12, 0.42, '#5d6063'); }
        for (let k = 0; k < Math.min(8, l.buses * 2); k++) this.tranvias.push({ c, d: (c.largo * k) / Math.max(1, l.buses * 2), sentido: k % 2 ? -1 : 1, espera: 0, color: COLOR_LINEA[i % COLOR_LINEA.length] });
      }
      if (l.tipo) for (const n of l.paradas) { const o = red.nodos.get(n); if (o) this.parada(s, o, l.tipo, COLOR_LINEA[i % COLOR_LINEA.length], red); }
    });
    this.fijo = s.pos.length ? s.malla(this.suelo) : null; if (this.fijo) { this.fijo.receiveShadow = this.fijo.castShadow = true; this.grupo.add(this.fijo); }
    return true;
  }

  /** Aparcamiento de trabajadores: coches en filas, farolas, seto y la parada del autobús de empresa. */
  parking(s, q) {
    const o = orto(s, q.x, q.y, q.r), A = PARKING.ancho / 2, B = PARKING.fondo / 2, plano = (u0, v0, u1, v1, z, c) => s.tinte(c).tapa([[o.en(u0, v0), o.en(u1, v0), o.en(u1, v1), o.en(u0, v1)]], z);
    plano(-A, -B, A, B, 0.2, '#cfc8b8'); this.aeropuerto.coches(s, o, -A + 2, A - 2, -B + 5, B - 2); plano(-5, -B - 7, 5, -B + 6, 0.24, '#5e6062'); // la entrada desde la calle
    for (const [a, b, c, d] of [[-A, B - 1.1, A, B], [-A, -B, -A + 1, B], [A - 1, -B, A, B], [-A, -B, -7, -B + 1], [7, -B, A, -B + 1]]) o.caja(a, b, c, d, 0.2, 1.1, '#4f7a3a', '#5f8f45');
    for (const u of [-A / 2, A / 2]) { o.caja(u - 0.14, -0.14, u + 0.14, 0.14, 0, 8, '#6b7074'); o.caja(u - 1.6, -0.3, u + 1.6, 0.3, 7.9, 8.2, '#dfe3e4'); }
    o.caja(-9.2, -B + 1.6, -8.9, -B + 1.9, 0, 4.4, '#6b7074'); o.caja(-10.2, -B + 1.5, -7.9, -B + 1.8, 3, 5.3, '#1c5aa6'); // la señal azul con su P
    for (const [a, b, c, d] of [[-9.6, 3.4, -9.2, 5], [-9.6, 4.7, -8.5, 5], [-9.6, 4, -8.5, 4.3], [-8.8, 4, -8.5, 5]]) o.caja(a, -B + 1.42, c, -B + 1.5, b, d, '#ffffff');
    o.caja(10, -B + 1.5, 17, -B + 3.4, 2.7, 2.9, '#d9822b'); o.caja(10, -B + 3.2, 17, -B + 3.4, 0.2, 2.7, '#9fc3cc'); for (const u of [10, 16.8]) o.caja(u, -B + 1.5, u + 0.2, -B + 1.7, 0, 2.7, '#3b4644'); // la marquesina
  }

  /** La maqueta de lo que se está colocando, en el origen. */
  molde(k) { if (k === 'aeropuerto') return this.aeropuerto.molde(); const s = new Piezas(); if (k === 'parking') this.parking(s, { x: 0, y: 0, r: 0 }); else this.estacion(s, 0, 0, 0, 34); return s; }

  estacion(s, x, y, r, L) {
    const o = orto(s, x, y, r); // fachada clara con banda de azulejo naranja, y andenes con marquesina
    o.caja(-L, 9.6, L, 23, 0, 9, '#ead9b4', '#b9643f'); o.caja(-L - 0.1, 9.5, L + 0.1, 23.1, 7.2, 8.2, '#d9822b'); o.caja(-7, 9.4, 7, 24, 0, 14, '#f1e4c6', '#b9643f'); o.caja(-4, 9.2, 4, 9.4, 9, 12, '#3f7d94');
    for (const q of [-7, 7]) { o.caja(q - 2, 9.6, q + 2, 11, 14, 17.5, '#f1e4c6', '#d9822b'); }
    for (let u = -L + 5; u < L; u += 7) if (Math.abs(u) > 8) o.caja(u - 1.4, 9.4, u + 1.4, 9.6, 1.5, 5.6, '#4b5a5c');
    for (let u = -L + 5; u < L; u += 7) { o.caja(u - 1.4, 23, u + 1.4, 23.2, 1.4, 5.4, '#4b5a5c'); o.caja(u - 1.7, 23, u + 1.7, 23.3, 5.4, 5.8, '#f7f0dc'); o.caja(u - 1.7, 23, u + 1.7, 23.3, 1.1, 1.4, '#f7f0dc'); } // la cara de la calle: ventanas, puerta grande, marquesina y reloj
    for (const q of [-1, 1]) for (const v of [13, 19.5]) o.caja(q > 0 ? L : -L - 0.2, v - 1.3, q > 0 ? L + 0.2 : -L, v + 1.3, 1.4, 5.4, '#4b5a5c');
    o.caja(-4.6, 24, 4.6, 24.2, 0, 6, '#3b4a4c'); for (const u of [-4.6, -1.6, 1.4, 4.4]) o.caja(u, 24, u + 0.25, 24.3, 0, 6, '#8a5a34'); o.caja(-6.4, 24, 6.4, 27, 6.2, 6.6, '#d9822b'); for (const u of [-6, 5.6]) o.caja(u, 26.4, u + 0.4, 26.8, 0, 6.2, '#3b4644'); o.caja(-1.5, 24, 1.5, 24.2, 8.6, 11.6, '#f7f0dc'); o.caja(-1.2, 24.2, 1.2, 24.3, 8.9, 11.3, '#3f7d94');
    for (const v of [7.6, -7.6]) { o.caja(-L - 14, v - 1.8, L + 14, v + 1.8, 0, 1, '#cfc4ab'); o.caja(-L, v - 2, L, v + 2, 5.2, 5.6, '#6e4b38'); for (let u = -L + 2; u <= L; u += 10) o.caja(u - 0.2, v - 0.2, u + 0.2, v + 0.2, 1, 5.2, '#3b4644'); }
  }

  parada(s, n, tipo, color, red) {
    const calles = n.tramos.map((i) => red.tramos.get(i)).filter((t) => !t.alto).sort((a, b) => (b.tipo > 0) - (a.tipo > 0) || (b.largo - red.despeje(b, n.id)) - (a.largo - red.despeje(a, n.id))); if (!calles.length) return;
    const medio = tipo === 'metro' ? 5 : 9.5; let sitio = null, peor = null; // en la calle con más acera libre; si no cabe, en la siguiente
    for (const [muestras, fondos] of [[[-1, -0.6, -0.2, 0.2, 0.6, 1], [0.4, 2.1]], [[-1, 0, 1], [1.9]]]) for (const t of sitio ? [] : calles) {
      const q = red.nodos.get(t.a === n.id ? t.b : t.a), r = Math.atan2(q.y - n.y, q.x - n.x), m = TIPOS[t.tipo].medio, lejos = Math.max(5, red.despeje(t, n.id)) + 3, o = orto(s, n.x, n.y, r), luz = red.farolas(t).map(([d, q]) => (t.a === n.id ? [d, q] : [t.largo - d, -q])); // las farolas, vistas desde este cruce
      peor ??= { o, m, l: 1, u: Math.min(lejos + medio, t.largo * 0.6) };
      const libre = (u, q) => !luz.some(([d, k]) => k === q && Math.abs(d - u) < medio + 0.8) && muestras.every((k) => fondos.every((w) => { const P = o.en(u + k * medio, q * (m + w)), p = red.parcelaEn(...P); return red.base[red.celda(...P)] !== 7 /* vía de tren */ && (!p || !(p.n || p.obra)); }));
      for (let u = lejos + medio; u < t.largo - medio - 6 && !sitio; u += 1.5) for (const l of tipo === 'metro' ? [1, -1] : [0]) if (l ? libre(u, l) : libre(u, 1) && libre(u, -1)) { sitio = { o, m, l, u }; break; }
      if (sitio) break;
    }
    const { o, m, l, u } = sitio ?? peor; for (const k of tipo === 'metro' ? [l || 1] : [1, -1]) this.sitios.push([...o.en(u, k * (m + 1)), medio + 2.5]);
    if (tipo === 'metro') { const v = (l || 1) * (m + 1); o.caja(u - 4, v - 0.8, u + 4, v + 0.8, 0.1, 0.3, '#2a2c2f'); for (const k of [-0.8, 0.8]) o.caja(u - 4, v + k - 0.1, u + 4, v + k + 0.1, 0.3, 1.5, color); o.caja(u - 4.2, v - 0.9, u - 3.9, v + 0.9, 0.3, 1.5, color); o.caja(u + 4.4, v - 0.2, u + 4.8, v + 0.2, 0, 5, '#3a3d40'); o.caja(u + 3.4, v - 0.3, u + 5.8, v + 0.3, 5, 7.2, '#ffffff'); o.caja(u + 3.8, v - 0.35, u + 5.4, v + 0.35, 5.5, 6.7, color); return; }
    for (const v of [-m - 1, m + 1]) { o.caja(u - 9, v - 0.9, u + 9, v + 0.9, 0.2, 0.7, '#d8d2c2'); o.caja(u - 4, v - 0.9, u + 4, v + 0.9, 3.6, 3.8, color); for (const k of [-3.6, 3.6]) o.caja(u + k - 0.12, v - 0.12, u + k + 0.12, v + 0.12, 0.7, 3.6, '#4a4f52'); }
  }

  mover(dt, distancia, reloj = 0) {
    this.grupo.visible = distancia < 5000; this.t += dt; this.aeropuerto.mover(this.t, distancia); this.puerto.mover(this.t, distancia);
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), n = { loco: 0, vagon: 0, coche: 0, tranvia: 0 }, C = this.color ??= new THREE.Color(), tam = Math.min(1.9, 1 + distancia / 1900);
    const pon = (k, x, y, h, g, color = '#ffffff', giro) => { const m = this.m[k], i = n[k]; if (i >= m.instanceMatrix.count) return; q.setFromAxisAngle(Y, g); if (giro) q.multiply(giro); m.setMatrixAt(i, M4.compose(v.set(x, h, -y), q, e.setScalar(tam))); m.setColorAt(i, C.set(color)); n[k]++; };
    const COL = ['#8a4b33', '#a08a5a', '#5d6b73', '#7b6a4c', '#94613a'], avanza = (t, vel, largo, parada) => { if (t.espera > 0) { t.espera -= dt; return; } t.d += vel * t.sentido * dt; if (t.d > t.c.largo - 4) { t.d = t.c.largo - 4; t.sentido = -1; t.espera = parada; } else if (t.d < 4) { t.d = 4; t.sentido = 1; t.espera = parada; } };
    for (const t of this.trenes) {
      if (!frena(this.pasos, t)) avanza(t, 20, 0, 6); const lado = CARRIL * -t.sentido, piezas = t.carga ? 9 : 6, L = (t.carga ? 12.2 : 16.8) * tam;
      t.cola = piezas * L;
      for (let k = 0; k < piezas; k++) { const d = t.d - t.sentido * k * L; if (d < 2 || d > t.c.largo - 2) continue; const [x, y, g] = t.c.en(d), nx = -Math.sin(g) * lado, ny = Math.cos(g) * lado, G = g + (t.sentido < 0 ? Math.PI : 0); pon(k ? (t.carga ? 'vagon' : 'coche') : 'loco', x + nx, y + ny, 0.5, G, k && t.carga ? COL[(k * 3 + t.n) % 5] : undefined); }
    }
    this.pasos.mover(this.trenes, dt, reloj);
    for (const t of this.tranvias) { avanza(t, 9, 0, 4); for (let k = 0; k < 3; k++) { const d = t.d - t.sentido * k * 11.4 * tam; if (d < 1 || d > t.c.largo - 1) continue; const [x, y, g] = t.c.en(d), l = 1.7 * -t.sentido; pon('tranvia', x - Math.sin(g) * l, y + Math.cos(g) * l, 0.4, g + (t.sentido < 0 ? Math.PI : 0)); } }
    for (const [k, m] of Object.entries(this.m)) { m.count = n[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
}
