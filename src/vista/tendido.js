// La línea nacional al oeste, los postes del jugador y los cables que cuelgan entre ellos.
import * as THREE from 'three';
import { Piezas } from './geometria.js';
import { apoyos, LINEA } from '../simulacion/electrica.js';
import { enAeropuerto } from '../simulacion/sitios.js';

const ALTO = { grande: 46, poste: 26, sub: 14 };

export class Tendido {
  constructor(escena) { this.grupo = new THREE.Group(); escena.add(this.grupo); this.clave = null; this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); this.matCable = new THREE.LineBasicMaterial({ color: '#4a4f52', transparent: true, opacity: 0.75 }); }

  torre(s, x, y, H, r) {
    const b = H * 0.085, c = Math.cos(r), n = Math.sin(r), q = (u, v, h) => [x + u * c - v * n, y + u * n + v * c, h], g = H / 50; s.tinte('#c3cbcd');
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.barra(q(u * b, v * b, 0), q(u * b * 0.16, v * b * 0.16, H), g);
    for (let i = 0; i < 5; i++) { const h0 = (i / 5) * H * 0.92, h1 = ((i + 1) / 5) * H * 0.92, a = b * (1 - 0.84 * (h0 / H)), d = b * (1 - 0.84 * (h1 / H)); for (const v of [-1, 1]) { s.barra(q(-a, v * a, h0), q(d, v * d, h1), g * 0.55); s.barra(q(a, v * a, h0), q(-d, v * d, h1), g * 0.55); } }
    for (const k of [0.72, 0.84, 0.95]) s.barra(q(0, -H * 0.17, H * k), q(0, H * 0.17, H * k), g * 0.9);
  }

  estado(P) {
    const T = P.tendido, ver = P.capitulos.includes('redluz') || P.libre || T.cables.length > 0, clave = `${ver}|${T.sig}|${T.cables.length}|${Object.keys(T.postes).length}|${P.sedes.enlace ?? 0}|${P.red.cambio}|${P.hechos.includes('aeropuerto')}`; if (clave === this.clave) return; this.clave = clave;
    for (const o of [...this.grupo.children]) { this.grupo.remove(o); o.geometry.dispose(); } if (!ver) return;
    const s = new Piezas(), pos = [], ap = new Map(apoyos(P).map((a) => [a.id, a])), [, y0,, y1] = P.red.mapa.limite;
    const cable = (a, ha, b, hb, r0, r1, ancho) => { const D = Math.hypot(b.x - a.x, b.y - a.y), N = Math.max(5, Math.round(D / 34)); for (const [lado, k] of [[-1, 0.72], [1, 0.72], [-1, 0.95], [1, 0.95]]) { const p = (o, h, r) => [o.x - Math.sin(r) * h * 0.17 * lado * ancho, o.y + Math.cos(r) * h * 0.17 * lado * ancho, h * k], A = p(a, ha, r0), B = p(b, hb, r1); for (let i = 0; i < N; i++) for (const t of [i / N, (i + 1) / N]) pos.push(A[0] + (B[0] - A[0]) * t, A[2] + (B[2] - A[2]) * t - Math.sin(Math.PI * t) * D * 0.028, -(A[1] + (B[1] - A[1]) * t)); } };
    const grandes = []; for (let y = LINEA.y - Math.floor((LINEA.y - y0) / 420) * 420; y < y1; y += 420) { let x = LINEA.x; if (P.hechos.includes('aeropuerto')) while (x > LINEA.x - 1200 && [-420, -280, -140, 0, 140, 280, 420].some((d) => enAeropuerto(P, x, y + d, 60))) x -= 20; grandes.push({ x, y }); } grandes.forEach((g, i) => { this.torre(s, g.x, g.y, ALTO.grande, Math.PI / 2); if (i) cable(grandes[i - 1], ALTO.grande, g, ALTO.grande, Math.PI / 2, Math.PI / 2, 1); });
    const giro = {}, alto = (id) => (id === 'O' ? ALTO.grande : id[0] === 's' ? ALTO.sub : ALTO.poste); for (const [a, b] of T.cables) { const A = ap.get(a), B = ap.get(b); if (!A || !B) continue; const r = Math.atan2(B.y - A.y, B.x - A.x); giro[a] ??= r; giro[b] ??= r; }
    for (const id of Object.keys(T.postes)) this.torre(s, ...T.postes[id], ALTO.poste, giro[id] ?? 0); giro.O = Math.PI / 2;
    for (const [a, b] of T.cables) { const A = ap.get(a), B = ap.get(b); if (A && B) cable(A, alto(a), B, alto(b), giro[a], giro[b], 1); }
    const m = s.malla(this.mat); m.castShadow = true; this.grupo.add(m); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); this.grupo.add(new THREE.LineSegments(g, this.matCable));
  }
}
