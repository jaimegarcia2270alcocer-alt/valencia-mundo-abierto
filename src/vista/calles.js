// Dibuja la red de calles, los puentes, el mapa de tráfico y las líneas de autobús.
import * as THREE from 'three';
import { Piezas } from './geometria.js';
import { TIPOS } from '../simulacion/red.js';
import { carga, rutaLinea } from '../simulacion/trafico.js';

const ASFALTO = ['#a58b63', '#6d6a66', '#5c5b5c', '#525256'];
export const colorCarga = (c) => new THREE.Color().setHSL(0.33 * Math.max(0, 1 - Math.max(0, c - 0.25) / 0.85), 0.82, 0.45);
export const COLOR_LINEA = ['#c8342b', '#1f6fb2', '#e08a1e', '#2f8a57'];
const LISO = () => new THREE.MeshLambertMaterial({ vertexColors: true });

function disco(s, x, y, r, h, n = 18) {
  s.tapa([Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.2832), y + r * Math.sin((i / n) * 6.2832)])], h);
}

export class Calles {
  constructor() {
    this.grupo = new THREE.Group();
    this.calor = null; this.bus = null; this.arboles = [];
  }

  quitar(m) { if (m) { this.grupo.remove(m); m.geometry.dispose(); m.material.dispose(); } }

  rehacer(red) {
    this.quitar(this.malla);
    const s = new Piezas();
    this.arboles = [];
    const n = [...red.nodos.values()], medio = (o) => Math.max(...o.tramos.map((i) => TIPOS[red.tramos.get(i).tipo].medio));
    s.tinte('#cbbfa6');
    for (const o of n) disco(s, o.x, o.y, medio(o) + 2.4, 0.12);
    for (const t of red.tramos.values()) {
      const A = red.nodos.get(t.a), B = red.nodos.get(t.b), T = TIPOS[t.tipo], ux = (B.x - A.x) / t.largo, uy = (B.y - A.y) / t.largo;
      const P = (d, l, h) => [A.x + ux * d - uy * l, A.y + uy * d + ux * l, h], L = t.largo;
      const franja = (d0, d1, l0, l1, h) => s.cuadro(P(d0, l0, h), P(d1, l0, h), P(d1, l1, h), P(d0, l1, h), [0, 0, 1]);
      s.tinte(t.tipo ? '#cbbfa6' : '#b9a273'); franja(0, L, -T.medio - 2.4, T.medio + 2.4, 0.12);
      s.tinte(ASFALTO[t.tipo]); franja(0, L, -T.medio, T.medio, 0.24);
      const ra = medio(A) + 1, rb = medio(B) + 1;
      s.tinte('#e9e4d4');
      if (t.tipo === 1 || t.tipo === 2) for (let d = ra + 4; d < L - rb - 6; d += 13) franja(d, d + 5, -0.22, 0.22, 0.3);
      if (t.tipo === 2) for (const l of [-5, 5]) for (let d = ra + 4; d < L - rb - 6; d += 13) franja(d, d + 4, l - 0.15, l + 0.15, 0.3);
      if (L > 60 && t.tipo) for (const [d, l] of [[ra + 1, -1], [L - rb - 4, 1]]) for (let k = -T.medio + 1; k < T.medio - 0.8; k += 1.8) franja(d, d + 3, k, k + 0.9, 0.3);
      if (t.tipo === 3) {
        s.tinte('#8a9c50'); franja(ra + 5, Math.max(ra + 5, L - rb - 5), -3.4, 3.4, 0.45);
        if (!t.puente) for (let d = ra + 10; d < L - rb - 8; d += 13) this.arboles.push({ x: P(d, 0)[0], y: P(d, 0)[1], h: 0.3, e: 6.5, k: Math.round(d) % 3 ? 'arbol' : 'palmera', g: d });
      }
      if (t.tipo === 2 && !t.puente) for (let d = ra + 12; d < L - rb - 8; d += 26) for (const l of [-1, 1]) this.arboles.push({ x: P(d, l * (T.medio + 1.1))[0], y: P(d, l * (T.medio + 1.1))[1], h: 0.1, e: 4.6, k: 'naranjo', g: d });
      if (t.puente) {
        const m = T.medio + 2.6;
        for (const l of [-m, m]) { s.tinte('#d8c7a0').barra(P(0, l, -0.7), P(L, l, -0.7), 0.9, 4.2); }
        s.tinte('#b7a47d');
        const celda = (d) => red.base[red.celda(P(d, 0)[0], P(d, 0)[1])] === 5;
        for (let d = 14; d < L - 8; d += 22) if (celda(d)) s.barra([...P(d, -m).slice(0, 2), -4], [...P(d, m).slice(0, 2), -4], 4, 5);
      }
    }
    for (const o of n) { s.tinte(ASFALTO[Math.max(...o.tramos.map((i) => red.tramos.get(i).tipo))]); disco(s, o.x, o.y, medio(o), 0.25); }
    this.malla = s.malla(LISO());
    this.malla.receiveShadow = true;
    this.grupo.add(this.malla);
  }

  verCalor(red, ver) {
    this.quitar(this.calor); this.calor = null;
    if (!ver) return;
    const s = new Piezas();
    for (const t of red.tramos.values()) {
      const A = red.nodos.get(t.a), B = red.nodos.get(t.b), m = TIPOS[t.tipo].medio, nx = (-(B.y - A.y) / t.largo) * m, ny = ((B.x - A.x) / t.largo) * m;
      s.tinte(colorCarga(carga(t))).cuadro([A.x - nx, A.y - ny, 0.9], [B.x - nx, B.y - ny, 0.9], [B.x + nx, B.y + ny, 0.9], [A.x + nx, A.y + ny, 0.9], [0, 0, 1]);
    }
    this.calor = s.malla(new THREE.MeshBasicMaterial({ vertexColors: true }));
    this.grupo.add(this.calor);
  }

  verLineas(P, ver) {
    this.quitar(this.bus); this.bus = null;
    if (!ver || !P.lineas.length) return;
    const s = new Piezas();
    P.lineas.forEach((l, i) => {
      s.tinte(COLOR_LINEA[i % 4]);
      const c = rutaLinea(P, l).map((n) => P.red.nodos.get(n)), h = 1.6 + i * 0.3;
      for (let j = 1; j < c.length; j++) s.barra([c[j - 1].x, c[j - 1].y, h], [c[j].x, c[j].y, h], 3.4, 0.6);
      for (const n of l.paradas) { const o = P.red.nodos.get(n); if (o) { s.tinte('#ffffff'); disco(s, o.x, o.y, 11, h + 0.5); s.tinte(COLOR_LINEA[i % 4]); disco(s, o.x, o.y, 7.5, h + 0.7); } }
    });
    if (!s.pos.length) return;
    this.bus = s.malla(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    this.grupo.add(this.bus);
  }
}
