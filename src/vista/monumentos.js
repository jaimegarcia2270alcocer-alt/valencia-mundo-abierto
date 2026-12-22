// Edificios singulares. El Mercado Central viene de Blender; el resto se arma aquí con formas sencillas.
import * as THREE from 'three';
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
    for (let j = 0; j < 5; j++) for (let i = 0; i < n; i++) {
      const p = (a, e) => [x + r * Math.cos(e) * Math.cos(a), y + r * Math.cos(e) * Math.sin(a), h + r * 1.1 * Math.sin(e)], [a, b] = [i, i + 1].map((k) => (k / n) * 6.2832), [e, f] = [j, j + 1].map((k) => (k / 5) * 1.5708), m = (e + f) / 2;
      this.cuadro(p(a, e), p(b, e), p(b, f), p(a, f), [Math.cos(m) * Math.cos((a + b) / 2), Math.cos(m) * Math.sin((a + b) / 2), Math.sin(m)]);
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
  iglesia(s) {
    s.caja(0, 0, 30, 14, 0, 11, '#ecdcb8'); s.techo(0, 0, 30, 14, 11, 3.6, TEJA); s.caja(-15.4, 0, 1, 14.6, 0, 15, '#e2cd9f'); s.caja(-16, 0, 0.6, 3, 0, 5, '#5a3b26');
    s.caja(-11, 9, 6, 6, 0, 22, '#e2cd9f'); s.caja(-11, 9, 6.8, 6.8, 15, 16, OSCURA); s.caja(-11, 9, 2, 6.3, 17, 20.5, '#5b4a35'); s.cono(-11, 9, 3.6, 22, 27, AZUL, 8);
    s.torre(9, 0, 5, 10, 11, 15, '#ecdcb8'); s.cupula(9, 0, 5, 15, AZUL, 10);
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
    this.grupo = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.falla = falla().malla(mat); this.falla.position.set(mapa.casco[0] - 18, 0, -(mapa.casco[1] - 28)); this.falla.castShadow = true; this.grupo.add(this.falla);
    for (const [k, [x, y, a, b, grados]] of Object.entries(mapa.hitos)) {
      const poner = (m, giro) => { m.position.set(x, 0, -y); m.rotation.y = ((grados + giro) * Math.PI) / 180; m.castShadow = m.receiveShadow = true; this.grupo.add(m); return m; };
      if (k === 'mercado') { this.mercado = poner(new THREE.Mesh(modelos.mercado, mat), 180); this.solar = poner(solar(x, y, a, b).malla(mat), 180); } else { const s = new Bloque(); FORMAS[k](s); poner(s.malla(mat), 0); }
    }
  }

  estado(P) {
    this.falla.visible = P.fiestas.includes('fallas') && [1, 2].includes(P.luna() % 12);
    const hecho = P.hechos.includes('mercado'), obra = P.enCurso?.id === 'mercado' ? P.enCurso.lleva / 15 : 0;
    this.solar.visible = !hecho; this.mercado.visible = hecho || obra > 0;
    this.mercado.scale.y = hecho ? 1 : Math.max(0.06, obra); // va subiendo mientras se construye
  }
}
