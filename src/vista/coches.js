// Coches, camiones y autobuses que se ven circular. Donde miras hay tantos como dice la simulación para esa calle y esa hora.
import * as THREE from 'three';
import { Piezas } from './geometria.js';
import { marea } from './horas.js';
import { TIPOS } from '../simulacion/red.js';
import { alto, cortado, pisar } from './pasos.js';
import { alturaEn } from '../simulacion/niveles.js';
import { capacidadDe, carga, flujo, rutaLinea } from '../simulacion/trafico.js';

const Q2 = new THREE.Quaternion(), EJE = new THREE.Vector3(0, 0, 1), azar = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }, COLORES = ['#e9e4d6', '#d8d2c0', '#b63a2e', '#5b87a6', '#7f8f62', '#e0b04a', '#3f4a52', '#c9b48e'], M = 460;

function caja(s, a, b, h0, h1, x0, color, corte = 0) { // morro hacia +x
  const q = [[x0 - a / 2, -b / 2], [x0 + a / 2, -b / 2], [x0 + a / 2, b / 2], [x0 - a / 2, b / 2]], c = 1 - corte;
  s.tinte(color).paredes([q], h0, h1); s.tapa([q.map(([x, y]) => [x0 + (x - x0) * c, y * c])], h1);
}

/** Mancha oscura en el suelo: las sombras de verdad no se rehacen para lo que se mueve. */
const mancha = (s, a, b) => { s.tinte('#202226').tapa([[[-a / 2 + 0.25, -b / 2 - 0.35], [a / 2 + 0.35, -b / 2 - 0.35], [a / 2 + 0.35, b / 2 + 0.05], [-a / 2 + 0.25, b / 2 + 0.05]]], 0.04); };
export function utilitario() { const s = new Piezas(); mancha(s, 3.5, 1.5); caja(s, 3.5, 1.5, 0.3, 0.95, 0, '#ffffff'); caja(s, 2.1, 1.35, 0.95, 1.45, -0.15, '#7d8d95'); caja(s, 1.9, 1.3, 1.44, 1.5, -0.15, '#ffffff'); for (const x of [-1.1, 1.1]) caja(s, 0.6, 1.6, 0, 0.6, x, '#26282a'); return s; }
function camion() { const s = new Piezas(); mancha(s, 6, 2.2); caja(s, 1.7, 2, 0.5, 2.3, 2.2, '#ffffff'); caja(s, 0.7, 1.8, 1.4, 2, 2.75, '#6e7f88'); caja(s, 4.2, 2.2, 0.8, 1.6, -0.9, '#8a6a45'); caja(s, 3.8, 1.9, 1.6, 2.3, -0.9, '#e08a2c'); for (const x of [-2, 2]) caja(s, 0.9, 2.3, 0, 0.9, x, '#26282a'); return s; }
function autobus() { const s = new Piezas(); mancha(s, 10, 2.5); caja(s, 10, 2.5, 0.5, 1.6, 0, '#ffffff'); caja(s, 9.8, 2.45, 1.6, 2.4, 0, '#5d7580'); caja(s, 10, 2.5, 2.4, 2.9, 0, '#f3eedd'); for (const x of [-3, 3.2]) caja(s, 1, 2.6, 0, 1, x, '#26282a'); return s; }

