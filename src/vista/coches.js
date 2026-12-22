// Coches, camiones y autobuses que se ven circular. Son una muestra de los viajes reales de la simulación.
import * as THREE from 'three';
import { Piezas } from './geometria.js';
import { TIPOS } from '../simulacion/red.js';
import { alturaEn } from '../simulacion/niveles.js';
import { carga, rutaLinea } from '../simulacion/trafico.js';

const Q2 = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), COLORES = ['#e9e4d6', '#d8d2c0', '#b63a2e', '#5b87a6', '#7f8f62', '#e0b04a', '#3f4a52', '#c9b48e'], M = 230;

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
    this.mallas = { coche: crea(utilitario(), M), camion: crea(camion(), 90), bus: crea(autobus(), 40) };
    this.vivos = []; this.n = 0;
  }

  sacar(P) {
    const total = Math.min(M, Math.round(P.trafico.coches / 9) + 20);
    if (this.vivos.length < total && P.rutasVista.length) {
      const r = P.rutasVista[(this.n * 37) % P.rutasVista.length];
      this.vivos.push({ camino: r.camino, vias: r.vias, i: 0, d: 0, clase: r.clase, n: this.n++ });
    }
  }

  buses(P) {
    this.lineas = P.lineas.filter((l) => !l.tipo).map((l) => ({ c: rutaLinea(P, l), n: l.buses })).filter((l) => l.c.length > 1);
    this.autobuses = this.lineas.flatMap((l, k) => Array.from({ length: Math.min(8, l.n * 2) }, (_, i) => ({ camino: i % 2 ? [...l.c].reverse() : l.c, i: Math.floor((i / (l.n * 2)) * (l.c.length - 1)), d: 0, linea: k, vuelta: true, n: i })));
  }

  mover(P, dt, distancia) {
    this.grupo.visible = distancia < 2600;
    if (!this.grupo.visible) return;
    for (let i = 0; i < 4; i++) this.sacar(P);
    const { red } = P, M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), e = new THREE.Vector3(), cuenta = { coche: 0, camion: 0, bus: 0 }, color = new THREE.Color();
    const tam = Math.min(2.1, 1 + distancia / 1300); // desde lejos se agrandan un poco para que se vean
    const paso = (c, tipo) => {
      for (;;) {
        const a = red.nodos.get(c.camino[c.i]), b = red.nodos.get(c.camino[c.i + 1]), w = c.vias && red.tramos.get(c.vias[c.i]), t = a && b && (w && (w.a === a.id || w.b === a.id) && (w.a === b.id || w.b === b.id) ? w : red.tramos.get(a.tramos.find((k) => b.tramos.includes(k) && !red.tramos.get(k).alto) ?? a.tramos.find((k) => b.tramos.includes(k))));
        if (!t) { if (c.vuelta && a) { c.camino = [...c.camino].reverse(); c.i = 0; c.d = 0; if (c.camino.length > 1 && red.nodos.get(c.camino[1])) continue; } return false; }
        const vel = Math.max(1.6, (TIPOS[t.tipo].velocidad * (t.peatonal ? 0.35 : 1.35)) / (1 + 2.2 * Math.max(0, carga(t) - 0.55) ** 2));
        c.d += vel * dt; dt = 0;
        if (c.d >= t.largo) { c.d -= t.largo; c.i++; continue; }
        const m = this.mallas[tipo], k = cuenta[tipo];
        if (k >= m.instanceMatrix.count) return true;
        const ux = (b.x - a.x) / t.largo, uy = (b.y - a.y) / t.largo, l = -(TIPOS[t.tipo].medio * (t.tapada ? 0.8 : t.tipo > 1 && t.tipo < 4 ? (c.n % 2 ? 0.36 : 0.72) : 0.42));
        let x = a.x + ux * c.d - uy * l, y = a.y + uy * c.d + ux * l, giro = Math.atan2(uy, ux);
        for (const n of [a, b]) if (n.c === 2 && n.tramos.length > 2) { // en la rotonda se rodea el centro
          const R = red.radioRotonda(n) - 3.6, dx = x - n.x, dy = y - n.y, d = Math.hypot(dx, dy) || 1;
          if (d < R) { x = n.x + (dx / d) * R; y = n.y + (dy / d) * R; giro = Math.atan2(dx, -dy); }
        }
        let z = 0, cae = 0; if (t.alto) { const s = t.a === a.id ? c.d : t.largo - c.d; z = alturaEn(t.perfil, s); cae = Math.atan((alturaEn(t.perfil, s + 2) - alturaEn(t.perfil, s - 2)) / 4) * (t.a === a.id ? 1 : -1); }
        v.set(x, z + 0.28, -y); q.setFromAxisAngle(Y, giro); if (cae) q.multiply(Q2.setFromAxisAngle(Z, cae));
        m.setMatrixAt(k, M4.compose(v, q, e.setScalar(tam)));
        m.setColorAt(k, color.set(tipo === 'bus' ? '#c0392b' : COLORES[c.n % COLORES.length]));
        cuenta[tipo]++;
        return true;
      }
    };
    const dt0 = dt;
    this.vivos = this.vivos.filter((c) => { dt = dt0; return paso(c, c.clase === 2 ? 'camion' : 'coche'); });
    for (const b of this.autobuses ?? []) { dt = dt0; paso(b, 'bus'); }
    for (const [k, m] of Object.entries(this.mallas)) { m.count = cuenta[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
}
