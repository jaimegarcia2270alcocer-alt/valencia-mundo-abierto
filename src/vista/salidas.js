// Por dónde va cada camión: el camino más corto a cada salida de la Zona y a la puerta del puerto, y los carteles que las anuncian.
import * as THREE from 'three';
import { rotulo } from './enseres.js';
import { Piezas } from './geometria.js';
import { orto } from './trazos.js';
import { TIPOS } from '../simulacion/red.js';
import { abierto, PUERTA } from '../simulacion/puerto.js';

/** Metros que faltan desde cada cruce hasta un destino, por donde puede ir un camión. */
function campo(red, meta) {
  const d = new Map([[meta, 0]]), h = [[0, meta]];
  const mete = (v) => { let i = h.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (h[p][0] <= v[0]) break; h[i] = h[p]; i = p; } h[i] = v; };
  const saca = () => { const r = h[0], v = h.pop(); if (h.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[c][0] >= v[0]) break; h[i] = h[c]; i = c; } h[i] = v; } return r; };
  while (h.length) { const [k, n] = saca(); if (k > d.get(n)) continue; for (const id of red.nodos.get(n).tramos) { const t = red.tramos.get(id); if (t.peatonal || !t.tipo && t.tipo !== 0) continue; const o = t.a === n ? t.b : t.a, e = k + t.largo / (TIPOS[t.tipo].velocidad || 5); if (e < (d.get(o) ?? Infinity)) { d.set(o, e); mete([e, o]); } } }
  return d;
}
/** Destinos de los camiones con su peso. Se recalcula solo cuando cambian las calles o los datos de la semana. */
export class Destinos {
  mirar(P) {
    const A = P.accesos; if (!A) return (this.l = []); if (this.P === P && this.A === A && this.G === P.red.cambio) return this.l; const mismas = this.P === P && this.G === P.red.cambio && this.l; this.P = P; this.A = A; this.G = P.red.cambio;
    const q = A.salidas.filter((s) => s.llega && P.red.nodos.has(s.n)).map((s) => ({ n: s.n, peso: s.camiones + 4 }));
    if (abierto(P) && A.puerto.llega) { let n = null, c = 90; for (const o of P.red.nodos.values()) { const e = Math.hypot(o.x - PUERTA[0], o.y - PUERTA[1]); if (e < c && o.tramos.length) { c = e; n = o.id; } } if (n !== null) q.push({ n, peso: A.puerto.camiones + 4 }); }
    for (const s of q) s.campo = (mismas && mismas.find((m) => m.n === s.n)?.campo) || campo(P.red, s.n); return (this.l = q);
  }
  /** Uno al azar, más a menudo el que más camiones lleva. */
  elige(z) { let s = this.l.reduce((a, q) => a + q.peso, 0) * z; for (const q of this.l) if ((s -= q.peso) <= 0) return q; return this.l.at(-1) ?? null; }
}

/** Pórticos azules en las salidas: dicen adónde se va. */
export class Carteles {
  constructor() { this.grupo = new THREE.Group(); this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); this.sello = ''; }
  estado(P) {
    const l = P.accesos?.salidas ?? [], sello = l.map((q) => `${q.n}:${q.tipo}`).join(); if (sello === this.sello) return; this.sello = sello;
    for (const m of [...this.grupo.children]) { m.geometry.dispose(); this.grupo.remove(m); } const s = new Piezas();
    for (const q of l) {
      const n = P.red.nodos.get(q.n), t = n && P.red.tramos.get(n.tramos[0]); if (!t) continue; const o = P.red.nodos.get(t.a === q.n ? t.b : t.a), L = Math.hypot(o.x - n.x, o.y - n.y) || 1, u = Math.min(70, L * 0.4), g = Math.atan2(o.y - n.y, o.x - n.x), x = n.x + ((o.x - n.x) / L) * u, y = n.y + ((o.y - n.y) / L) * u, w = TIPOS[t.tipo].medio + 2.2, k = orto(s, x, y, g);
      for (const v of [-w, w]) k.caja(-0.35, v - 0.35, 0.35, v + 0.35, 0, 9.4, '#8b9499'); k.caja(-0.3, -w, 0.3, w, 8.3, 9, '#8b9499'); k.caja(-0.3, -w, 0.3, w, 6.1, 6.6, '#8b9499');
      const cara = (giro, a, b) => { const c = orto(s, x, y, giro), r = { en: c.en, n: (e, f) => [e * Math.cos(giro) - f * Math.sin(giro), e * Math.sin(giro) + f * Math.cos(giro), 0], por: () => s, caja: c.caja, k: 1 }; c.caja(-w + 0.6, -0.55, w - 0.6, -0.34, 5.7, 9.9, '#f4f4f1'); c.caja(-w + 0.75, -0.62, w - 0.75, -0.5, 5.85, 9.75, '#1f4f95'); const ancho = (txt, z) => Math.min(z, (w * 2 - 3) / (txt.length * 0.74)); rotulo(r, a, 0, -0.55, 8.1, ancho(a, 1.2)); rotulo(r, b, 0, -0.55, 6.4, ancho(b, 0.9), '#ffe9a8'); };
      cara(g + Math.PI / 2, q.lleva, q.nombre); cara(g - Math.PI / 2, 'La Zona', 'Bienvenidos'); // al salir se lee el destino; al entrar, la bienvenida
    }
    const m = s.malla(this.mat); m.castShadow = true; this.grupo.add(m);
  }
}
