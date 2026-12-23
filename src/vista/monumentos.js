// Edificios singulares. El Mercado Central viene de Blender; el resto se arma aquí con formas sencillas.
import * as THREE from 'three';
import { conDetalle } from './detalle.js';
import { Piezas } from './geometria.js';

const PIEDRA = '#d9c49a', OSCURA = '#b9a274', TEJA = '#bf7248', AZUL = '#33588a';

class Bloque extends Piezas {
  caja(x, y, a, b, h0, h1, color, tapa = color) {
    const q = [[x - a / 2, y - b / 2], [x + a / 2, y - b / 2], [x + a / 2, y + b / 2], [x - a / 2, y + b / 2]];
    this.tinte(color).paredes([q], h0, h1); this.tinte(tapa).tapa([q], h1);
  }

  torre(x, y, r, n, h0, h1, color, corte = false, giro = 0) {
    const t = Array.from({ length: n + 1 }, (_, i) => { const a = giro + (i / n) * (corte ? Math.PI : Math.PI * 2); return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
    if (!corte) t.pop();
    this.tinte(color).paredes([t], h0, h1); this.tapa([t], h1);
  }


  techo(x, y, a, b, h, alto, color) { // a dos aguas, caballete en x
    const k = Math.hypot(alto, b / 2);
    this.tinte(color);
    this.cuadro([x - a / 2, y - b / 2, h], [x + a / 2, y - b / 2, h], [x + a / 2, y, h + alto], [x - a / 2, y, h + alto], [0, -alto / k, b / 2 / k]);
    this.cuadro([x + a / 2, y + b / 2, h], [x - a / 2, y + b / 2, h], [x - a / 2, y, h + alto], [x + a / 2, y, h + alto], [0, alto / k, b / 2 / k]);
    this.tinte(PIEDRA);
    for (const s of [-1, 1]) { const u = x + (s * a) / 2, t = [[u, y - (s * b) / 2, h], [u, y + (s * b) / 2, h], [u, y, h + alto]]; for (const p of t) this.vertice(...p, [s, 0, 0]); }
  }

  cono(x, y, r, h0, h1, color, n = 12) {
    this.tinte(color);
    for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((j) => (j / n) * 6.2832), m = (a + b) / 2; for (const p of [[x + r * Math.cos(a), y + r * Math.sin(a), h0], [x + r * Math.cos(b), y + r * Math.sin(b), h0], [x, y, h1]]) this.vertice(...p, [Math.cos(m) * 0.8, Math.sin(m) * 0.8, 0.6]); }
  }

  cupula(x, y, r, h, color, n = 14) {
    this.tinte(color);
    for (let j = 0; j < 8; j++) for (let i = 0; i < n; i++) {
      const p = (a, e) => [x + r * Math.cos(e) * Math.cos(a), y + r * Math.cos(e) * Math.sin(a), h + r * 1.1 * Math.sin(e)], [a, b] = [i, i + 1].map((k) => (k / n) * 6.2832), [e, f] = [j, j + 1].map((k) => (k / 8) * 1.5708);
      const N = ([u, v, w]) => { const q = [u - x, v - y, (w - h) / 1.21], l = Math.hypot(...q); return q.map((c) => c / l); }, A = p(a, e), B = p(b, e), C = p(b, f), D = p(a, f);
      for (const q of [A, B, C, A, C, D]) this.vertice(...q, N(q));
    }
  }
}

const FORMAS = {
  fabrica(s) { // la sedera de Patraix: naves con dientes de sierra y chimenea de ladrillo
    const L = '#b8714a', C = '#e3cfa2';
    s.caja(0, 0, 88, 40, 0, 9, L, '#a98f6d'); s.caja(0, -20.4, 90, 1, 8.4, 9.8, C); s.caja(-36, -14, 18, 14, 0, 14, L, TEJA); s.caja(-36, -14, 19, 15, 13.4, 14.4, C);
    for (let i = 0; i < 6; i++) { // dientes de sierra
      const x = -20 + i * 11, p = (u, v, h) => [x + u, v, h];
      s.tinte('#8fa9ad').cuadro(p(0, -19, 9), p(0, 20, 9), p(0, 20, 13), p(0, -19, 13), [-1, 0, 0]);
      s.tinte(TEJA).cuadro(p(0, -19, 13), p(10.6, -19, 9), p(10.6, 20, 9), p(0, 20, 13), [0.35, 0, 0.94]);
      s.tinte(L); for (const y of [-19, 20]) for (const q of [p(0, y, 9), p(10.6, y, 9), p(0, y, 13)]) s.vertice(...q, [0, y > 0 ? 1 : -1, 0]);
    }
    for (let i = 0; i < 14; i++) s.caja(-40 + i * 6.2, -20.3, 2.6, 0.7, 2.6, 6.8, '#46545a');
    for (let k = 0; k < 6; k++) s.torre(38, 12, 3.1 - k * 0.27, 8, k * 7, (k + 1) * 7, k % 2 ? '#b3693f' : '#a96138'); s.torre(38, 12, 2.3, 8, 40, 42, C);
  },
  iglesia(s) { // la del pueblo: portada con espadaña de cartela, contrafuertes, capillas, cúpula de teja azul y campanario
    const B = '#efe0bd', R = '#e6cb98', S = '#c9ad78';
    s.caja(-1, 0, 32, 24, 0, 0.5, '#cbb98f'); s.caja(0, 0, 30, 12, 0.5, 11.5, B); s.techo(0, 0, 30.6, 13.4, 11.4, 3.6, TEJA);
    for (const y of [-8.2, 8.2]) { s.caja(1, y, 24, 4.6, 0.5, 5.6, B); s.caja(1, y + Math.sign(y) * 0.2, 24.8, 5.4, 5.5, 5.9, S); s.tinte(TEJA).cuadro([-11.4, y + Math.sign(y) * 2.9, 5.9], [13.4, y + Math.sign(y) * 2.9, 5.9], [13.4, y - Math.sign(y) * 2.4, 7.6], [-11.4, y - Math.sign(y) * 2.4, 7.6], [0, Math.sign(y) * 0.3, 0.95]); for (const x of [-9, -3, 3, 9]) { s.caja(x, y - Math.sign(y) * 1.6, 1.1, 2.4, 5.6, 10.4, R); s.caja(x + 3, y + Math.sign(y) * 2.32, 1.6, 0.1, 2.4, 4.4, '#3d4a55'); s.caja(x + 3, Math.sign(y) * 6.05, 1.4, 0.1, 8, 10, '#3d4a55'); } }
    s.caja(-15.6, 0, 1.4, 14, 0, 12.5, B); for (const [a, h] of [[12, 13.4], [9, 14.6], [5.5, 15.9]]) s.caja(-15.6, 0, 1.2, a, h - 1.2, h, B); s.caja(-15.7, 0, 1.7, 14.6, 12.1, 12.6, S);
    for (const y of [-5.6, 5.6]) s.caja(-16.2, y, 0.5, 1.2, 0, 12.2, R); s.caja(-16.3, 0, 0.6, 5.4, 0, 6.8, R); s.caja(-16.5, 0, 0.5, 6, 6.6, 7.2, S); s.caja(-16.66, 0, 0.2, 2.7, 0.3, 4.6, '#5a3b26'); s.torre(-16.35, 0, 1.5, 12, 8.6, 8.7, S);
    s.caja(-16.42, 0, 0.1, 2.2, 8.6, 10.8, '#33586f'); s.caja(-15.6, 0, 0.18, 0.18, 15.9, 18, '#44494c'); s.caja(-15.6, 0, 0.16, 1.1, 17, 17.2, '#44494c');
    const [x, y] = [-11.5, 10.6]; // campanario en cuatro cuerpos
    s.caja(x, y, 6.4, 6.4, 0, 1.4, S); s.caja(x, y, 5.8, 5.8, 1.4, 15, B); s.caja(x, y, 6.7, 6.7, 14.6, 15.3, S); s.caja(x, y, 5.4, 5.4, 15.3, 21, R); s.caja(x, y, 6.5, 6.5, 20.8, 21.5, S);
    for (const [a, b, c, d] of [[2.72, 0, 0.1, 2], [-2.72, 0, 0.1, 2], [0, 2.72, 2, 0.1], [0, -2.72, 2, 0.1]]) { s.caja(x + a, y + b, c, d, 16.2, 19.6, '#4b3c2c'); s.caja(x + a * 0.96, y + b * 0.96, 1, 1, 17, 18.4, '#9c7a32'); }
    for (const a of [-2.8, 2.8]) for (const b of [-2.8, 2.8]) s.cono(x + a, y + b, 0.45, 21.5, 23.2, S, 6); s.torre(x, y, 2.3, 8, 21.5, 24, B); s.cupula(x, y, 2.5, 24, AZUL, 22); s.caja(x, y, 0.16, 0.16, 26.6, 29, '#44494c'); s.caja(x, y, 0.16, 1, 28, 28.2, '#44494c');
    s.torre(8.5, 0, 5.4, 8, 11.5, 16, B); s.torre(8.5, 0, 5.9, 8, 15.7, 16.2, S); for (let i = 0; i < 8; i++) { const a = (i + 0.5) * 0.7854; s.caja(8.5 + Math.cos(a) * 5.02, Math.sin(a) * 5.02, 0.9, 0.9, 13, 15, '#3d4a55'); }
    s.cupula(8.5, 0, 5.4, 16.2, AZUL, 32); s.torre(8.5, 0, 1, 8, 21.8, 23.6, B); s.cono(8.5, 0, 1.3, 23.6, 25.2, AZUL, 8);
  },
};

/** El solar del Mercado Central, vallado hasta que se construye. */
function solar(x, y, a, b) {
  const s = new Bloque();
  s.tinte('#cdb588').tapa([[[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]]], 0.2);
  for (const [u, v, l, m] of [[0, -b / 2, a, 0.5], [0, b / 2, a, 0.5], [-a / 2, 0, 0.5, b], [a / 2, 0, 0.5, b]]) s.caja(u, v, l, m, 0, 2.2, '#e7dcc2');
  s.caja(0, -b / 2 - 1, 22, 0.6, 4, 11, '#1b3f8b'); s.caja(0, -b / 2 - 1.4, 20, 0.3, 5, 10, '#fdfcf7'); for (const u of [-9, 9]) s.caja(u, -b / 2 - 0.8, 0.8, 0.8, 0, 4, '#6b5236');
  return s;
}

/** La falla de la plaza: se ve en febrero y marzo. */
function falla() {
  const s = new Bloque();
  s.caja(0, 0, 9, 9, 0, 1.4, '#e8730c'); s.caja(0, 0, 7, 7, 1.4, 4, '#2d86c4'); s.torre(0, 0, 2.4, 8, 4, 11, '#f0c75a'); s.torre(0, 0, 3.4, 8, 11, 12, '#c0341d');
  s.caja(0, 0, 3.4, 2.4, 12, 17, '#1b3f8b'); s.torre(0, 0, 1.7, 8, 17, 20, '#f1c7a0'); s.cono(0, 0, 2.3, 20, 23, '#2e8540', 8); // el ninot gordo, con corbata
  s.caja(0, -1.3, 0.7, 0.3, 13, 16.5, '#c0341d'); s.caja(2.6, 0, 2.2, 1, 15, 16, '#1b3f8b'); s.caja(-2.6, 0, 2.2, 1, 15, 16, '#1b3f8b');
  [[-5, -5, '#d94f8a'], [5, -5, '#5fae4b'], [5, 5, '#e0a11b'], [-5, 5, '#9b59a8']].forEach(([x, y, c]) => { s.caja(x, y, 1.6, 1.6, 0, 3.4, c); s.torre(x, y, 0.9, 6, 3.4, 5, '#f1c7a0'); });
  return s;
}

export class Monumentos {
  constructor(mapa, modelos) {
    this.grupo = new THREE.Group(); this.casco = mapa.casco;
    const mat = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'fino');
    this.falla = falla().malla(mat); this.falla.position.set(mapa.casco[0] - 18, 0, -(mapa.casco[1] - 28)); this.falla.castShadow = true; this.grupo.add(this.falla);
    for (const [k, [x, y, a, b, grados]] of Object.entries(mapa.hitos)) {
      const poner = (m, giro) => { m.position.set(x, 0, -y); m.rotation.y = ((grados + giro) * Math.PI) / 180; m.castShadow = m.receiveShadow = true; this.grupo.add(m); return m; };
      if (k === 'mercado') { this.mercado = poner(new THREE.Mesh(modelos.mercado, mat), 180); this.solar = poner(solar(x, y, a, b).malla(mat), 180); } else { const s = new Bloque(); FORMAS[k](s); poner(s.malla(mat), 0); }
    }
  }

