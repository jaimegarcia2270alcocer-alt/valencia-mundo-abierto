// La red de calles y las parcelas que nacen a sus lados. Coordenadas del mapa en metros: x este, y norte.
export const TIPOS = [
  { nombre: 'Camino', medio: 4, capacidad: 120, velocidad: 7.5, coste: 0.6, cuidado: 0.0035 },
  { nombre: 'Calle', medio: 6, capacidad: 270, velocidad: 8.5, coste: 2, cuidado: 0.011 },
  { nombre: 'Avenida', medio: 10, capacidad: 760, velocidad: 12.5, coste: 5, cuidado: 0.024 },
  { nombre: 'Gran vía', medio: 15, capacidad: 1700, velocidad: 14, coste: 10, cuidado: 0.043 },
  { nombre: 'Carrer viejo', medio: 3.4, capacidad: 120, velocidad: 5.5, coste: 2, cuidado: 0.008 }, // las de la Ciutat Vella: lleva agua y luz, pero es estrecha
]; // coste y cuidado mensual, en miles de pesetas por metro
export const ZONA = { LIBRE: 0, VIVIENDA: 1, COMERCIO: 2, TALLER: 3, HUERTA: 4, SERVICIO: 5 };
export const FRENTE = 26, FONDO = 26, FONDO_HUERTA = 44, ACERA = 2;
const CELDA = 4, AGUA = 1, CALLE = 2, PARCELA = 3, HITO = 4, CAUCE = 5, MURO = 6;
export const BLOQUE = 900; // lado de cada terreno que se compra
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

export function dentroDe(anillo, x, y) {
  let d = false;
  for (let i = 0, j = anillo.length - 2; i < anillo.length; j = i, i += 2) {
    const [xi, yi, xj, yj] = [anillo[i], anillo[i + 1], anillo[j], anillo[j + 1]];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
  }
  return d;
}

/** Parte un lienzo en tramos rectos y deja libre el hueco de las puertas, que están en las puntas. */
const HUECO = 17;
function trocear(pts) {
  const l = [];
  for (let i = 1; i < pts.length; i++) {
    let [x, y] = pts[i - 1], [X, Y] = pts[i]; const L = Math.hypot(X - x, Y - y), ux = (X - x) / L, uy = (Y - y) / L;
    if (i === 1) { x += ux * HUECO; y += uy * HUECO; } if (i === pts.length - 1) { X -= ux * HUECO; Y -= uy * HUECO; }
    l.push({ x: (x + X) / 2, y: (y + Y) / 2, r: Math.atan2(uy, ux), largo: Math.hypot(X - x, Y - y) });
  }
  return l;
}

export class Red {
  constructor(mapa) {
    this.mapa = mapa;
    [this.x0, this.y0, this.x1, this.y1] = mapa.limite;
    this.ancho = Math.ceil((this.x1 - this.x0) / CELDA);
    this.alto = Math.ceil((this.y1 - this.y0) / CELDA);
    this.base = new Uint8Array(this.ancho * this.alto);
    for (const [lista, valor] of [[mapa.mar, AGUA], [mapa.nuevo, AGUA], [mapa.cauce, CAUCE]]) for (const p of lista) this.rellenar(p, valor);
    for (const [x, y, a, b, g] of Object.values(mapa.hitos)) this.rect(this.base, x, y, (g * Math.PI) / 180, a + 8, b + 8, () => HITO);
    const { lienzos = [], puertas = [] } = mapa.muralla ?? {};
    this.lienzos = lienzos.map(([nombre, pts], i) => ({ i, nombre, pts, trozos: trocear(pts) })); this.puertas = puertas;
    this.recinto = lienzos.flatMap(([, pts]) => pts.slice(0, -1).flat()); // el polígono de la Ciutat Vella
    this.muralla = lienzos.map(() => 0); // 0 en ruinas, 1 rehabilitado, 2 derribado
    this.suelo = this.base.slice(); this.levantarMuros();
    this.nodos = new Map(); this.tramos = new Map(); this.parcelas = new Map();
    this.siguiente = 1; this.cambio = 0;
    this.terrenos = new Set(['0,0']); this.abierto = false; // «abierto» permite construir fuera de lo tuyo al preparar la partida
  }

