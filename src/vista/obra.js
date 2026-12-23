// La mesa de dibujo de los edificios.
const PLANTA = 3.3;

/** Herramientas para construir en coordenadas de la parcela: u a lo largo de la calle, v hacia el fondo. */
export class Obra {
  constructor(p, por) {
    this.c = Math.cos(p.r); this.s = Math.sin(p.r); this.p = p; this.por = por; this.k = 1; // k: cuánto se aprieta el fondo
  }

  en(u, w) { const v = w * this.k; return [this.p.x + u * this.c - v * this.s, this.p.y + u * this.s + v * this.c]; }

  n(u, v) { return [u * this.c - v * this.s, u * this.s + v * this.c, 0]; }

  suelo(u0, v0, u1, v1, h, color, capa = 'liso', esc = 0) {
    this.por(capa).tinte(color).cuadro([...this.en(u0, v0), h], [...this.en(u1, v0), h], [...this.en(u1, v1), h], [...this.en(u0, v1), h], [0, 0, 1],
      esc ? [[u0 * esc, v0 * esc], [u1 * esc, v0 * esc], [u1 * esc, v1 * esc], [u0 * esc, v1 * esc]] : undefined);
  }

  /** Caja con fachada en los lados que se piden (d delante, f fondo, i izquierda, r derecha). */
  caja(u0, v0, u1, v1, h0, h1, color, capa = 'liso', techo = '#c9a183', lisos = '') {
    const lado = (a, b, n, l, clave) => {
      const liso = capa === 'liso' || lisos.includes(clave), k = Math.max(1, Math.round(l / 3.6)) / 4, alto = Math.max(1, Math.round((h1 - h0) / PLANTA)) / 4;
      const pared = liso && lisos.includes(clave) && h1 - h0 > 5; // medianera vista
      this.por(pared ? 'medianera' : liso ? 'liso' : capa).tinte(color).cuadro([...this.en(...a), h0], [...this.en(...b), h0], [...this.en(...b), h1], [...this.en(...a), h1], n, pared ? [[0, h0 / 16], [l / 16, h0 / 16], [l / 16, h1 / 16], [0, h1 / 16]] : [[0, 1 - alto], [k, 1 - alto], [k, 1], [0, 1]]);
    };
    lado([u0, v0], [u1, v0], this.n(0, -1), u1 - u0, 'd'); lado([u1, v0], [u1, v1], this.n(1, 0), v1 - v0, 'r');
    lado([u1, v1], [u0, v1], this.n(0, 1), u1 - u0, 'f'); lado([u0, v1], [u0, v0], this.n(-1, 0), v1 - v0, 'i');
    if (techo) this.suelo(u0, v0, u1, v1, h1, techo, h1 > 3 && (u1 - u0) * (v1 - v0) > 30 ? 'terraza' : 'liso', 1 / 8);
  }

  /** Cubierta a dos aguas, con el caballete paralelo a la calle. */
  tejado(u0, v0, u1, v1, h, alto, color, vuelo = 0.5) {
    const s = this.por('teja').tinte(color), m = (v0 + v1) / 2, k = Math.hypot(alto, m - v0), a = v0 - vuelo, b = v1 + vuelo;
    s.cuadro([...this.en(u0, a), h - 0.2], [...this.en(u1, a), h - 0.2], [...this.en(u1, m), h + alto], [...this.en(u0, m), h + alto], [...this.n(0, -alto / k).slice(0, 2), (m - v0) / k], [[u0 / 8, 0], [u1 / 8, 0], [u1 / 8, k / 8], [u0 / 8, k / 8]]);
    s.cuadro([...this.en(u1, b), h - 0.2], [...this.en(u0, b), h - 0.2], [...this.en(u0, m), h + alto], [...this.en(u1, m), h + alto], [...this.n(0, alto / k).slice(0, 2), (m - v0) / k], [[u1 / 8, 0], [u0 / 8, 0], [u0 / 8, k / 8], [u1 / 8, k / 8]]);
    this.por('liso').tinte('#d9a07a').barra([...this.en(u0, m), h + alto], [...this.en(u1, m), h + alto], 0.35, 0.25); // caballete
    const w = this.por('liso').tinte('#e2d2b0');
    for (const [u, q] of [[u0, -1], [u1, 1]]) {
      const t = [[u, v0], [u, v1]]; if (q < 0) t.reverse();
      w.vertice(...this.en(...t[0]), h, this.n(q, 0)); w.vertice(...this.en(...t[1]), h, this.n(q, 0)); w.vertice(...this.en(u, m), h + alto, this.n(q, 0));
    }
  }
}