  /** La falla se planta en el hueco libre más cercano a la plaza: ni en la calle ni encima de nadie. */
  plantar(red) {
    if (this.plantada === red.cambio) return; this.plantada = red.cambio; const [cx, cy] = this.casco;
    for (let R = 0; R < 160; R += 6) for (let i = 0; i < Math.max(1, R / 3); i++) {
      const g = (i / Math.max(1, R / 3)) * 6.283, x = cx - 18 + Math.cos(g) * R, y = cy - 28 + Math.sin(g) * R; let cabe = true;
      for (let u = -10; u <= 10 && cabe; u += 2.5) for (let v = -10; v <= 10 && cabe; v += 2.5) { const p = red.parcelaEn(x + u, y + v); cabe = red.que(x + u, y + v) !== 1 && !(p && (p.n || p.obra)) && red.que(x + u, y + v) !== 4 && !red.tramoEn(x + u, y + v, 9); }
      if (cabe) { this.falla.position.set(x, 0, -y); return; }
    }
  }

  estado(P) {
    this.falla.visible = P.fiestas.includes('fallas') && [1, 2].includes(P.luna() % 12); if (this.falla.visible) this.plantar(P.red);
    const hecho = P.hechos.includes('mercado'), obra = P.enCurso?.id === 'mercado' ? P.enCurso.lleva / 15 : 0;
    this.solar.visible = !hecho; this.mercado.visible = hecho || obra > 0;
    this.mercado.scale.y = hecho ? 1 : Math.max(0.06, obra); // va subiendo mientras se construye
  }
}
