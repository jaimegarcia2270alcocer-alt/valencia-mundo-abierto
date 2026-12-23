// La muralla de la Ciutat Vella: en ruinas, rehabilitada o derribada, con las torres de sus puertas.
import * as THREE from 'three';
import { Piezas } from './geometria.js';
import { conDetalle } from './detalle.js';
import { TIPOS } from '../simulacion/red.js';

const azar = (n) => { const s = Math.sin(n * 53.17) * 43758.5453; return s - Math.floor(s); };
const PIEDRA = ['#cdb58a', '#c4aa7e', '#d6c096'], VIEJA = ['#b9a37c', '#ad9670', '#c3ae88'];

class Muro extends Piezas {
  prisma(q, h0, h1, color) { this.tinte(color).paredes([q], h0, h1); this.tapa([q], h1); }

  bloque(x, y, r, a, b, h0, h1, color) {
    const c = Math.cos(r), s = Math.sin(r), en = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    this.prisma([en(-a / 2, -b / 2), en(a / 2, -b / 2), en(a / 2, b / 2), en(-a / 2, b / 2)], h0, h1, color);
  }

  /** Torre de media caña o poligonal; rota pierde altura por un lado. */
  torre(x, y, R, h, n, color, almenas, s) {
    const q = Array.from({ length: n }, (_, i) => [x + R * Math.cos((i / n) * 6.2832), y + R * Math.sin((i / n) * 6.2832)]);
    this.prisma(q, 0, h, color);
    if (almenas) { const G = q.map(([a, b]) => [x + (a - x) * 1.1, y + (b - y) * 1.1]); this.tinte(color).paredes([G], h - 2.2, h + 0.4); this.tapa([G], h + 0.4); G.forEach(([a, b], i) => { const [c, d] = G[(i + 1) % n]; this.bloque((a + c) / 2, (b + d) / 2, Math.atan2(d - b, c - a), Math.hypot(c - a, d - b) * 0.5, 0.8, h + 0.4, h + 2, color); }); }
    else for (let i = 0; i < 5; i++) this.bloque(x + Math.cos(i * 1.26) * R * 0.6, y + Math.sin(i * 1.26) * R * 0.6, i, R * 0.6, R * 0.5, h, h + azar(s + i) * 3, color);
  }
}

/** ¿Cabe una torre de radio R sin pisar una calzada? */
const cabe = (red, [x, y], R) => { for (const t of red.tramos.values()) { const a = red.nodos.get(t.a); if (Math.hypot(a.x - x, a.y - y) < t.largo + 30 && red.proyectar(t, x, y).d < TIPOS[t.tipo].medio + R) return false; } return true; };
function ruina(s, l, verdes, red) {
  for (const t of l.trozos) {
    const c = Math.cos(t.r), n = Math.sin(t.r), en = (u, v) => [t.x + u * c - v * n, t.y + u * n + v * c], N = Math.max(3, Math.round(t.largo / 4.5)), a = t.largo / N;
    let roto = 0;
    for (let i = 0; i < N; i++) {
      const k = l.i * 997 + Math.round(t.x) * 3 + i, u = -t.largo / 2 + (i + 0.5) * a; // la altura baja y sube en olas, con boquetes
      if (roto > 0) roto--; else if (azar(k) < 0.09) roto = 1 + Math.floor(azar(k + 0.5) * 3);
      const h = roto ? 0.5 + azar(k + 2) * 1.1 : Math.max(1.6, 5.4 + Math.sin(i * 0.31 + l.i) * 2 + azar(k + 3) * 2.2 - (azar(k + 4) > 0.8 ? 2 : 0));
      s.bloque(...en(u, 0), t.r, a + 0.05, 3, 0, h, VIEJA[Math.floor(azar(k) * 3)]);
      if (!roto && h > 4) s.bloque(...en(u - a * 0.2, -0.6), t.r, a * 0.5, 1.6, h, h + azar(k + 6) * 1.5, VIEJA[1]);
      if (azar(k + 5) < (roto ? 0.95 : 0.35)) for (let j = 0; j < 3; j++) s.bloque(...en(u + azar(k + j) * 4 - 2, (azar(k + j * 3) - 0.5) * 11), azar(k + j) * 3, 0.8 + azar(k + j * 5) * 1.5, 0.7 + azar(k + j * 7), 0, 0.4 + azar(k + j * 9) * 0.8, VIEJA[j]); // cascotes
      if (azar(k + 8) > 0.8) { const [x, y] = en(u, (azar(k + 9) > 0.5 ? 1 : -1) * 4.4); verdes.push({ k: azar(k + 7) > 0.8 ? 'pino' : 'arbol', x, y, h: 0, e: 1.8 + azar(k + 7) * 3.2, g: k }); }
      if (i % 13 === 6 && cabe(red, en(u, -2.5), 4.4)) s.torre(...en(u, -2.5), 4.3, 4 + azar(k + 11) * 4.5, 10, VIEJA[0], false, k);
    }
  }
}

