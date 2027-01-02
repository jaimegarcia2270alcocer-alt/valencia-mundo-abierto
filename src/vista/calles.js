// Dibuja la red de calles, los puentes, el mapa de tráfico y las líneas de autobús.
import { CLASES, minutosCruce } from '../simulacion/urgencias.js';
import { ANCHO_VIA } from '../simulacion/vias.js';
import * as THREE from 'three';
import { conDetalle, conHoyos, noche as NOCHE } from './detalle.js';
import { ALTO, LIBRE, alturaEn } from '../simulacion/niveles.js';
import { Piezas } from './geometria.js';
import { TIPOS } from '../simulacion/red.js';
import { carga, cargaPie, rutaLinea } from '../simulacion/trafico.js';

const LADO = 520;
const ASFALTO = ['#a58b63', '#6e6b67', '#63615f', '#59585a', '#8f8371'];
export const colorCarga = (c) => new THREE.Color().setHSL(0.33 * Math.max(0, 1 - Math.max(0, c - 0.25) / 0.85), 0.82, 0.45);
export const COLOR_LINEA = ['#c8342b', '#1f6fb2', '#e08a1e', '#2f8a57', '#8b5fb0', '#d86f9a', '#2fa79a', '#b9a02c', '#5a6b8c', '#a3552c', '#6fae3c', '#444b50', '#e0574a'];
const LISO = () => conHoyos(conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true }), 'calle'));

function disco(s, x, y, r, h, n = 18) {
  s.tapa([Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.2832), y + r * Math.sin((i / n) * 6.2832)])], h);
}