  /** La muralla ocupa suelo mientras siga en pie, menos en las puertas. */
  levantarMuros() { for (const l of this.lienzos) if (this.muralla[l.i] < 2) for (const t of l.trozos) this.rect(this.suelo, t.x, t.y, t.r, t.largo, 9, () => MURO); }

  muroEn(x, y, margen = 11) {
    for (const l of this.lienzos) if (this.muralla[l.i] < 2) for (const t of l.trozos) { const c = Math.cos(t.r), s = Math.sin(t.r), dx = x - t.x, dy = y - t.y; if (Math.abs(dx * c + dy * s) < t.largo / 2 + 4 && Math.abs(-dx * s + dy * c) < margen) return l; }
    return null;
  }

  intramuros(x, y) { return this.recinto.length > 0 && dentroDe(this.recinto, x, y); }

  /** Cambia el estado de un lienzo y rehace el suelo de alrededor. */
  obraMuro(i, estado) {
    this.muralla[i] = estado; const p = this.lienzos[i].pts, X = p.map((q) => q[0]), Y = p.map((q) => q[1]), z = [Math.min(...X) - 60, Math.min(...Y) - 60, Math.max(...X) + 60, Math.max(...Y) + 60];
    this.repasar([...this.tramos.values()].filter((t) => [t.a, t.b].some((n) => { const q = this.nodos.get(n); return q.x > z[0] && q.x < z[2] && q.y > z[1] && q.y < z[3]; })), true, z);
  }

  celda(x, y) {
    const i = Math.floor((x - this.x0) / CELDA), j = Math.floor((y - this.y0) / CELDA);
    return i < 0 || j < 0 || i >= this.ancho || j >= this.alto ? -1 : j * this.ancho + i;
  }

  que(x, y) { const c = this.celda(x, y); return c < 0 ? AGUA : this.suelo[c]; }

  rellenar(poligono, valor) {
    for (let j = 0; j < this.alto; j++) {
      const y = this.y0 + (j + 0.5) * CELDA, cortes = [];
      for (const a of poligono) for (let i = 0, k = a.length - 2; i < a.length; k = i, i += 2) {
        if (a[i + 1] > y !== a[k + 1] > y) cortes.push(((a[k] - a[i]) * (y - a[i + 1])) / (a[k + 1] - a[i + 1]) + a[i]);
      }
      cortes.sort((p, q) => p - q);
      for (let n = 0; n + 1 < cortes.length; n += 2) {
        const i0 = limitar(Math.floor((cortes[n] - this.x0) / CELDA), 0, this.ancho), i1 = limitar(Math.ceil((cortes[n + 1] - this.x0) / CELDA), 0, this.ancho);
        this.base.fill(valor, j * this.ancho + i0, j * this.ancho + i1);
      }
    }
  }

  /** Recorre las celdas de un rectángulo girado. f(valor) devuelve el nuevo valor. Si f da null, para y devuelve false. */
  rect(capa, x, y, r, largo, ancho, f) {
    const c = Math.cos(r), s = Math.sin(r), na = Math.max(1, Math.ceil(largo / 3)), nb = Math.max(1, Math.ceil(ancho / 3));
    for (let i = 0; i <= na; i++) for (let j = 0; j <= nb; j++) {
      const a = (i / na - 0.5) * largo, b = (j / nb - 0.5) * ancho, k = this.celda(x + a * c - b * s, y + a * s + b * c);
      if (k < 0) return false;
      const v = f(capa[k]);
      if (v === null) return false;
      capa[k] = v;
    }
    return true;
  }

