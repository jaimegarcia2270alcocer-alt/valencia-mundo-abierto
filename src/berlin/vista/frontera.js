// La linde entre sectores: raya y carteles, alambrada, muro con su franja, controles y, tras 1989, lo que queda de él.
import * as THREE from 'three';
import { conDetalle } from '../../vista/detalle.js';
import { Piezas } from '../../vista/geometria.js';
import { conNieve } from './texturas.js';
import { trazado } from './trazado.js';

const azar = (n) => { const s = Math.sin(n * 57.3 + 9.1) * 43758.5453; return s - Math.floor(s); };
export class Frontera {
  constructor(mapa) {
    this.grupo = new THREE.Group(); this.mapa = mapa; this.clave = ''; this.mat = conNieve(conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'fino'), false, 'muro');
    const F = mapa.frontera, s = new Piezas(); this.raya = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, vertexColors: true, depthTest: false }); let l = 0; this.tr = [];
    for (let i = 1; i < F.length; i++) { const [x, y] = F[i - 1], [X, Y] = F[i], L = Math.hypot(X - x, Y - y), ux = (X - x) / L, uy = (Y - y) / L; if (L < 0.5) continue; this.tr.push({ x, y, ux, uy, L }); for (const [a, b, c] of [[0, 5, '#4f86c6'], [-5, 0, '#c6483a']]) { const e = this.signo(mapa, x, y, ux, uy) > 0 ? 1 : -1; s.tinte(c).cuadro([x - uy * a * e, y + ux * a * e, 1], [X - uy * a * e, Y + ux * a * e, 1], [X - uy * b * e, Y + ux * b * e, 1], [x - uy * b * e, y + ux * b * e, 1], [0, 0, 1]); } l += L; }
    this.cinta = s.malla(this.raya); this.cinta.renderOrder = 6; this.cinta.frustumCulled = false; this.grupo.add(this.cinta);
  }
  /** De qué lado de la linde cae el Oeste: +1 si a la izquierda del recorrido. */
  signo(mapa, x, y, ux, uy) { if (this.sg) return this.sg; let v = 0; for (const p of mapa.parcelas) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < 260) v += ((p[0] - x) * -uy + (p[1] - y) * ux > 0 ? 1 : -1) * (p[5] ? -1 : 1); } return (this.sg = v >= 0 ? 1 : -1); }
  /** Solares del plano que tocan la linde o su franja: donde hay casa en pie, el muro es la casa. */
  pegados(P) {
    this.orilla ??= [...trazado(P.mapa).parcelas.values()].filter((p) => this.tr.some((q) => { const d = Math.max(0, Math.min(q.L, (p.x - q.x) * q.ux + (p.y - q.y) * q.uy)); return Math.hypot(q.x + q.ux * d - p.x, q.y + q.uy * d - p.y) < 34; })).map((p) => p.id);
    return this.orilla.map((id) => P.red.parcelas.get(id)).filter((p) => p && (p.obra || p.d < 2));
  }
  estado(P) {
    const muro = P.unida ? 'resto' : P.muro === 1 ? (P.mes - (P.m.muro ?? 0) < 14 ? 'alambre' : 'muro') : P.muro === 2 ? 'ventanilla' : 'raya', ab = P.unida ? P.unida.cortes.filter((c) => c.ok).length + (P.mes - P.unida.desde > 24 ? 'v' : '') : '', k = `${muro}${ab}${[...P.red.tramos.values()].filter((t) => t.cruza).length}|${muro === 'raya' ? '' : (this.casas = this.pegados(P)).map((p) => p.id).join()}`; if (k === this.clave) return false; this.clave = k; this.modo = muro;
    if (this.m) { this.grupo.remove(this.m); this.m.geometry.dispose(); } const s = new Piezas(), R = P.red, agua = (x, y) => { const c = R.celda(x, y); return c >= 0 && R.base[c] === 5; }; const e = this.sg, C = P.unida?.cortes ?? [], sigue = (x, y) => !(P.unida && C.some((c) => c.ok && Math.hypot(c.x - x, c.y - y) < 45));
    this.torres = []; let n = 0; const casas = this.casas ?? [], pisa = (x, y, m = 13.6) => casas.some((p) => { const dx = x - p.x, dy = y - p.y; if (dx * dx + dy * dy > 420) return false; const c = Math.cos(p.r), q = Math.sin(p.r); return Math.abs(dx * c + dy * q) < m && Math.abs(-dx * q + dy * c) < m; });
    for (const { x, y, ux, uy, L } of this.tr) { const N = Math.max(1, Math.round(L / 6)); for (let i = 0; i < N; i++, n++) {
      const a = (i / N) * L, b = ((i + 1) / N) * L, en = (d, v, h) => [x + ux * d - uy * v * e, y + uy * d + ux * v * e, h], m = (a + b) / 2, [cx, cy] = en(m, 0); if (agua(cx, cy)) { if (n % 4 === 0) { s.tinte('#d8d4c4').barra(en(m, 0, -3.2), en(m, 0, -1.6), 0.9); } continue; } const calle = R.tramoEn(cx, cy, 2); if (muro !== 'raya' && pisa(cx, cy)) continue;
      if (muro === 'raya' || muro === 'ventanilla') { if (calle) { s.tinte('#e9e6dc'); if (n % 2) s.cuadro(en(a, -0.3, 0.36), en(b, -0.3, 0.36), en(b, 0.3, 0.36), en(a, 0.3, 0.36), [0, 0, 1]); } if (n % 14 === 0) { s.tinte('#5a5044').barra(en(m, 1.4, 0), en(m, 1.4, 3), 0.18); s.tinte('#e8e4d8').barra(en(m - 1.3, 1.4, 2.6), en(m + 1.3, 1.4, 2.6), 0.12, 1.3); s.tinte('#2a2a2a').barra(en(m - 1, 1.5, 2.7), en(m + 0.8, 1.5, 2.7), 0.12, 0.16); s.barra(en(m - 1, 1.5, 2.4), en(m + 0.4, 1.5, 2.4), 0.12, 0.16); }
        if (muro === 'ventanilla' && !calle) { s.tinte('#6d7a6a'); s.barra(en(a, 0, 1.1), en(b, 0, 1.1), 0.1, 0.1); s.barra(en(a, 0, 0), en(a, 0, 1.4), 0.2); } if (muro === 'ventanilla' && calle && n % 2 === 0) caseta(s, en, m, e); continue; }
      if (muro === 'alambre') { s.tinte('#6a5a48').barra(en(a, 0, 0), en(a, 0, 2.1), 0.22); s.tinte('#7d7a74'); for (const h of [0.5, 1.1, 1.7, 2.1]) s.barra(en(a, 0, h), en(b, 0, h + (n % 2 ? 0.12 : -0.1)), 0.07); s.barra(en(a, -0.9, 0.2), en(b, 0.9, 1.9), 0.07); s.barra(en(a, 0.9, 1.9), en(b, -0.9, 0.2), 0.07); if (calle) s.tinte('#a39c90').barra(en(a, -2, 0.6), en(b, -2, 0.6), 0.9, 1.2); continue; }
      if (muro === 'resto') { if (!sigue(cx, cy)) continue; if (ab.endsWith?.('v') && azar(Math.floor(n / 9)) > 0.16) { if (calle) continue; s.tinte('#7d7466').cuadro(en(a, -0.4, 0.16), en(b, -0.4, 0.16), en(b, 0.4, 0.16), en(a, 0.4, 0.16), [0, 0, 1]); continue; } if (azar(n) < 0.3) continue; }
      const claro = azar(n) * 0.06; s.tinte(new THREE.Color('#c4c1b6').offsetHSL(0, 0, claro - 0.03).getStyle()); s.barra(en(a + 0.05, 0, 1.75), en(b - 0.05, 0, 1.75), 0.35, 3.5); s.tinte('#cfccc2').barra(en(a, 0, 3.6), en(b, 0, 3.6), 0.75, 0.6);
      { const K = ['#c23a2c', '#2f6fb0', '#e0b030', '#3f9a55', '#c65a94', '#e9e6da', '#26242a'], T = P.mes > 440; if (T) for (let q = 0; q < 3; q++) { const d = a + azar(n * 3 + q) * (b - a - 1.6), h = 0.5 + azar(n * 5 + q) * 1.7; s.tinte(K[(n * 3 + q * 2) % 7]).barra(en(d, 0.2, h), en(d + 1 + azar(n + q) * 2, 0.2, h + azar(n * 7 + q) * 1.2 - 0.4), 0.06, 0.4 + azar(q + n) * 0.8); } }
      if (muro === 'muro' && !pisa(...en(m, -7).slice(0, 2), 15) && !pisa(...en(m, -14).slice(0, 2), 15)) { s.tinte('#b9ae93').cuadro(en(a, -14, 0.34), en(b, -14, 0.34), en(b, -0.4, 0.34), en(a, -0.4, 0.34), [0, 0, 1]); s.tinte('#8e8b82').barra(en(a, -14, 1.2), en(b, -14, 1.2), 0.2, 2.4); if (n % 5 === 0) { s.tinte('#4a4d4c').barra(en(m, -7, 0), en(m, -7, 7), 0.24); s.tinte('#fff1c0').barra(en(m - 0.6, -7, 7), en(m + 0.6, -7, 7), 0.5, 0.3); } if (n % 44 === 20) torre(s, en, m); }
    } }
    if (muro === 'muro' || muro === 'alambre' || muro === 'ventanilla') { let k2 = 0; for (const t of R.tramos.values()) { if (t.tipo < 2 || k2 > 5) continue; const A = R.nodos.get(t.a), B = R.nodos.get(t.b); for (const q of this.tr) { const d = (B.x - A.x) * q.uy - (B.y - A.y) * q.ux; if (Math.abs(d) < 1) continue; const u = ((q.x - A.x) * q.uy - (q.y - A.y) * q.ux) / d, v = ((q.x - A.x) * (B.y - A.y) - (q.y - A.y) * (B.x - A.x)) / d; if (u > 0 && u < 1 && v > 0 && v < q.L) { k2++; const L = t.largo, ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, x = A.x + (B.x - A.x) * u, y = A.y + (B.y - A.y) * u, en = (a, b, h) => [x + ux * a - uy * b, y + uy * a + ux * b, h]; for (const l of [-9, 9]) { s.tinte('#dcd8cc').barra(en(l, 0, 0), en(l, 0, 2.6), 3.2, 3.2); s.tinte('#4a4d4e').barra(en(l - 2, 0, 2.8), en(l + 2, 0, 2.8), 4, 0.4); for (let j = 0; j < 6; j++) s.tinte(j % 2 ? '#c23a2c' : '#f0ede4').barra(en(l, 2 + j * 1.2, 1.2), en(l, 3.2 + j * 1.2, 1.2), 0.2, 0.2); } break; } } } }
    this.m = s.malla(this.mat); this.m.castShadow = this.m.receiveShadow = true; this.grupo.add(this.m); return true;
  }
  /** De lejos la linde se marca con una cinta; de cerca manda lo que hay en el suelo. */
  mover(d, unida) { this.raya.opacity = Math.max(0, Math.min(0.72, (d - 420) / 900)) * (unida ? 0.35 : 1); this.cinta.visible = this.raya.opacity > 0.02; }
}
function caseta(s, en, m, e) { s.tinte('#7d8a78').barra(en(m, 3, 0), en(m, 3, 2.6), 2.2); s.tinte('#3e4240').barra(en(m - 1.5, 3, 2.7), en(m + 1.5, 3, 2.7), 3, 0.3); void e; }
function torre(s, en, m) { s.tinte('#a9a69c').barra(en(m, -10, 0), en(m, -10, 8.5), 1.5); s.barra(en(m - 1.7, -10, 9.6), en(m + 1.7, -10, 9.6), 3.4, 2.4); s.tinte('#3b464c').barra(en(m - 1.8, -10, 9.9), en(m + 1.8, -10, 9.9), 3.6, 1); s.tinte('#7d7b74').barra(en(m - 1.9, -10, 11), en(m + 1.9, -10, 11), 3.8, 0.3); }
