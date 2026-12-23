// La mesa de dibujo de los edificios.
const PLANTA = 3.3;
// azoteas de ciudad: grava, tela asfáltica, rasilla vieja y pintura de caucho; no todas rojas
const GRAVAS = ['#a39c90', '#b39a84', '#8e8982', '#b28a70', '#c2bcae', '#9a8f82', '#a8785f'], ROJIZO = new Set(['#c9a183', '#c08c6c', '#9c9184', '#b08a6c', '#c06d45', '#b98a68', '#a99f8f', '#b9a988', '#b98a68']);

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
      this.por(pared ? 'medianera' : liso ? 'liso' : capa).tinte(color).cuadro([...this.en(...a), h0], [...this.en(...b), h0], [...this.en(...b), h1], [...this.en(...a), h1], n, [[0, 1 - alto], [k, 1 - alto], [k, 1], [0, 1]]);
    };
    lado([u0, v0], [u1, v0], this.n(0, -1), u1 - u0, 'd'); lado([u1, v0], [u1, v1], this.n(1, 0), v1 - v0, 'r');
    lado([u1, v1], [u0, v1], this.n(0, 1), u1 - u0, 'f'); lado([u0, v1], [u0, v0], this.n(-1, 0), v1 - v0, 'i');
    if (!techo) return; const azotea = h1 > 3 && (u1 - u0) * (v1 - v0) > 30, ciudad = azotea && this.p.z !== 5 && this.p.z !== 4 && ROJIZO.has(techo);
    this.suelo(u0, v0, u1, v1, h1, ciudad ? GRAVAS[Math.floor(this.p.s ?? 0) % GRAVAS.length] : techo, azotea ? 'terraza' : 'liso', 1 / 8);
    if (azotea && h1 > 5) this.peto(u0, v0, u1, v1, h1, color);
  }

  /** El murete que cierra una azotea, con su albardilla. */
  peto(u0, v0, u1, v1, h, color, alto = 0.95, g = 0.32) {
    const f = this.por('fino'), q = (u, v, z) => [...this.en(u, v), z], H = h + alto, a = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], b = [[u0 + g, v0 + g], [u1 - g, v0 + g], [u1 - g, v1 - g], [u0 + g, v1 - g]], N = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, n = N[i]; f.tinte(color).cuadro(q(...a[i], h), q(...a[j], h), q(...a[j], H), q(...a[i], H), this.n(...n)); f.cuadro(q(...b[j], h), q(...b[i], h), q(...b[i], H), q(...b[j], H), this.n(-n[0], -n[1]));
      f.tinte('#cfc8ba').cuadro(q(...a[i], H), q(...a[j], H), q(...b[j], H), q(...b[i], H), [0, 0, 1]);
    }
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