  // ---- terreno ----
  bloque(x, y) { const [mx, my] = this.mapa.casco; return [Math.floor((x - mx) / BLOQUE + 0.5), Math.floor((y - my) / BLOQUE + 0.5)]; }

  esMio(x, y) { return this.terrenos.has(this.bloque(x, y).join()); }

  /** Los terrenos que ocupa la Ciutat Vella: se compran de una vez. */
  get vella() { return this._vella ??= [...new Set(this.lienzos.flatMap((l) => l.pts.map(([x, y]) => this.bloque(x, y).join())))]; }

  /** Terrenos que tocan a los tuyos y tienen tierra dentro del mapa. */
  enVenta() {
    const l = new Set(), [mx, my] = this.mapa.casco;
    for (const k of this.terrenos) { const [i, j] = k.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = `${i + a},${j + b}`; const x = mx + (i + a) * BLOQUE, y = my + (j + b) * BLOQUE; if (!this.terrenos.has(q) && this.que(x, y) !== AGUA) l.add(q); } }
    return l;
  }

  /** Lo que hay construido debajo de una calle nueva. */
  pisadas(a, b, tipo) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ancho = TIPOS[tipo].medio + 1, l = [];
    for (const p of this.parcelas.values()) {
      if (!p.n && !p.obra) continue;
      const s = ((p.x - a.x) * dx + (p.y - a.y) * dy) / L, d = Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / L;
      if (s < -40 || s > L + 40 || d > 45) continue;
      const c = Math.cos(p.r), n = Math.sin(p.r), H = (p.f ? FONDO_HUERTA : FONDO) - 3;
      let toca = false;
      for (let i = 0; i <= 5 && !toca; i++) for (let j = 0; j <= 8; j++) {
        const u = (i / 5 - 0.5) * (FRENTE - 3), v = (j / 8 - 0.5) * H, x = p.x + u * c - v * n - a.x, y = p.y + u * n + v * c - a.y, t = (x * dx + y * dy) / L;
        if (t > -ancho && t < L + ancho && Math.abs(x * dy - y * dx) / L < ancho) { toca = true; break; }
      }
      if (toca) l.push(p);
    }
    return l;
  }

  /** Puntos de una calle curva: una parábola suave que sale de a, tira hacia c y llega a b. */
  curva(a, c, b) {
    const largo = Math.hypot(c.x - a.x, c.y - a.y) + Math.hypot(b.x - c.x, b.y - c.y), n = Math.max(2, Math.min(18, Math.round(largo / 46)));
    return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }; });
  }

  // ---- puntos de enganche ----
  /** Punto donde caería una calle que empieza o acaba en (x, y). */
  ajustar(x, y, margen = 24) {
    let mejor = null, d = margen;
    for (const n of this.nodos.values()) {
      const e = Math.hypot(n.x - x, n.y - y);
      if (e < d) { d = e; mejor = { x: n.x, y: n.y, nodo: n.id }; }
    }
    if (mejor) return mejor;
    d = margen * 0.8;
    for (const t of this.tramos.values()) {
      const p = this.proyectar(t, x, y);
      if (p.d < d && p.s > 18 && p.s < t.largo - 18) { d = p.d; mejor = { x: p.x, y: p.y, tramo: t.id, s: p.s }; }
    }
    return mejor ?? { x, y };
  }

  /** Alinea la calle con la cuadrícula: gira de 45 en 45 grados respecto a la calle de salida y mide manzanas enteras. */
  cuadricula(a, x, y) {
    const t = a.tramo ? this.tramos.get(a.tramo) : a.nodo && this.nodos.has(a.nodo) ? this.tramos.get(this.nodos.get(a.nodo).tramos[0]) : null;
    const p = this.ajustar(x, y);
    if (p.nodo || p.tramo) return p;
    let base = 0, l = Math.hypot(x - a.x, y - a.y), r = Math.atan2(y - a.y, x - a.x);
    if (t) { const A = this.nodos.get(t.a), B = this.nodos.get(t.b); base = Math.atan2(B.y - A.y, B.x - A.x); }
    const c = Math.PI / 4;
    r = base + Math.round((r - base) / c) * c;
    l = Math.max(FRENTE * 2, Math.round((l - 24) / FRENTE) * FRENTE + 24); // 24 m se van en los cruces
    const q = { x: a.x + Math.cos(r) * l, y: a.y + Math.sin(r) * l }, cerca = this.ajustar(q.x, q.y, 16);
    return cerca.nodo || cerca.tramo ? cerca : q;
  }

  proyectar(t, x, y) {
    const a = this.nodos.get(t.a), b = this.nodos.get(t.b), dx = b.x - a.x, dy = b.y - a.y;
    const u = limitar(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1), px = a.x + dx * u, py = a.y + dy * u;
    return { x: px, y: py, s: u * t.largo, d: Math.hypot(px - x, py - y) };
  }

  tramoEn(x, y, margen = 14) {
    let mejor = null, d = margen;
    for (const t of this.tramos.values()) { const p = this.proyectar(t, x, y).d - TIPOS[t.tipo].medio * 0.6; if (p < d) { d = p; mejor = t; } }
    return mejor;
  }

  parcelaEn(x, y) {
    for (const p of this.parcelas.values()) {
      const dx = x - p.x, dy = y - p.y;
      if (dx * dx + dy * dy > 1000) continue;
      const c = Math.cos(p.r), s = Math.sin(p.r);
      if (Math.abs(dx * c + dy * s) < FRENTE / 2 && Math.abs(-dx * s + dy * c) < (p.f ? FONDO_HUERTA : FONDO) / 2) return p;
    }
    return null;
  }

  /** Estudia una calle sin construirla: precio, puentes y si se puede. */
  estudiar(ax, ay, bx, by, tipo) {
    const a = this.ajustar(ax, ay), b = this.ajustar(bx, by), largo = Math.hypot(b.x - a.x, b.y - a.y), T = TIPOS[tipo];
    const r = { a, b, largo, coste: 0, puente: 0, ok: false, motivo: '' };
    if (largo < 32) { r.motivo = 'Demasiado corta'; return r; }
    if (largo > 900) { r.motivo = 'Demasiado larga: hazla en varios trozos'; return r; }
    const n = Math.ceil(largo / 3), ux = (b.x - a.x) / largo, uy = (b.y - a.y) / largo;
    for (const p of [a, b]) if (!p.nodo && [AGUA, CAUCE, HITO, MURO].includes(this.que(p.x, p.y))) { r.motivo = 'Una calle no puede acabar en el agua ni en un monumento'; return r; }
    for (let i = 0; i <= n; i++) {
      const x = a.x + (b.x - a.x) * (i / n), y = a.y + (b.y - a.y) * (i / n), q = this.que(x, y);
      if (this.celda(x, y) < 0) { r.motivo = 'Fuera del mapa'; return r; }
      if (!this.abierto && !this.esMio(x, y)) { r.motivo = 'Ese terreno no es tuyo'; return r; }
      if (q === HITO) { r.motivo = 'Hay un monumento en medio'; return r; }
      if (q === MURO) { r.motivo = 'La muralla está en medio: entra por una puerta o derriba ese trozo'; return r; }
      if (q === AGUA) { r.motivo = 'No se puede construir sobre el agua'; return r; }
      if (q === CAUCE) r.puente += largo / n;
    }
    for (const [p, sx, sy] of [[a, ux, uy], [b, -ux, -uy]]) {
      if (!p.nodo) continue;
      for (const t of this.nodos.get(p.nodo).tramos) {
        const o = this.nodos.get(this.tramos.get(t).a === p.nodo ? this.tramos.get(t).b : this.tramos.get(t).a), l = Math.hypot(o.x - p.x, o.y - p.y);
        const cos = ((o.x - p.x) * sx + (o.y - p.y) * sy) / l;
        if (cos > 0.93 && !(o.id === a.nodo || o.id === b.nodo)) { r.motivo = 'Va casi pegada a otra calle'; return r; }
      }
    }
    r.coste = T.coste * (largo - r.puente) + T.coste * 5 * r.puente;
    r.ok = true;
    return r;
  }

  crearNodo(x, y) {
    const n = { id: this.siguiente++, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, tramos: [] }; // con la misma precisión que al guardar
    this.nodos.set(n.id, n);
    return n;
  }

  crearTramo(a, b, tipo, nombre) {
    if (a === b) return null;
    const ya = this.nodos.get(a).tramos.map((i) => this.tramos.get(i)).find((t) => t.a === b || t.b === b);
    if (ya) { if (tipo > ya.tipo) this.mejorar(ya, tipo); return ya; }
    const A = this.nodos.get(a), B = this.nodos.get(b), t = { id: this.siguiente++, a, b, tipo, nombre, largo: Math.hypot(A.x - B.x, A.y - B.y), flujo: [0, 0, 0], bus: 0 };
    this.tramos.set(t.id, t);
    A.tramos.push(t.id); B.tramos.push(t.id);
    t.puente = this.pisaCauce(A, B);
    return t;
  }

  pisaCauce(A, B) {
    for (let i = 1; i < 12; i++) { const c = this.celda(A.x + ((B.x - A.x) * i) / 12, A.y + ((B.y - A.y) * i) / 12); if (c >= 0 && this.base[c] === CAUCE) return true; }
    return false;
  }

  quitarTramo(t) {
    this.tramos.delete(t.id);
    for (const i of [t.a, t.b]) {
      const n = this.nodos.get(i);
      n.tramos = n.tramos.filter((k) => k !== t.id);
      if (!n.tramos.length) this.nodos.delete(i);
    }
  }

  partir(t, x, y) {
    const n = this.crearNodo(x, y), { a, b, tipo, nombre, flujo } = t, suyas = [...this.parcelas.values()].filter((p) => p.t === t.id);
    const t1 = this.crearTramo(a, n.id, tipo, nombre), t2 = this.crearTramo(n.id, b, tipo, nombre);
    t1.flujo = [...flujo]; t2.flujo = [...flujo];
    this.quitarTramo(t);
    for (const p of suyas) p.t = this.proyectar(t1, p.x, p.y).d < this.proyectar(t2, p.x, p.y).d ? t1.id : t2.id;
    return n;
  }

  /** Construye la calle, la une con lo que cruza y crea las parcelas nuevas. */
  construir(ax, ay, bx, by, tipo, nombre = '') {
    const e = this.estudiar(ax, ay, bx, by, tipo);
    if (!e.ok) return e;
    const fin = (p) => p.nodo ?? (p.tramo ? this.partir(this.tramos.get(p.tramo), p.x, p.y).id : this.crearNodo(p.x, p.y).id);
    const a = fin(e.a), b = fin(this.ajustar(e.b.x, e.b.y, 3)), A = this.nodos.get(a), B = this.nodos.get(b);
    const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), paso = [];
    for (const n of this.nodos.values()) {
      if (n === A || n === B) continue;
      const s = ((n.x - A.x) * dx + (n.y - A.y) * dy) / L, d = Math.abs((n.x - A.x) * dy - (n.y - A.y) * dx) / L;
      if (s > 12 && s < L - 12 && d < 12) paso.push([s, n.id]);
    }
    for (const t of [...this.tramos.values()]) {
      if ([t.a, t.b].some((i) => i === a || i === b || paso.some((p) => p[1] === i))) continue;
      const P = this.nodos.get(t.a), Q = this.nodos.get(t.b), ex = Q.x - P.x, ey = Q.y - P.y, det = dx * ey - dy * ex;
      if (Math.abs(det) < 1e-6) continue;
      const u = ((P.x - A.x) * ey - (P.y - A.y) * ex) / det, v = ((P.x - A.x) * dy - (P.y - A.y) * dx) / det;
      if (u > 0 && u < 1 && v > 0 && v < 1) paso.push([u * L, this.partir(t, A.x + dx * u, A.y + dy * u).id]);
    }
    paso.sort((p, q) => p[0] - q[0]);
    const cadena = [a, ...paso.map((p) => p[1]), b];
    e.tramos = cadena.slice(1).map((n, i) => this.crearTramo(cadena[i], n, tipo, nombre)).filter(Boolean);
    this.repasar(e.tramos);
    return e;
  }

  mejorar(t, tipo) { t.tipo = tipo; this.repasar([t]); }

  demoler(t) {
    for (const p of [...this.parcelas.values()]) if (p.t === t.id) this.parcelas.delete(p.id);
    const vecinos = [t.a, t.b].flatMap((n) => this.nodos.get(n).tramos).filter((i) => i !== t.id);
    const A = this.nodos.get(t.a), B = this.nodos.get(t.b), M = 130;
    this.quitarTramo(t);
    this.repasar(vecinos.map((i) => this.tramos.get(i)), true, [Math.min(A.x, B.x) - M, Math.min(A.y, B.y) - M, Math.max(A.x, B.x) + M, Math.max(A.y, B.y) + M]);
  }

  /** Vuelve a marcar el suelo, quita las parcelas pisadas y rellena los huecos junto a los tramos dados. */
  // ---- cuadrícula de búsqueda: con miles de calles y parcelas no se puede mirar una por una ----
  lugar(x, y) { return Math.floor(x / 80) * 4096 + Math.floor(y / 80); }

  /** Apunta por qué cuadros pasa cada calle y en cuál está cada parcela. */
  indexar() {
    this.porTramo = new Map(); this.porParcela = new Map(); this.rotondas = [...this.nodos.values()].filter((n) => n.c === 2);
    for (const t of this.tramos.values()) {
      const a = this.nodos.get(t.a), b = this.nodos.get(t.b), m = TIPOS[t.tipo].medio + 45, n = Math.max(1, Math.ceil(t.largo / 40)), k = new Set();
      for (let i = 0; i <= n; i++) { const x = a.x + ((b.x - a.x) * i) / n, y = a.y + ((b.y - a.y) * i) / n; for (const u of [-m, 0, m]) for (const v of [-m, 0, m]) k.add(this.lugar(x + u, y + v)); }
      for (const q of k) { const l = this.porTramo.get(q); if (l) l.push(t); else this.porTramo.set(q, [t]); }
    }
    for (const p of this.parcelas.values()) this.apuntar(p);
  }

  apuntar(p) { const q = this.lugar(p.x, p.y), l = this.porParcela.get(q); if (l) l.push(p); else this.porParcela.set(q, [p]); }

  /** Rehace el suelo y las parcelas alrededor de lo que ha cambiado; el resto de la ciudad no se toca. */
  repasar(tramos, fondos = true, zona = null) {
    if (this.enBloque) return;
    this.suelo.set(this.base); this.levantarMuros();
    const cerca = new Set(tramos.filter(Boolean)), Z = zona ?? [Infinity, Infinity, -Infinity, -Infinity], M = 130;
    for (const t of tramos.filter(Boolean)) for (const n of [t.a, t.b]) for (const i of this.nodos.get(n)?.tramos ?? []) cerca.add(this.tramos.get(i));
    for (const t of cerca) for (const n of [this.nodos.get(t.a), this.nodos.get(t.b)]) { Z[0] = Math.min(Z[0], n.x - M); Z[1] = Math.min(Z[1], n.y - M); Z[2] = Math.max(Z[2], n.x + M); Z[3] = Math.max(Z[3], n.y + M); }
    const dentro = (p) => p.x > Z[0] && p.x < Z[2] && p.y > Z[1] && p.y < Z[3];
    for (const n of this.nodos.values()) if (n.c === 2) this.rect(this.suelo, n.x, n.y, 0, this.radioRotonda(n) * 1.8, this.radioRotonda(n) * 1.8, (v) => (v === HITO ? v : CALLE));
    for (const t of this.tramos.values()) {
      const A = this.nodos.get(t.a), B = this.nodos.get(t.b), r = Math.atan2(B.y - A.y, B.x - A.x);
      this.rect(this.suelo, (A.x + B.x) / 2, (A.y + B.y) / 2, r, t.largo + TIPOS[t.tipo].medio - 5, TIPOS[t.tipo].medio * 2 - 5, (v) => (v === HITO ? v : CALLE));
    }
    this.indexar();
    for (const p of [...this.parcelas.values()]) if (!this.tramos.has(p.t) || (dentro(p) && (!this.cabe(p) || (fondos && p.f && !p.z)))) this.parcelas.delete(p.id);
    this.porParcela.clear();
    for (const p of this.parcelas.values()) { this.ocupar(p); this.apuntar(p); }
    for (const t of cerca) this.lotear(t, 0);
    if (fondos) for (const t of this.tramos.values()) if (!t.puente && [t.a, t.b].some((n) => dentro(this.nodos.get(n)))) this.lotear(t, 1); // el fondo de las manzanas, lo último: no quita sitio junto a las calles
    this.cambio++;
  }

  radioRotonda(n) { return Math.max(...n.tramos.map((i) => TIPOS[this.tramos.get(i).tipo].medio)) + 9; }

  cabe(p) { return this.rect(this.suelo, p.x, p.y, p.r, FRENTE - 6, (p.f ? FONDO_HUERTA : FONDO) - 6, (v) => (v ? null : v)) && !this.pisaCalle(p); }

  ocupar(p) { this.rect(this.suelo, p.x, p.y, p.r, FRENTE - 6, (p.f ? FONDO_HUERTA : FONDO) - 6, () => PARCELA); }

  /** Si la parcela se mete en una calle que no es la suya o en una rotonda. */
  pisaCalle(p) {
    const c = Math.cos(p.r), s = Math.sin(p.r), H = p.f ? FONDO_HUERTA : FONDO, R = Math.hypot(FRENTE, H) / 2;
    const toca = (f) => { for (let i = 0; i <= 4; i++) for (let j = 0; j <= 6; j++) { const u = (i / 4 - 0.5) * (FRENTE - 1), v = (j / 6 - 0.5) * (H - 1); if (f(p.x + u * c - v * s, p.y + u * s + v * c)) return true; } return false; };
    for (const t of this.porTramo.get(this.lugar(p.x, p.y)) ?? []) {
      if (t.id === p.t) continue;
      const a = this.nodos.get(t.a), b = this.nodos.get(t.b), m = TIPOS[t.tipo].medio + 0.8, dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy;
      const d2 = (x, y) => { const k = limitar(((x - a.x) * dx + (y - a.y) * dy) / L2, 0, 1), q = a.x + dx * k - x, w = a.y + dy * k - y; return q * q + w * w; };
      if (d2(p.x, p.y) < (R + m) ** 2 && toca((x, y) => d2(x, y) < m * m)) return true;
    }
    for (const n of this.rotondas) { const r = this.radioRotonda(n) + 1; if (Math.hypot(n.x - p.x, n.y - p.y) < R + r && toca((x, y) => Math.hypot(n.x - x, n.y - y) < r)) return true; }
    return false;
  }

  /** Si choca con otra parcela (rectángulos girados), con un metro de margen. */
  choca(p) {
    const medidas = (q) => [FRENTE / 2 - 0.5, (q.f ? FONDO_HUERTA : FONDO) / 2 - 0.5];
    const [a, b] = medidas(p), ejes = (q) => [[Math.cos(q.r), Math.sin(q.r)], [-Math.sin(q.r), Math.cos(q.r)]], E = ejes(p);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of this.porParcela.get(this.lugar(p.x + i * 80, p.y + j * 80)) ?? []) {
      const dx = q.x - p.x, dy = q.y - p.y; if (dx * dx + dy * dy > 2700) continue;
      const [c, d] = medidas(q), G = ejes(q);
      if ([...E, ...G].every(([x, y]) => Math.abs(dx * x + dy * y) < a * Math.abs(E[0][0] * x + E[0][1] * y) + b * Math.abs(E[1][0] * x + E[1][1] * y) + c * Math.abs(G[0][0] * x + G[0][1] * y) + d * Math.abs(G[1][0] * x + G[1][1] * y))) return true;
    }
    return false;
  }

  lotear(t, f) {
    if (t.puente) return;
    const A = this.nodos.get(t.a), B = this.nodos.get(t.b), ux = (B.x - A.x) / t.largo, uy = (B.y - A.y) / t.largo, r = Math.atan2(uy, ux);
    const borde = TIPOS[t.tipo].medio + ACERA;
    for (const lado of [1, -1]) {
      const d = lado * (borde + (f ? FONDO + FONDO_HUERTA / 2 : FONDO / 2));
      for (let s = FRENTE / 2; s <= t.largo - FRENTE / 2;) {
        // el eje Y local apunta hacia el fondo; el frente da a la calle
        const p = { x: A.x + ux * s - uy * d, y: A.y + uy * s + ux * d, r: Math.round((lado > 0 ? r : r + Math.PI) * 1e5) / 1e5, f };
        p.x = Math.round(p.x * 10) / 10; p.y = Math.round(p.y * 10) / 10; // se redondea antes de comprobar: así al cargar cabe igual
        if (this.cabe({ ...p, t: t.id }) && !this.choca(p)) {
          const id = this.siguiente++;
          const q = { id, x: p.x, y: p.y, r: p.r, f, t: t.id, z: 0, n: 0, o: 0, p: 0, s: (id * 7919) % 1000, v: 0.3, q: 50, e: 1, g: [0, 0, 0] };
          this.parcelas.set(id, q); this.ocupar(q); this.apuntar(q);
          s += FRENTE;
        } else s += 3;
      }
    }
  }

  // ---- caminos ----
  /** Tiempos desde un nodo con el tráfico actual. Devuelve distancias, por dónde se llega y el orden de visita. */
  rutas(origen, tiempo) {
    const dist = new Map([[origen, 0]]), desde = new Map(), orden = [], hecho = new Set(), monton = [[0, origen]];
    while (monton.length) {
      const [d, n] = monton[0], fin = monton.pop();
      if (monton.length) {
        let i = 0;
        for (;;) {
          let h = 2 * i + 1;
          if (h >= monton.length) break;
          if (h + 1 < monton.length && monton[h + 1][0] < monton[h][0]) h++;
          if (monton[h][0] >= fin[0]) break;
          monton[i] = monton[h]; i = h;
        }
        monton[i] = fin;
      }
      if (hecho.has(n)) continue;
      hecho.add(n); orden.push(n);
      for (const k of this.nodos.get(n).tramos) {
        const t = this.tramos.get(k), o = t.a === n ? t.b : t.a, e = d + tiempo(t);
        if (e < (dist.get(o) ?? Infinity)) {
          dist.set(o, e); desde.set(o, t);
          let i = monton.length;
          monton.push([e, o]);
          while (i) { const m = (i - 1) >> 1; if (monton[m][0] <= e) break; monton[i] = monton[m]; i = m; }
          monton[i] = [e, o];
        }
      }
    }
    return { dist, desde, orden };
  }
}