function entera(s, l, red) {
  for (const t of l.trozos) {
    const c = Math.cos(t.r), n = Math.sin(t.r), en = (u, v) => [t.x + u * c - v * n, t.y + u * n + v * c], N = Math.max(1, Math.round(t.largo / 9)), a = t.largo / N;
    s.bloque(t.x, t.y, t.r, t.largo, 3.6, 0, 1.2, PIEDRA[1]); s.bloque(t.x, t.y, t.r, t.largo, 3, 1.2, 8, PIEDRA[0]); s.bloque(...en(0, -1.35), t.r, t.largo, 0.5, 8, 8.9, PIEDRA[2]);
    for (let u = -t.largo / 2 + 1; u < t.largo / 2 - 0.6; u += 2.2) s.bloque(...en(u, -1.35), t.r, 1.2, 0.5, 8.9, 9.9, PIEDRA[2]);
    s.tinte('#7f9f52'); const q = [en(-t.largo / 2, -9), en(t.largo / 2, -9), en(t.largo / 2, -2), en(-t.largo / 2, -2)]; s.tapa([q], 0.18); // una franja de jardín por fuera
    for (let i = 0; i < N; i++) if (i % 6 === 3 && cabe(red, en(-t.largo / 2 + (i + 0.5) * a, -2.5), 4.9)) s.torre(...en(-t.largo / 2 + (i + 0.5) * a, -2.5), 4.4, 11.5, 12, PIEDRA[0], true, i);
  }
}

/** Las puertas de Serrans y de Quart siguen en pie, como en la realidad; de las demás quedan dos tocones, o dos torres si se rehabilitan los dos lados. */
function puerta(s, nombre, x, y, r, sana, cae, red) {
  const c = Math.cos(r), n = Math.sin(r), en = (u, v) => [x + u * c - v * n, y + u * n + v * c], grande = nombre === 'Serrans' || nombre === 'Quart';
  if (grande) {
    const h = 24, C = nombre === 'Quart' ? '#c2a477' : '#d8c39a';
    for (const q of [-1, 1]) { s.torre(...en(q * 11.5, 0), 6.6, h, nombre === 'Quart' ? 18 : 8, C, true, 1); s.bloque(...en(q * 11.5, 5), r, 11, 5, 0, h - 0.5, C); }
    s.bloque(...en(0, 2.5), r, 13, 7, 9, 19, C); for (let u = -5; u <= 5; u += 2) s.bloque(...en(u, -0.8), r, 1, 0.6, 19, 20.3, C); s.tinte('#5b4a35');
    for (const q of [-1, 1]) for (const z of [8, 14]) s.bloque(...en(q * 11.5, -6.5), r, 0.8, 0.5, z, z + 2, '#4b3f30');
  } else if (!cae) for (const q of [-1, 1]) s.torre(...en(q * ([13, 15, 17, 20].find((u) => cabe(red, en(q * u, 0), 4.9)) ?? 13), 0), 4.6, sana ? 13 : 5 + azar(x + q) * 3, 10, sana ? PIEDRA[0] : VIEJA[0], sana, x + q);
}

export class Murallas {
  constructor() { this.grupo = new THREE.Group(); this.mat = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'obra'); this.arboles = []; }

  rehacer(red) {
    const clave = red.muralla.join(); if (clave === this.clave && red.mapa === this.mapa) return;
    this.clave = clave; this.mapa = red.mapa; this.arboles = [];
    for (const m of [...this.grupo.children]) { this.grupo.remove(m); m.geometry.dispose(); }
    const pon = (s) => { if (!s.pos.length) return; const m = s.malla(this.mat); m.castShadow = m.receiveShadow = true; this.grupo.add(m); };
    for (const l of red.lienzos) { const s = new Muro(), e = red.muralla[l.i]; if (e === 0) ruina(s, l, this.arboles, red); else if (e === 1) entera(s, l, red); pon(s); }
    const s = new Muro(), L = red.lienzos, N = L.length;
    red.puertas.forEach(([nombre, x, y], i) => { // la puerta i está entre el lienzo anterior y el i
      const a = L[(i + N - 1) % N].pts.at(-2), b = L[i].pts[1], A = red.muralla[(i + N - 1) % N], B = red.muralla[i];
      let r = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI; const t = red.tramoEn(x, y, 14); // la puerta mira a su calle, girando como mucho 25 grados
      if (t) { const p = red.nodos.get(t.a), q = red.nodos.get(t.b), g = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2, d = Math.atan(Math.tan(g - r)); if (Math.abs(d) < 0.44) r += d; }
      puerta(s, nombre, x, y, r, A === 1 && B === 1, A === 2 && B === 2, red);
    });
    pon(s);
  }
}
