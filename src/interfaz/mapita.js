// El mapa pequeño de la esquina: tu ciudad vista desde arriba, el trozo que miras y un toque para ir a cualquier sitio.
import { SUELO } from '../simulacion/vias.js';
import { sueloDe } from '../simulacion/sitios.js';
import { COLOR_ZONA } from '../vista/edificios.js';

const W = 210, H = 148;
export class Mapita {
  constructor(lienzo, vista) {
    this.c = lienzo; this.v = vista; const d = Math.min(2, devicePixelRatio); lienzo.width = W * d; lienzo.height = H * d; this.g = lienzo.getContext('2d'); this.d = d;
    this.fondo = document.createElement('canvas'); this.fondo.width = lienzo.width; this.fondo.height = lienzo.height;
    const ir = (e) => { if (!this.k) return; const b = lienzo.getBoundingClientRect(), [x, y] = this.a((e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H), t = vista.control.target, c = vista.camara.position; c.x += x - t.x; c.z += -y - t.z; t.x = x; t.z = -y; };
    lienzo.addEventListener('pointerdown', (e) => { this.baja = true; lienzo.setPointerCapture?.(e.pointerId); ir(e); }); lienzo.addEventListener('pointermove', (e) => { if (this.baja) ir(e); }); for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, () => { this.baja = false; });
  }

  /** Encuadre: tu terreno con un poco de margen; crece con la ciudad. */
  encuadrar(P) {
    const [mx, my] = P.red.mapa.casco; let a = mx - 480, b = mx + 480, c = my - 340, d = my + 340;
    for (const n of P.red.nodos.values()) if (n.tramos.length && P.red.esMio(n.x, n.y) && n.tramos.some((t) => P.red.tramos.get(t).tipo)) { a = Math.min(a, n.x - 110); b = Math.max(b, n.x + 110); c = Math.min(c, n.y - 110); d = Math.max(d, n.y + 110); }
    this.k = Math.min(W / (b - a), H / (d - c)); this.x = (a + b) / 2; this.y = (c + d) / 2;
  }

  de(x, y) { return [(x - this.x) * this.k + W / 2, H / 2 - (y - this.y) * this.k]; }

  a(u, v) { return [(u - W / 2) / this.k + this.x, this.y - (v - H / 2) / this.k]; }

  rehacer(P) {
    this.encuadrar(P); const g = this.fondo.getContext('2d'), { mapa } = P.red; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.fillStyle = '#4d6638'; g.fillRect(0, 0, W, H);
    const pol = (a, color) => { g.fillStyle = color; g.beginPath(); for (let i = 0; i < a.length; i += 2) { const q = this.de(a[i], a[i + 1]); if (i) g.lineTo(...q); else g.moveTo(...q); } g.fill(); };
    for (const m of mapa.mar) pol(m[0], '#4f9fc0'); for (const m of mapa.marjal ?? []) pol(m[0], '#6f8f4a'); for (const m of mapa.pinar ?? []) pol(m[0], '#35552c'); for (const m of mapa.lago ?? []) pol(m[0], '#5c9a9c'); for (const m of mapa.cauce) pol(m[0], P.hechos.includes('jardin') ? '#6fae4a' : '#6fa9b8'); if (P.hechos.includes('plansur')) for (const m of mapa.nuevo) pol(m[0], '#6fa9b8');
    const tam = Math.max(2.6, 30 * this.k);
    for (const p of P.red.parcelas.values()) if (p.z && (p.n || p.obra || p.z !== 4)) { const [u, v] = this.de(p.x, p.y); g.fillStyle = p.z === 1 ? ['#ffd9a0', '#f2b46a', '#df8d45'][(p.n || 1) - 1] : p.z === 4 ? '#8aa84a' : COLOR_ZONA[p.z][Math.max(0, (p.n || 1) - 1)]; g.fillRect(u - tam / 2, v - tam / 2, tam, tam); }
    for (const t of P.red.tramos.values()) { const A = P.red.nodos.get(t.a), B = P.red.nodos.get(t.b); g.strokeStyle = t.tipo ? '#fdfcf7' : '#d6c59a'; g.lineWidth = Math.max(0.6, [5, 9, 16, 24, 7][t.tipo] * this.k); g.beginPath(); g.moveTo(...this.de(A.x, A.y)); g.lineTo(...this.de(B.x, B.y)); g.stroke(); }
    for (const k of Object.keys(SUELO)) if (P.hechos.includes(k)) { const [l] = sueloDe(P, k), pista = k === 'aeropuerto'; for (const [ancho, color, raya] of pista ? [[4, '#6b6d70', []]] : [[3, '#2c2a26', []], [1.2, '#e9e2cf', [3, 3]]]) { g.strokeStyle = color; g.lineWidth = ancho; g.setLineDash(raya); g.beginPath(); l.forEach((q, i) => (i ? g.lineTo(...this.de(...q)) : g.moveTo(...this.de(...q)))); g.stroke(); } g.setLineDash([]); }
    this.version = `${P.red.cambio}|${P.semana >> 2}|${P.hechos.length}`; this.P = P;
  }

  pintar(P) {
    if (this.P !== P || this.version !== `${P.red.cambio}|${P.semana >> 2}|${P.hechos.length}`) this.rehacer(P);
    const { g, d } = this, t = this.v.control.target, o = this.v.camara.position; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.fondo, 0, 0); g.setTransform(d, 0, 0, d, 0, 0);
    const D = Math.min(3000, this.v.distancia()), a = Math.atan2(-(t.z - o.z), t.x - o.x), ang = Math.min(0.75, 0.36 * this.v.camara.aspect), base = [o.x, -o.z], L = Math.hypot(t.x - o.x, t.z - o.z) + D * 0.55, c = Math.max(0, L - D * 1.1);
    const p = [[c, -ang], [L, -ang], [L, ang], [c, ang]].map(([r, q]) => this.de(base[0] + Math.cos(a + q) * r, base[1] + Math.sin(a + q) * r));
    g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fillStyle = '#ffffff33'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#f0c21d'; g.stroke();
  }
}
