// Junta muchas piezas en una sola malla. Recibe metros del mapa (x este, y norte, h arriba).
import * as THREE from 'three';

export const aMundo = (x, y, h = 0) => new THREE.Vector3(x, h, -y);

const area = (a) => a.reduce((s, [x, y], i) => {
  const [u, v] = a[(i + 1) % a.length];
  return s + x * v - u * y;
}, 0) / 2;

/** Exterior en sentido antihorario y agujeros al revés. */
export const ordenar = (poligono) => poligono.map((a, i) => (area(a) > 0 === (i === 0) ? a : [...a].reverse()));

const COLORES = new Map(); // cada color se convierte una sola vez
/** Sumidero: acepta piezas y no guarda nada. Sirve para rehacer solo una capa. */
export const NADA = { tinte: () => NADA, vertice() {}, cuadro() {}, tapa() {}, paredes() {}, barra() {} };

export class Piezas {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.col = []; this.color = [1, 1, 1]; }

  tinte(c) { let q = COLORES.get(c); if (!q) { const k = new THREE.Color(c); COLORES.set(c, q = [k.r, k.g, k.b]); } this.color = q; return this; }

  vertice(x, y, h, n, u = 0, v = 0) {
    this.pos.push(x, h, -y); this.nor.push(n[0], n[2], -n[1]); this.uv.push(u, v); this.col.push(this.color[0], this.color[1], this.color[2]);
  }

  cuadro(a, b, c, d, n, uvs = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    const p = [a, b, c, d];
    for (const i of [0, 1, 2, 0, 2, 3]) this.vertice(...p[i], n, ...uvs[i]);
  }

  /** Superficie horizontal. */
  tapa(poligono, h, escala = 1, abajo = false) {
    const v2 = poligono.map((a) => a.map(([x, y]) => new THREE.Vector2(x, y)));
    const todos = poligono.flat(), n = [0, 0, abajo ? -1 : 1];
    for (const t of THREE.ShapeUtils.triangulateShape(v2[0], v2.slice(1))) {
      let [a, b, c] = t.map((i) => todos[i]);
      const giro = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (giro > 0 === abajo) [b, c] = [c, b];
      for (const [x, y] of [a, b, c]) this.vertice(x, y, h, n, x * escala, y * escala);
    }
  }

  /** Paredes verticales de un polígono ya ordenado. uv(largo) -> [u0, u1, v0, v1] */
  paredes(poligono, abajo, arriba, uv = () => [0, 1, 0, 1]) {
    for (const anillo of poligono) {
      anillo.forEach((a, i) => {
        const b = anillo[(i + 1) % anillo.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
        if (l < 0.02) return;
        const [u0, u1, v0, v1] = uv(l);
        this.cuadro([...a, abajo], [...b, abajo], [...b, arriba], [...a, arriba], [dy / l, -dx / l, 0],
          [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      });
    }
  }

  /** Barra recta de a hasta b (con altura), de sección cuadrada. */
  barra(a, b, grosor, alto = grosor) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const lado = Math.abs(d.z) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-d.y, d.x, 0).normalize();
    const alza = new THREE.Vector3().crossVectors(d, lado);
    const en = (p, s, t) => [p[0] + (lado.x * s * grosor + alza.x * t * alto) / 2,
      p[1] + (lado.y * s * grosor + alza.y * t * alto) / 2, p[2] + (lado.z * s * grosor + alza.z * t * alto) / 2];
    const esquinas = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    esquinas.forEach(([s, t], i) => {
      const [s2, t2] = esquinas[(i + 1) % 4], n = new THREE.Vector3()
        .addScaledVector(lado, (s + s2) / 2).addScaledVector(alza, (t + t2) / 2).normalize();
      this.cuadro(en(b, s, t), en(a, s, t), en(a, s2, t2), en(b, s2, t2), [n.x, n.y, n.z]);
    });
    if (Math.min(grosor, alto) < 0.45) return; // las gordas llevan tapas: si no, parecen cajas vacías
    this.cuadro(...esquinas.map(([s, t]) => en(b, s, t)), [d.x, d.y, d.z]); this.cuadro(...[...esquinas].reverse().map(([s, t]) => en(a, s, t)), [-d.x, -d.y, -d.z]);
  }

  malla(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    return new THREE.Mesh(g, material);
  }
}

/** Funde varias capas en una malla que ocupa la mitad de memoria; cada punto recuerda su textura en el cuarto valor del color. */
export function fundirCapas(capas, numero, material) {
  let n = 0, i = 0; const L = Object.entries(capas).filter(([, s]) => s.pos.length); for (const [, s] of L) n += s.pos.length / 3;
  if (!n) return null;
  const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4), g = new THREE.BufferGeometry();
  for (const [k, s] of L) {
    pos.set(s.pos, i * 3); uv.set(s.uv, i * 2); const c = numero[k] ?? 0, N = s.pos.length / 3;
    for (let j = 0; j < N; j++, i++) { for (let q = 0; q < 3; q++) { nor[i * 4 + q] = Math.round(s.nor[j * 3 + q] * 127); col[i * 4 + q] = Math.round(Math.sqrt(Math.min(1, s.col[j * 3 + q])) * 255); } col[i * 4 + 3] = c; }
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 4, true));
  return new THREE.Mesh(g, material);
}