export class Calles {
  constructor() {
    this.grupo = new THREE.Group();
    this.calor = null; this.bus = null; this.arboles = []; this.mallas = []; this.liso = LISO(); this.obra = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'calle');
    this.boca = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp, side: THREE.DoubleSide });
    this.luces = [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial()]; // los semáforos se turnan: unos en verde y otros en rojo
  }

  quitar(m) { if (m) { this.grupo.remove(m); m.geometry.dispose(); m.material.dispose(); } }

  rehacer(red, pasos = [], estaciones = []) {
    const ocupado = (x, y) => red.que(x, y) === 3 || estaciones.some(([a, b, r, L]) => { const X = x - a, Y = y - b, c = Math.cos(r), s = Math.sin(r); return Math.abs(X * c + Y * s) < L + 6 && Math.abs(Y * c - X * s) < 27; });
    // la ciudad se corta en cuadros: solo se dibujan los que se ven, y las farolas solo cerca
    const cuadros = new Map(), en = (x, y) => { const k = `${Math.floor(x / LADO)},${Math.floor(y / LADO)}`; if (!cuadros.has(k)) cuadros.set(k, [new Piezas(), new Piezas()]); return cuadros.get(k); };
    let s, f;
    this.arboles = []; const faroles = [];
    const n = [...red.nodos.values()], medio = (o) => (o.c === 2 && o.tramos.length > 2 ? red.radioRotonda(o) : Math.max(...o.tramos.map((i) => TIPOS[red.tramos.get(i).tipo].medio))), focos = [new Piezas(), new Piezas()];
    const altas = [...red.tramos.values()].filter((t) => t.alto);
    for (const t of red.tramos.values()) t.tapada = !t.alto && t.tipo > 1 && altas.some((q) => red.arropa(t, q.tipo) && [0.02, 0.25, 0.5, 0.75, 0.98].some((u) => this.debajo(red, t, u * t.largo, [q])));
    const tapa = (t, d) => t.tapada && this.debajo(red, t, d, altas);
    for (const o of n) if (!o.nivel) disco(en(o.x, o.y)[0].tinte('#cbbfa6'), o.x, o.y, medio(o) + 2.4, 0.12);
    for (const t of red.tramos.values()) {
      if (t.alto) continue;
      const A = red.nodos.get(t.a), B = red.nodos.get(t.b), T = TIPOS[t.tipo], ux = (B.x - A.x) / t.largo, uy = (B.y - A.y) / t.largo;
      [s, f] = en((A.x + B.x) / 2, (A.y + B.y) / 2);
      const P = (d, l, h) => [A.x + ux * d - uy * l, A.y + uy * d + ux * l, h], L = t.largo;
      const franja = (d0, d1, l0, l1, h) => s.cuadro(P(d0, l0, h), P(d1, l0, h), P(d1, l1, h), P(d0, l1, h), [0, 0, 1]);
      s.tinte(t.tipo ? '#cbbfa6' : '#b9a273'); franja(0, L, -T.medio - 2.4, T.medio + 2.4, 0.12);
      s.tinte(ASFALTO[t.tipo]); franja(0, L, -T.medio, T.medio, 0.24);
      const da = red.despeje(t, t.a), db = red.despeje(t, t.b), ra = Math.max(medio(A), da) + 1, rb = Math.max(medio(B), db) + 1, via = pasos.filter((p) => p.t === t.id), enVia = (d) => via.some((p) => Math.abs(p.s - d) < (ANCHO_VIA / 2 + 1 + T.medio * Math.abs(p.cot) * p.seno) / Math.max(0.25, p.seno));
      if (t.peatonal) { // losa clara con cenefa de barro, naranjos, bancos y farolas
        s.tinte('#d8c8a6'); franja(0, L, -T.medio - 0.2, T.medio + 0.2, 0.27); s.tinte('#b9694a'); for (const l of [-1, 1]) franja(0, L, l * (T.medio - 0.9) - 0.25, l * (T.medio - 0.9) + 0.25, 0.3);
        s.tinte('#c4ad84'); for (let d = ra; d < L - rb; d += 7) franja(d, d + 0.45, -T.medio + 1.2, T.medio - 1.2, 0.3); for (let d = ra + 10; d < L - rb - 6; d += 28) for (const l of t.tipo === 2 ? [-1, 1] : [0]) { s.tinte('#a8674c'); franja(d, d + 2, l * 4 - 1, l * 4 + 1, 0.32); s.tinte('#6f8794'); franja(d + 0.45, d + 1.55, l * 4 - 0.55, l * 4 + 0.55, 0.34); }
        for (let d = ra + 6, k = 0; d < L - rb - 5; d += 13, k++) { const l = (k % 2 ? 1 : -1) * (T.medio - (t.tipo === 4 ? 0.4 : 1.9)); if (k % 3 < 2 && t.tipo !== 4) this.arboles.push({ x: P(d, l)[0], y: P(d, l)[1], h: 0.25, e: t.tipo === 2 ? 5.6 : 4, k: t.tipo === 2 && k % 3 ? 'arbol' : 'naranjo', g: d });
          else { f.tinte('#3d4a4a').barra(P(d, l, 0.1), P(d, l, 4.4), 0.18); f.tinte('#fff3c4').barra(P(d, l, 4.4), P(d, l, 4.9), 0.5); faroles.push(P(d, l, 0.5)); }
          if (t.tipo !== 4) f.tinte('#8a5a34').barra(P(d + 4, l, 0.55), P(d + 6.2, l, 0.55), 0.6, 0.12); }
        continue;
      }
      if (t.bici) { const w = t.tipo === 1 ? 1.5 : 2.2, k = T.medio - w - 0.2; const i = da ? ra : 0, j = L - (db ? rb : 0); if (j > i) { s.tinte('#a8432f'); franja(i, j, k, k + w, 0.31); s.tinte('#f4f1e6'); franja(i, j, k - 0.22, k, 0.33); } for (let d = ra + 5; d < L - rb - 4; d += 24) franja(d, d + 2.4, k + w / 2 - 0.35, k + w / 2 + 0.35, 0.34); }
      s.tinte('#e9e4d4');
      const cebras = red.cebras(t), cerca = (d, w) => cebras.some((c) => c !== null && d + w > c - 1.5 && d < c + 4.5) || via.some((p) => Math.abs(p.s - d - w / 2) < (p.M ?? 9) + 8), ini = ra + 4, fin = L - rb - 6; // las rayas no pisan pasos de peatones ni vías
      if ((t.tipo === 1 || t.tipo === 2) && fin - ini > 16) for (let d = ini; d < fin; d += 13) if (!tapa(t, d) && !cerca(d, 5)) franja(d, d + 5, -0.22, 0.22, 0.3);
      if (t.tipo === 2 && fin - ini > 16) for (const l of [-5, 5]) for (let d = ini; d < fin; d += 13) if (!cerca(d, 4)) franja(d, d + 4, l - 0.15, l + 0.15, 0.3);
      for (const [d, o] of [[cebras[0], A], [cebras[1], B]]) if (d !== null && !enVia(d) && !(t.tapada && o.tramos.some((i) => red.tramos.get(i).alto))) for (let k = -T.medio + 1; k < T.medio - 0.8; k += 1.8) franja(d, d + 3, k, k + 0.9, 0.3);
      s.tinte('#e9e4d4'); for (const [o, d, l] of [[A, ra - 1.5, 1], [B, L - rb + 1, -1]]) if (o.c === 2 && o.tramos.length > 2 && T.medio > 5 && !enVia(d)) for (let k = 0.5; k < T.medio - 1; k += 1.5) franja(d, d + 0.5, Math.min(l * k, l * (k + 0.9)), Math.max(l * k, l * (k + 0.9)), 0.37); // ceda el paso
      if (t.tipo === 3) {
        s.tinte('#8a9c50'); if (!t.tapada) franja(ra + 5, Math.max(ra + 5, L - rb - 5), -3.4, 3.4, 0.45); else for (let d = ra + 5; d + 6 < L - rb - 5; d += 6) if (!tapa(t, d) && !tapa(t, d + 6)) franja(d, d + 6, -3.4, 3.4, 0.45);
        if (!t.puente) for (let d = ra + 10; d < L - rb - 8; d += 13) if (!tapa(t, d) && !enVia(d)) this.arboles.push({ x: P(d, 0)[0], y: P(d, 0)[1], h: 0.3, e: 6.5, k: Math.round(d) % 3 ? 'arbol' : 'palmera', g: d });
      }
      if ((t.tipo === 1 || t.tipo === 2) && !t.puente) { // árboles en su alcorque, en el borde de la acera: plátanos y naranjos en las avenidas, naranjos al tresbolillo en las calles
        const luz = red.farolas(t), paso = t.tipo === 2 ? 11 : 9.5; let k = Math.round(A.x + B.y) & 3; s.tinte('#7a5c3c');
        for (let d = ra + 9; d < L - rb - 7; d += paso, k++) for (const l of t.tipo === 2 ? [-1, 1] : [k % 2 ? 1 : -1]) {
          const [x, y] = P(d, l * (T.medio + 0.55)); if (enVia(d) || tapa(t, d) || cerca(d - 1, 2) || luz.some(([e, q]) => q * l > 0 && Math.abs(e - d) < 3.2) || red.asfalto(x, y, t, 1.6) || via.some((p) => Math.abs(p.s - d) < (p.M ?? 9) + 7) || ocupado(x, y)) continue;
          franja(d - 0.5, d + 0.5, l * (T.medio + 0.1), l * (T.medio + 1), 0.14); const g = (k + (l > 0 ? 1 : 0)) % 3; this.arboles.push({ x, y, h: 0.12, e: t.tipo === 2 ? (g ? 5.6 : 4) : 3.5 + (k % 5) * 0.12, k: t.tipo === 2 && g ? 'arbol' : 'naranjo', g: d });
        }
      }
      for (const [d, q] of red.farolas(t)) { if (enVia(d)) continue; const l = (T.medio + 0.75) * q, i = l - Math.sign(l) * 2.4;
        f.tinte('#3d4a4a').barra(P(d, l, 0.1), P(d, l, 6.2), 0.22); f.barra(P(d, l, 6.2), P(d, i, 6.5), 0.16); f.tinte('#fff3c4').barra(P(d, i - 0.4, 6.35), P(d, i + 0.4, 6.35), 0.5, 0.3); faroles.push(P(d, i, 0.5));
      }
      for (const [o, d, q] of [[A, cebras[0] === null ? ra + 0.5 : cebras[0] + 4, 1], [B, cebras[1] === null ? L - rb - 0.5 : cebras[1] - 1, -1]]) if (o.c === 1 && o.tramos.length > 2 && !red.asfalto(P(d, -(T.medio + 1) * q)[0], P(d, -(T.medio + 1) * q)[1], t)) { // semáforos
        const l = -(T.medio + 1) * q, turno = o.tramos.indexOf(t.id) % 2;
        f.tinte('#2b3133').barra(P(d, l, 0.1), P(d, l, 5.4), 0.28); f.barra(P(d, l, 5.4), P(d, l + q * 3.2, 5.4), 0.2); f.barra(P(d, l + q * 3.2, 3.9), P(d, l + q * 3.2, 5.9), 0.9);
        focos[turno].barra(P(d + 0.55 * q, l + q * 3.2, 4.5), P(d + 0.55 * q, l + q * 3.2, 5.3), 0.75, 0.3);
      }
      if (t.puente) {
        const m = T.medio + 2.6;
        for (const l of [-m, m]) { s.tinte('#d8c7a0').barra(P(9, l, -0.7), P(L - 9, l, -0.7), 0.9, 4.2); }
        s.tinte('#b7a47d');
        const celda = (d) => red.base[red.celda(P(d, 0)[0], P(d, 0)[1])] === 5;
        for (let d = 14; d < L - 8; d += 22) if (celda(d)) s.barra([...P(d, -m).slice(0, 2), -4], [...P(d, m).slice(0, 2), -4], 4, 5);
      }
    }
    this.niveles(red, altas);
    for (const o of n) { if (o.nivel) continue; [s] = en(o.x, o.y); s.tinte(ASFALTO[o.tramos.map((i) => red.tramos.get(i).tipo).sort((a, b) => TIPOS[b].medio - TIPOS[a].medio)[0]]); disco(s, o.x, o.y, medio(o), o.c === 2 && o.tramos.length > 2 ? 0.33 : 0.25, o.c === 2 ? 40 : 18);
      if (o.c !== 2 || o.tramos.length < 3) continue;
      const R = red.isla(o); // la rotonda: bordillo, césped, azulejo y una palmera
      s.tinte('#fdfcf7'); disco(s, o.x, o.y, R + 0.5, 0.5, 32); s.tinte('#7fae4c'); disco(s, o.x, o.y, R, 0.62, 32);
      s.tinte('#1b3f8b'); disco(s, o.x, o.y, Math.min(3, R * 0.5), 1, 16); s.tinte('#f0c75a'); disco(s, o.x, o.y, Math.min(2.2, R * 0.35), 1.1, 16);
      this.arboles.push({ x: o.x, y: o.y, h: 1, e: R > 5 ? 8 : 4, k: R > 5 ? 'palmera' : 'naranjo', g: o.id });
      if (R > 6) for (let i = 0; i < 5; i++) this.arboles.push({ x: o.x + Math.cos(i * 1.257) * R * 0.72, y: o.y + Math.sin(i * 1.257) * R * 0.72, h: 0.5, e: 3.2, k: 'naranjo', g: i });
    }
    for (const m of this.focos ?? []) { this.grupo.remove(m); m.geometry.dispose(); }
    this.focos = focos.map((f, i) => f.pos.length && f.malla(this.luces[i])).filter(Boolean); this.focos.forEach((m) => this.grupo.add(m));
    for (const m of this.mallas) { this.grupo.remove(m); m.geometry.dispose(); } this.mallas = [];
    for (const [k, par] of cuadros) par.forEach((c, i) => {
      if (!c.pos.length) return; const m = c.malla(this.liso), [a, b] = k.split(',').map(Number); m.receiveShadow = true; this.grupo.add(m); this.mallas.push(m);
      if (i) m.userData.fino = [(a + 0.5) * LADO, -(b + 0.5) * LADO];
    });
    this.alumbrar(faroles);
  }

  /** Si ese punto de la calle queda debajo de un puente o encima de una boca de túnel que va en su misma dirección. */
  debajo(red, t, d, altas) {
    const A = red.nodos.get(t.a), B = red.nodos.get(t.b), x = A.x + ((B.x - A.x) * d) / t.largo, y = A.y + ((B.y - A.y) * d) / t.largo;
    return altas.some((q) => { const p = red.proyectar(q, x, y); if (p.d > 4 || !q.huella.some(([a, b]) => p.s >= a - 1 && p.s <= b + 1)) return false; const C = red.nodos.get(q.a), D = red.nodos.get(q.b); return Math.abs((D.x - C.x) * (B.y - A.y) - (D.y - C.y) * (B.x - A.x)) < 0.3 * t.largo * q.largo; });
  }

  /** Puentes con pilares, rampas con muro y bocas de túnel hundidas en el suelo. */
  niveles(red, altas) {
    for (const m of [this.puentes, this.bocas, this.hondas]) if (m) { this.grupo.remove(m); m.geometry.dispose(); } this.puentes = this.bocas = this.hondas = null;
    const s = new Piezas(), b = new Piezas(), h = new Piezas(), HORM = '#cfc4ae', LADO2 = '#b9ad95', AZUL = '#1f5fa8';
    for (const n of red.nodos.values()) if (n.nivel > 0) { const m = Math.max(...n.tramos.map((i) => TIPOS[red.tramos.get(i).tipo].medio)), z = n.nivel * ALTO; s.tinte(HORM); disco(s, n.x, n.y, m + 0.7, z + 0.05); s.tinte(ASFALTO[1]); disco(s, n.x, n.y, m, z + 0.22); s.tinte(LADO2).barra([n.x, n.y, 0], [n.x, n.y, z - 1.3], 3.4); }
    for (const t of altas) {
      const A = red.nodos.get(t.a), B = red.nodos.get(t.b), L = t.largo, m = TIPOS[t.tipo].medio, ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, P = (d, l, z) => [A.x + ux * d - uy * l, A.y + uy * d + ux * l, z], H = (d) => alturaEn(t.perfil, d);
      const cortes = new Set([0, L, ...t.perfil.map((p) => p[0]), ...t.huella.flat()]); for (let d = 0; d < L; d += 8) cortes.add(d); const l = [...cortes].sort((p, q) => p - q);
      for (let i = 1; i < l.length; i++) {
        const [d0, d1] = [l[i - 1], l[i]]; if (d1 - d0 < 0.05) continue; const h0 = H(d0), h1 = H(d1), M = (h0 + h1) / 2, tira = (a, c, z, color, sig = 1) => s.tinte(color).cuadro(P(d0, a, h0 + z), P(d1, a, h1 + z), P(d1, c, h1 + z), P(d0, c, h0 + z), [0, 0, sig]);
        const pared = (k, z0, z1, color, sig = Math.sign(k)) => s.tinte(color).cuadro(P(d0, k, z0(d0)), P(d1, k, z0(d1)), P(d1, k, z1(d1)), P(d0, k, z1(d0)), [-uy * sig, ux * sig, 0]);
        if (M < -LIBRE) { h.tinte('#ffffff').cuadro(P(d0, -m, 1.3), P(d1, -m, 1.3), P(d1, m, 1.3), P(d0, m, 1.3), [0, 0, 1]); continue; } // bajo tierra no se ve, salvo al construir
        const hoyo = M < 0;
        tira(-m, m, 0.24, ASFALTO[t.tipo]); for (const k of [-1, 1]) tira(k * (m - 0.75), k * (m - 0.55), 0.3, '#e9e4d4'); if (Math.round(d0 / 8) % 2 === 0) tira(-0.16, 0.16, 0.3, '#f0c75a');
        if (t.tipo > 1) for (const k of [-1, 1]) if (Math.round(d0 / 8) % 2) tira(k * m / 2 - 0.14, k * m / 2 + 0.14, 0.3, '#e9e4d4');
        if (hoyo) { for (const k of [-m, m]) { pared(k, H, () => 0.9, HORM, -Math.sign(k)); pared(k + Math.sign(k) * 0.5, () => 0, () => 0.9, HORM); s.tinte('#e6dcc6').cuadro(P(d0, k, 0.9), P(d1, k, 0.9), P(d1, k + Math.sign(k) * 0.5, 0.9), P(d0, k + Math.sign(k) * 0.5, 0.9), [0, 0, 1]); } b.cuadro(P(d0, -m, 0.5), P(d1, -m, 0.5), P(d1, m, 0.5), P(d0, m, 0.5), [0, 0, 1]); continue; }
        const e = m + 0.6; for (const k of [-1, 1]) { pared(k * m, H, (d) => H(d) + 1, HORM, -k); pared(k * e, M < LIBRE - 1 ? () => 0 : (d) => H(d) - 1.3, (d) => H(d) + 1, M < LIBRE - 1 ? LADO2 : HORM); s.tinte('#e6dcc6').cuadro(P(d0, k * m, h0 + 1), P(d1, k * m, h1 + 1), P(d1, k * e, h1 + 1), P(d0, k * e, h0 + 1), [0, 0, 1]); }
        if (M >= LIBRE - 1) { tira(-e, e, -1.3, LADO2, -1); if (i > 1 && (H(l[i - 2]) + h0) / 2 < LIBRE - 1 || (l[i + 1] && (H(l[i + 1]) + h1) / 2 < LIBRE - 1)) { const d = i > 1 && (H(l[i - 2]) + h0) / 2 < LIBRE - 1 ? d0 : d1; s.tinte(LADO2).cuadro(P(d, -e, 0), P(d, e, 0), P(d, e, H(d) - 0.2), P(d, -e, H(d) - 0.2), [ux * (d === d0 ? 1 : -1), uy * (d === d0 ? 1 : -1), 0]); } }
      }
      for (const [a, c] of t.huella) for (const [d, sig] of [[a, -1], [c, 1]]) if (H(d) <= -LIBRE + 0.4) { // la boca: dintel, banda azul y negro dentro
        s.tinte('#0f1113').cuadro(P(d, -m, H(d)), P(d, m, H(d)), P(d, m, -1.1), P(d, -m, -1.1), [-ux * sig, -uy * sig, 0]); s.tinte(HORM).cuadro(P(d, -m, -1.1), P(d, m, -1.1), P(d, m, 0.9), P(d, -m, 0.9), [-ux * sig, -uy * sig, 0]); s.tinte('#e6dcc6').barra(P(d, -m - 0.5, 0.95), P(d, m + 0.5, 0.95), 0.6, 0.35); s.tinte(AZUL).cuadro(P(d - sig * 0.06, -2.2, -0.9), P(d - sig * 0.06, 2.2, -0.9), P(d - sig * 0.06, 2.2, 0.6), P(d - sig * 0.06, -2.2, 0.6), [-ux * sig, -uy * sig, 0]);
      }
      const ocupa = (x, y) => (red.porTramo?.get(red.lugar(x, y)) ?? []).some((q) => { if (q.alto) return q !== t && q.huella.some(([a, c]) => { const p = red.proyectar(q, x, y); return p.d < TIPOS[q.tipo].medio + 1.5 && p.s >= a && p.s <= c && alturaEn(q.perfil, p.s) < H(L / 2) - 2; }); const p = red.proyectar(q, x, y); if (p.d > TIPOS[q.tipo].medio + 1) return false; const C = red.nodos.get(q.a), D = red.nodos.get(q.b); return Math.abs(((D.x - C.x) * uy - (D.y - C.y) * ux) / q.largo) > 0.35; });
      for (let d = 10; d < L - 6; d += 20) { const z = H(d); if (z < LIBRE) continue; for (const w of [0, 7, -7]) { const [x, y] = P(d + w, 0, 0); if (d + w < 4 || d + w > L - 4 || H(d + w) < LIBRE || ocupa(x, y)) continue; const f = red.base[red.celda(x, y)] === 5 || red.base[red.celda(x, y)] === 1 ? -6 : 0; s.tinte(LADO2).barra([x, y, f], [x, y, H(d + w) - 1.9], 1.7, 1.7); s.barra(P(d + w, -m + 0.6, H(d + w) - 1.6), P(d + w, m - 0.6, H(d + w) - 1.6), 1.6, 0.9); break; } }
      for (let d = 14, k = 0; d < L - 10; d += 34, k++) { const z = H(d); if (z < 2) continue; const q = k % 2 ? 1 : -1; s.tinte('#3d4a4a').barra(P(d, q * (m + 0.3), z), P(d, q * (m + 0.3), z + 6), 0.2); s.barra(P(d, q * (m + 0.3), z + 6), P(d, q * (m - 1.8), z + 6.3), 0.15); s.tinte('#fff3c4').barra(P(d - 0.4, q * (m - 1.9), z + 6.2), P(d + 0.4, q * (m - 1.9), z + 6.2), 0.5, 0.25); }
    }
    if (s.pos.length) { this.puentes = s.malla(this.obra); this.puentes.castShadow = this.puentes.receiveShadow = true; this.grupo.add(this.puentes); }
    if (b.pos.length) { this.bocas = b.malla(this.boca); this.bocas.renderOrder = -20; this.grupo.add(this.bocas); }
    if (h.pos.length) { this.hondas = h.malla(this.matHondo ??= new THREE.MeshBasicMaterial({ color: '#4a78d8', transparent: true, opacity: 0.55, depthTest: false, side: THREE.DoubleSide })); this.hondas.renderOrder = 4; this.hondas.visible = !!this.verHondas; this.grupo.add(this.hondas); }
  }
  /** Los túneles solo se enseñan al construir o derribar. */
  verTuneles(si) { this.verHondas = si; if (this.hondas) this.hondas.visible = si; }

  /** Charcos de luz bajo las farolas, que se encienden al anochecer. */
  alumbrar(faroles) {
    if (this.charcos) { this.grupo.remove(this.charcos); this.charcos.geometry.dispose(); }
    const p = [], u = []; for (const [x, y, h] of faroles) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { p.push(x + a * 13, h, -(y + b * 13)); u.push(a, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    this.matCharco ??= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { luz: { value: 0 } }, vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 q; uniform float luz; void main() { float d = 1. - min(1., length(q)); gl_FragColor = vec4(vec3(1., .66, .30) * d * d * .55 * luz + vec3(1., .8, .5) * pow(d, 12.) * luz * .5, 1.); }' });
    this.charcos = new THREE.Mesh(g, this.matCharco); this.charcos.renderOrder = 3; this.charcos.visible = false; this.grupo.add(this.charcos);
  }

  /** Farolas y semáforos: solo cerca de la cámara. */
  detalle(c, alcance) { for (const m of this.mallas) if (m.userData.fino) m.visible = Math.hypot(m.userData.fino[0] - c.x, m.userData.fino[1] - c.z, c.y) - LADO * 0.7 < 700 * alcance; }

  noche() { const v = Math.max(0, (NOCHE.value - 0.3) / 0.7); if (this.charcos) this.charcos.visible = v > 0; if (this.matCharco) this.matCharco.uniforms.luz.value = v; }

  semaforos(reloj) { const v = reloj % 12 < 6; this.luces[0].color.set(v ? '#35e06a' : '#ff3b2e'); this.luces[1].color.set(v ? '#ff3b2e' : '#35e06a'); }

  /** Pinta por dónde llega el agua o la luz: con color si sobra, naranja si va justa, rojo si falta. */
  verRed(P, k) {
    const color = { agua: '#2f9be0', luz: '#f2c51d' }[k];
    this.verCalor(P.red, true, (t) => { const r = P.redes[t.red]?.[k]; return !t.tipo ? null : !r?.da || r.pide > r.da ? '#d63a2a' : r.pide > r.da * 0.85 ? '#f08a24' : color; });
  }

  verCalor(red, ver, color = ver === 'pie' ? (t) => (t.tipo && !t.alto ? colorCarga(cargaPie(t)) : null) : (t) => colorCarga(carga(t))) {
    this.quitar(this.calor); this.calor = null;
    if (!ver) return;
    const s = new Piezas();
    for (const t of red.tramos.values()) {
      const tono = color(t);
      if (!tono) continue;
      const A = red.nodos.get(t.a), B = red.nodos.get(t.b), m = TIPOS[t.tipo].medio * (t.nivel < 0 ? 0.6 : 1), nx = (-(B.y - A.y) / t.largo) * m, ny = ((B.x - A.x) / t.largo) * m;
      if (t.alto) { const p = t.perfil.length > 2 ? t.perfil : [t.perfil[0], t.perfil.at(-1)], en = (d, q, h) => [A.x + ((B.x - A.x) * d) / t.largo + nx * q, A.y + ((B.y - A.y) * d) / t.largo + ny * q, Math.max(h, 0) + 1.15]; s.tinte(tono); for (let i = 1; i < p.length; i++) s.cuadro(en(p[i - 1][0], -1, p[i - 1][1]), en(p[i][0], -1, p[i][1]), en(p[i][0], 1, p[i][1]), en(p[i - 1][0], 1, p[i - 1][1]), [0, 0, 1]); continue; }
      s.tinte(tono).cuadro([A.x - nx, A.y - ny, 0.9], [B.x - nx, B.y - ny, 0.9], [B.x + nx, B.y + ny, 0.9], [A.x + nx, A.y + ny, 0.9], [0, 0, 1]);
    }
    if (!s.pos.length) return;
    this.calor = s.malla(new THREE.MeshBasicMaterial({ vertexColors: true }));
    this.grupo.add(this.calor);
  }

  /** Cuánto tarda una sirena en llegar a cada calle. */
  verLlegada(P, clase) { const B = CLASES[clase].bien; this.verCalor(P.red, true, (t) => { if (!t.tipo || t.alto) return null; const m = Math.min(minutosCruce(P, clase, t.a), minutosCruce(P, clase, t.b)) / B; return m < 0.6 ? '#2f9a58' : m <= 1 ? '#a9c23f' : m <= 1.5 ? '#f08a24' : '#c9302a'; }); }

  verLineas(P, ver) {
    this.quitar(this.bus); this.bus = null;
    if (!ver || !P.lineas.length) return;
    const s = new Piezas();
    P.lineas.forEach((l, i) => {
      s.tinte(COLOR_LINEA[i % COLOR_LINEA.length]);
      const c = rutaLinea(P, l).map((n) => P.red.nodos.get(n)), h = (l.tipo === 'metro' ? 6 : 1.6) + i * 0.3;
      for (let j = 1; j < c.length; j++) s.barra([c[j - 1].x, c[j - 1].y, h], [c[j].x, c[j].y, h], 3.4, 0.6);
      for (const n of l.paradas) { const o = P.red.nodos.get(n); if (o) { s.tinte('#ffffff'); disco(s, o.x, o.y, 11, h + 0.5); s.tinte(COLOR_LINEA[i % COLOR_LINEA.length]); disco(s, o.x, o.y, 7.5, h + 0.7); } }
    });
    if (!s.pos.length) return;
    this.bus = s.malla(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    this.grupo.add(this.bus);
  }
}
