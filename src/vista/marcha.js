// La gente en la calle: marchas con pancartas, furgones de policía y contenedores ardiendo. Se ve si hay huelga o disturbios.
import { andante, persona } from './figuras.js';
import * as THREE from 'three';
import { Piezas } from './geometria.js';
import { Humo } from './ambiente.js';
import { TIPOS } from '../simulacion/red.js';

const N = 260, azar = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const caja = (s, x, y, a, b, h0, h1, color) => { const p = [[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]]; s.tinte(color).paredes([p], h0, h1); s.tapa([p], h1); };
function pancarta() { const s = new Piezas(); for (const y of [-2.4, 2.4]) caja(s, 0, y, 0.05, 0.05, 0, 3, '#7a5a3a'); caja(s, 0, 0, 0.05, 2.5, 1.9, 3.1, '#ffffff'); for (const [y, a] of [[-1.5, 0.5], [-0.3, 0.45], [0.9, 0.6]]) for (const x of [-0.07, 0.07]) caja(s, x, y, 0.01, a, 2.3, 2.7, '#8c1f18'); return s; }
function furgon() { const s = new Piezas(); caja(s, 0, 0, 2.7, 1.1, 0.4, 1.4, '#6d7274'); caja(s, -0.3, 0, 2.3, 1.05, 1.4, 2.5, '#5c6163'); caja(s, 2.1, 0, 0.3, 1, 1.4, 2.1, '#2b343a'); caja(s, 0.6, 0, 0.2, 0.7, 2.5, 2.8, '#3f7fd0'); return s; }
function contenedor() { const s = new Piezas(); caja(s, 0, 0, 0.9, 0.7, 0.1, 1.3, '#2b2a27'); caja(s, 0, 0, 0.6, 0.45, 1.3, 2.5, '#ff8a24'); caja(s, 0.1, 0.1, 0.3, 0.25, 2.5, 3.4, '#ffd04a'); return s; }

export class Marcha {
  constructor() {
    this.grupo = new THREE.Group(); const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const crea = (s, n) => { const m = new THREE.InstancedMesh(s.malla(mat).geometry, mat, n); m.count = 0; m.frustumCulled = false; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); return m; };
    this.m = { gente: (() => { const m = new THREE.InstancedMesh(persona(0, false).geometria(), andante({ quieto: true }), N); m.count = 0; m.frustumCulled = false; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); return m; })(), pancarta: crea(pancarta(), 9), furgon: crea(furgon(), 8), fuego: crea(contenedor(), 8) };
    this.humo = new Humo(); this.grupo.add(this.humo.malla); this.sello = '';
  }

  /** Busca una calle céntrica y larga, y la llena. */
  estado(P) {
    const tiene = (n) => P.mods.some((m) => m.nombre === n), fuego = tiene('Disturbios') || tiene('Toque de queda') || P.luna() - P.quemado < 2, hay = P.mods.some((m) => m.nombre.startsWith('Huelga')) || tiene('Disturbios'), sello = `${hay}${fuego}${P.orden.policia}${P.red.cambio}`;
    if (sello === this.sello) return; this.sello = sello; this.grupo.visible = hay || fuego; this.sitio = null; this.humo.poner([]); if (!this.grupo.visible) return;
    const { red } = P, [mx, my] = red.mapa.casco; let mejor = null, nota = -1e9;
    for (const t of red.tramos.values()) { if (!t.tipo || t.alto || t.largo < 45) continue; const a = red.nodos.get(t.a), b = red.nodos.get(t.b), d = Math.hypot((a.x + b.x) / 2 - mx, (a.y + b.y) / 2 - my), v = Math.min(t.largo, 130) * 2 + t.tipo * 60 - d * 0.55; if (red.esMio((a.x + b.x) / 2, (a.y + b.y) / 2) && v > nota) { nota = v; mejor = { a, b, t }; } }
    if (!mejor) return; const { a, b, t } = mejor, L = t.largo, ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, w = TIPOS[t.tipo].medio, g = Math.atan2(uy, ux);
    this.sitio = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; const n = hay ? Math.min(N, Math.round(50 + P.lucha.malestar * 3.2)) : 0, largo = Math.min(L - 14, n / (w * 0.75));
    this.lista = Array.from({ length: n }, (_, i) => { const d = 8 + azar(i) * largo, l = (azar(i * 3 + 1) - 0.5) * 2 * (w - 0.7); return { x: a.x + ux * d - uy * l, y: a.y + uy * d + ux * l, g: g + (azar(i * 7) - 0.5) * 0.7, f: azar(i * 5) * 6 }; });
    const en = (d, l) => [a.x + ux * d - uy * l, a.y + uy * d + ux * l], M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), e = new THREE.Vector3(1, 1, 1), C = new THREE.Color();
    const pon = (k, i, [x, y], r, c = '#fff') => { this.m[k].setMatrixAt(i, M4.compose(v.set(x, 0.3, -y), q.setFromAxisAngle(Y, r), e)); this.m[k].setColorAt(i, C.set(c)); };
    const np = hay ? Math.min(9, 2 + Math.floor(n / 40)) : 0; for (let i = 0; i < np; i++) pon('pancarta', i, en(9 + (largo * i) / np, (azar(i) - 0.5) * w * 0.7), g, ['#fff', '#f3e3a0', '#fff', '#f0c9b8'][i % 4]); this.m.pancarta.count = np;
    const nf = [1, 2, 4, 8][P.orden.policia]; for (let i = 0; i < nf; i++) pon('furgon', i, en(Math.min(L - 5, largo + 22 + (i >> 1) * 8), (i % 2 ? 0.45 : -0.45) * w), g + Math.PI); this.m.furgon.count = nf;
    const nc = fuego ? 5 : 0, bocas = []; for (let i = 0; i < nc; i++) { const p = en(14 + azar(i * 9) * (L - 28), (i % 2 ? 0.75 : -0.75) * w); pon('fuego', i, p, azar(i)); bocas.push([...p, 3]); } this.m.fuego.count = nc; this.humo.poner(bocas);
    for (let i = 0; i < n; i++) this.m.gente.setColorAt(i, C.set(['#7d2f28', '#2f4d6e', '#d9d2bf', '#4c5b3a', '#b98b3a', '#3a3a40', '#8c8577'][Math.floor(azar(i * 11) * 7)])); this.m.gente.count = n;
    for (const m of Object.values(this.m)) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    this.mover(0, 0, true);
  }

  mover(t, distancia, siempre) {
    if (!this.grupo.visible || !this.lista?.length || (!siempre && distancia > 900)) return;
    const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), e = new THREE.Vector3(1, 1, 1);
    this.lista.forEach((p, i) => this.m.gente.setMatrixAt(i, M4.compose(v.set(p.x + Math.sin(t * 0.7 + p.f) * 0.35, 0.3 + Math.max(0, Math.sin(t * 5 + p.f)) * 0.09, -p.y), q.setFromAxisAngle(Y, p.g), e)));
    this.m.gente.instanceMatrix.needsUpdate = true;
  }
}