export class Coches {
  constructor() {
    this.grupo = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const crea = (s, n) => { const m = new THREE.InstancedMesh(s.malla(mat).geometry, mat, n); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); return m; };
    this.mallas = { coche: crea(utilitario(), M), camion: crea(camion(), 140), bus: crea(autobus(), 40) };
    this.vivos = []; this.n = 0; this.tope = 300; // cuántos se ven a la vez: lo decide la calidad gráfica
  }

  /** Llena las calles que hay alrededor según lo cargadas que van y la hora: cada coche elige por dónde seguir como lo hace la gente de esa calle. */
  llenar(P, x, y, R, m, dt) {
    const { red } = P, G = red.cambio; this.falta = (this.falta ?? 0) - dt;
    const salto = !this.foco || this.foco.P !== P || Math.hypot(this.foco.x - x, this.foco.y - y) > R * 0.7 || this.foco.R / R > 1.8 || this.foco.R / R < 0.55;
    if (this.falta > 0 && !salto && this.foco.G === G) return;
    this.falta = 0.4; this.foco = { P, x, y, R, G }; const cerca = [], hay = new Map(); let suma = 0;
    for (const t of red.tramos.values()) {
      if (!t.tipo || t.peatonal) continue; const a = red.nodos.get(t.a), b = red.nodos.get(t.b), d = Math.max(0, Math.hypot((a.x + b.x) / 2 - x, (a.y + b.y) / 2 - y) - t.largo / 2); if (d > R) continue;
      const mueve = t.flujo[0] * Math.max(m.ida, m.vuelta) + t.flujo[1] * m.compra + t.flujo[2] * m.carga, q = Math.min(1.25, mueve / capacidadDe(t)), n = (t.largo / 9.5) * [1, 2, 3.4, 5, 2][t.tipo] * q * (0.35 + 0.4 * q); // un coche cada pocos metros si está a tope
      cerca.push([t, n, d]); suma += n;
    }
    const k = Math.min(1, (this.tope * 0.92) / Math.max(1, suma)); this.quiere = new Map(cerca.map(([t, n]) => [t.id, n * k]));
    this.vivos = this.vivos.filter((c) => { const t = red.tramos.get(c.t); if (!t || !this.quiere.has(c.t)) return false; hay.set(c.t, (hay.get(c.t) ?? 0) + 1); return true; });
    const llena = salto || this.vivos.length < suma * k * 0.35;
    for (const [t, n0, d] of cerca) {
      const n = n0 * k - (hay.get(t.id) ?? 0), cuantos = Math.floor(n) + (azar(this.n++) < n % 1 ? (n > 0 ? 1 : 0) : 0);
      if (!llena && d < R * 0.45) continue; // lo que tienes delante no aparece de la nada: llega por la calle
      for (let i = 0; i < Math.min(cuantos, llena ? 99 : 2) && this.vivos.length < this.tope; i++) { const c = { t: t.id, n: this.n++ }; this.nace(c, t, m); c.d = azar(c.n + 0.5) * t.largo; this.vivos.push(c); }
    }
  }

  nace(c, t, m) {
    const F = t.flujo, e = F[0] * (m.ida + m.vuelta), z = azar(c.n + 0.2) * (e + F[1] * m.compra + F[2] * m.carga); c.clase = z < e ? 0 : z < e + F[1] * m.compra ? 1 : 2;
    c.s = azar(c.n + 0.7) < 0.5 + 0.42 * this.lado(t, m) ? 1 : -1; c.v = 0;
  }
  /** Hacia dónde empuja la hora: por la mañana al trabajo, por la tarde a casa. */
  lado(t, m) { return ((t.va ?? 0) * (m.ida - m.vuelta)) / Math.max(0.1, m.ida + m.vuelta); }

  /** La calle por la que sigue al llegar a un cruce. */
  sigue(red, c, t, n, m) {
    if ((this.quiere.get(t.id) ?? 0) < 0.3 && azar(this.n++) < 0.4) return null; // ya no toca: aparca
    let s = 0; const l = [];
    for (const id of n.tramos) { const o = red.tramos.get(id); if (id === t.id || !o.tipo || o.peatonal) continue; const al = o.a === n.id ? 1 : -1, w = (flujo(o) + 1) * (1 + 0.8 * al * this.lado(o, m)) * (o.alto && !t.alto ? 0.7 : 1); l.push([o, al, w]); s += w; }
    if (!l.length) return null;
    let z = azar(this.n++) * s; for (const [o, al, w] of l) if ((z -= w) <= 0) return [o, al]; return l.at(-1);
  }

  buses(P) {
    this.lineas = P.lineas.filter((l) => !l.tipo).map((l) => ({ c: rutaLinea(P, l), n: l.buses })).filter((l) => l.c.length > 1);
    this.autobuses = this.lineas.flatMap((l, k) => Array.from({ length: Math.min(8, l.n * 2) }, (_, i) => ({ camino: i % 2 ? [...l.c].reverse() : l.c, i: Math.floor((i / (l.n * 2)) * (l.c.length - 1)), d: 0, linea: k, vuelta: true, n: i })));
  }

  mover(P, dt, distancia, hora = null, x = 0, y = 0, reloj = 0, pasos = null) {
    this.grupo.visible = distancia < 2600;
    if (!this.grupo.visible) return;
    const { red } = P, m = marea(hora), M4 = this.M4 ??= new THREE.Matrix4(), q = this.q ??= new THREE.Quaternion(), Y = this.Y ??= new THREE.Vector3(0, 1, 0), v = this.v ??= new THREE.Vector3(), e = this.e ??= new THREE.Vector3(), color = this.color ??= new THREE.Color(), cuenta = { coche: 0, camion: 0, bus: 0 };
    this.llenar(P, x, y, Math.max(300, Math.min(1500, distancia * 1.25)), m, dt);
    const tam = Math.min(2.1, 1 + distancia / 1300); // desde lejos se agrandan un poco para que se vean
    const carril = (c, t) => (t.tapada || t.tipo < 2 || t.tipo === 4 ? 0 : c.n % 2);
    const pinta = (c, t, s, tipo) => { // s: 1 si va de a hacia b
      const M = this.mallas[tipo], k = cuenta[tipo]; if (k >= M.instanceMatrix.count) return;
      const a = red.nodos.get(s > 0 ? t.a : t.b), b = red.nodos.get(s > 0 ? t.b : t.a), ux = (b.x - a.x) / t.largo, uy = (b.y - a.y) / t.largo, l = -(TIPOS[t.tipo].medio * (t.tapada ? 0.8 : t.tipo > 1 && t.tipo < 4 ? (c.n % 2 ? 0.36 : 0.72) : 0.42));
      let X = a.x + ux * c.d - uy * l, Z = a.y + uy * c.d + ux * l, giro = Math.atan2(uy, ux);
      for (const n of [a, b]) if (n.c === 2 && n.tramos.length > 2) { // en la rotonda se rodea el centro
        const R = red.radioRotonda(n) - 3.6, dx = X - n.x, dy = Z - n.y, d = Math.hypot(dx, dy) || 1;
        if (d < R) { X = n.x + (dx / d) * R; Z = n.y + (dy / d) * R; giro = Math.atan2(dx, -dy); }
      }
      let z = 0, cae = 0; if (t.alto) { const p = s > 0 ? c.d : t.largo - c.d; z = alturaEn(t.perfil, p); cae = Math.atan((alturaEn(t.perfil, p + 2) - alturaEn(t.perfil, p - 2)) / 4) * s; }
      v.set(X, z + 0.28, -Z); q.setFromAxisAngle(Y, giro); if (cae) q.multiply(Q2.setFromAxisAngle(EJE, cae));
      M.setMatrixAt(k, M4.compose(v, q, e.setScalar(tam))); M.setColorAt(k, color.set(tipo === 'bus' ? '#c0392b' : COLORES[c.n % COLORES.length])); cuenta[tipo]++;
    };
    // en fila: cada coche mira al de delante y al semáforo
    const filas = this.filas ??= new Map(); filas.clear();
    for (const c of this.vivos) { const t = red.tramos.get(c.t); if (!t) continue; const k = c.t * 4 + (c.s > 0 ? 2 : 0) + carril(c, t), f = filas.get(k); if (f) f.push(c); else filas.set(k, [c]); }
    const verde = reloj % 12 < 6, fuera = this.fuera ??= new Set(); fuera.clear();
    for (const f of filas.values()) {
      const t = red.tramos.get(f[0].t), s = f[0].s, fin = red.nodos.get(s > 0 ? t.b : t.a); f.sort((a, b) => b.d - a.d);
      const pasa = !(pasos && cortado(pasos, t, fin.id)) && (fin.c !== 1 || fin.tramos.length < 3 || (fin.tramos.indexOf(t.id) % 2 === 0) === verde), para = t.largo - TIPOS[t.tipo].medio - 7, lento = 1 + 2.2 * Math.max(0, carga(t) * (0.35 + 0.9 * m.coches) - 0.55) ** 2; let hueco = Infinity;
      for (const c of f) {
        const largo = c.clase === 2 ? 9 : 5.4; let ir = Math.max(1.6, (TIPOS[t.tipo].velocidad * (t.peatonal ? 0.35 : 1.35)) / lento), tope = hueco - largo * tam * 0.8;
        if (!pasa && c.d <= para + 1) tope = Math.min(tope, para);
        if (pasos && t.pasos) tope = Math.min(tope, alto(pasos, t, s, c.d, hueco - largo * tam * 0.8));
        ir = Math.min(ir, Math.max(0, (tope - c.d) * 1.4)); c.v += Math.max(-9 * dt, Math.min(3.5 * dt, ir - c.v)); if (ir < 0.05) c.v = 0; c.d += c.v * dt; hueco = Math.min(c.d, t.largo); if (pasos && t.pasos) pisar(pasos, t, s, c.d);
        if (c.d < t.largo) continue;
        const o = this.sigue(red, c, t, fin, m); if (!o) { fuera.add(c); continue; } c.d = Math.min(c.d - t.largo, o[0].largo * 0.9); c.t = o[0].id; c.s = o[1];
      }
    }
    if (fuera.size) this.vivos = this.vivos.filter((c) => !fuera.has(c));
    for (const c of this.vivos) pinta(c, red.tramos.get(c.t), c.s, c.clase === 2 ? 'camion' : 'coche');
    for (const b of this.autobuses ?? []) this.bus(red, b, dt, pinta, pasos);
    for (const [k, M] of Object.entries(this.mallas)) { M.count = cuenta[k]; for (const a of [M.instanceMatrix, M.instanceColor]) if (a && M.count) { a.clearUpdateRanges(); a.addUpdateRange(0, M.count * a.itemSize); a.needsUpdate = true; } }
  }

  /** Los autobuses sí siguen su línea, de punta a punta y vuelta. */
  bus(red, c, dt, pinta, pasos) {
    for (let i = 0; i < 6; i++) {
      const a = red.nodos.get(c.camino[c.i]), b = red.nodos.get(c.camino[c.i + 1]), t = a && b && red.tramos.get(a.tramos.find((k) => b.tramos.includes(k) && !red.tramos.get(k).alto) ?? a.tramos.find((k) => b.tramos.includes(k)));
      if (!t) { if (!a || c.camino.length < 2) return; c.camino = [...c.camino].reverse(); c.i = 0; c.d = 0; continue; }
      const s = t.a === a.id ? 1 : -1; const via = t.largo - TIPOS[t.tipo].medio - 9; if (pasos && cortado(pasos, t, b.id) && c.d > via && c.d < via + 3) dt = 0; if (pasos && t.pasos && c.d + 5 > alto(pasos, t, s, c.d + 5) - 0.5) dt = 0;
      c.d += Math.max(1.6, (TIPOS[t.tipo].velocidad * (t.peatonal ? 0.35 : 1.2)) / (1 + 2.2 * Math.max(0, carga(t) - 0.55) ** 2)) * dt; dt = 0;
      if (c.d >= t.largo) { c.d -= t.largo; c.i++; continue; }
      return pinta(c, t, t.a === a.id ? 1 : -1, 'bus');
    }
  }
}
