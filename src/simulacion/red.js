// La red de calles y las parcelas que nacen a sus lados. Coordenadas del mapa en metros: x este, y norte.
import { enPuerto } from './puerto.js';
import { ANCHO_VIA } from './vias.js';
import { casasPueblos } from './pueblos.js';
import { ALTO, LIBRE, PRECIO_NIVEL, alturaEn, huella, nivelEn, pegaRampa, perfil } from './niveles.js';
export const TIPOS = [
  { nombre: 'Camino', medio: 4, capacidad: 120, velocidad: 7.5, coste: 0.6, cuidado: 0.0035 },
  { nombre: 'Calle', medio: 6, capacidad: 270, velocidad: 8.5, coste: 2, cuidado: 0.011 },
  { nombre: 'Avenida', medio: 10, capacidad: 760, velocidad: 12.5, coste: 5, cuidado: 0.024 },
  { nombre: 'Gran vía', medio: 15, capacidad: 1700, velocidad: 14, coste: 10, cuidado: 0.043 },
  { nombre: 'Carrer viejo', medio: 3.4, capacidad: 120, velocidad: 5.5, coste: 2, cuidado: 0.008 }, // las de la Ciutat Vella: lleva agua y luz, pero es estrecha
]; // coste y cuidado mensual, en miles de pesetas por metro
export const ZONA = { LIBRE: 0, VIVIENDA: 1, COMERCIO: 2, TALLER: 3, HUERTA: 4, SERVICIO: 5, OFICINA: 6 };
export const ROTONDAS = [9, 5, 2.5]; // lo que sobresale cada tamaño de rotonda de los que se eligen solos
const ANILLO = { 16: 11, 9: 7.5, 5: 5.8, 2.5: 5 }; // ancho del carril de cada una
export const FRENTE = 26, FONDO = 26, FONDO_HUERTA = 44, ACERA = 2;
const CELDA = 4, AGUA = 1, CALLE = 2, PARCELA = 3, HITO = 4, CAUCE = 5, MURO = 6, VIA = 7;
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

const BASES = new WeakMap();
export class Red {
  constructor(mapa) {
    this.mapa = mapa;
    [this.x0, this.y0, this.x1, this.y1] = mapa.limite;
    this.ancho = Math.ceil((this.x1 - this.x0) / CELDA);
    this.alto = Math.ceil((this.y1 - this.y0) / CELDA);
    this.pintarBase(mapa);
    const { lienzos = [], puertas = [] } = mapa.muralla ?? {};
    this.lienzos = lienzos.map(([nombre, pts], i) => ({ i, nombre, pts, trozos: trocear(pts) })); this.puertas = puertas;
    this.recinto = lienzos.flatMap(([, pts]) => pts.slice(0, -1).flat()); // el polígono de la Ciutat Vella
    this.muralla = lienzos.map(() => 0); // 0 en ruinas, 1 rehabilitado, 2 derribado
    this.suelo = this.base.slice(); this.levantarMuros();
    this.nodos = new Map(); this.tramos = new Map(); this.parcelas = new Map();
    this.siguiente = 1; this.cambio = 0;
    this.terrenos = new Set(['0,0']); this.abierto = false; // «abierto» permite construir fuera de lo tuyo al preparar la partida
  }

  /** Agua, monumentos y pueblos: lo que no cambia nunca. Se calcula una vez por mapa. */
  pintarBase(mapa) {
    const ya = BASES.get(mapa); if (ya) { this.base = ya.base.slice(); this.pueblos = ya.pueblos; return; }
    this.base = new Uint8Array(this.ancho * this.alto);
    for (const [lista, valor] of [[mapa.mar, AGUA], [mapa.lago ?? [], AGUA], [mapa.nuevo, AGUA], [mapa.cauce, CAUCE]]) for (const p of lista) this.rellenar(p, valor);
    for (const [x, y, a, b, g] of Object.values(mapa.hitos)) this.rect(this.base, x, y, (g * Math.PI) / 180, a + 8, b + 8, () => HITO);
    for (let y = -4860; y < -430; y += CELDA) for (let x = 3080; x < mapa.limite[2]; x += CELDA) if (enPuerto(x, y)) { const c = this.celda(x, y); if (c >= 0 && !this.base[c]) this.base[c] = HITO; } // el recinto del puerto ya está hecho: ahí no se construye
    this.pueblos = casasPueblos(mapa, (x, y) => this.base[this.celda(x, y)] === 0); // cada casa de los pueblos, con su sitio reservado
    for (const c of this.pueblos.flat()) this.rect(this.base, c.x, c.y, c.r, c.a - 1, c.b - 1, () => HITO);
    BASES.set(mapa, { base: this.base.slice(), pueblos: this.pueblos });
  }

  /** Metros hasta el agua del Turia: por el cauce viejo o, si ya se ha desviado, por el nuevo. */
  alRio(x, y, desviado = false) {
    const a = desviado ? this.mapa.nuevo[0][0] : this.mapa.eje.flat(); let m = Infinity;
    for (let i = 0; i + 3 < a.length; i += 2) { const dx = a[i + 2] - a[i], dy = a[i + 3] - a[i + 1], u = limitar(((x - a[i]) * dx + (y - a[i + 1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); m = Math.min(m, Math.hypot(a[i] + dx * u - x, a[i + 1] + dy * u - y)); }
    return m;
  }

  /** Metros hasta el mar. */
  alMar(x, y) { let m = Infinity; for (const [p] of this.mapa.mar) for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], ay = p[i + 1], dx = p[i + 2] - ax, dy = p[i + 3] - ay, u = limitar(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); m = Math.min(m, Math.hypot(ax + dx * u - x, ay + dy * u - y)); } return m; }

  /** La muralla ocupa suelo mientras siga en pie, menos en las puertas. */
  levantarMuros() { for (const l of this.lienzos) if (this.muralla[l.i] < 2) for (const t of l.trozos) this.rect(this.suelo, t.x, t.y, t.r, t.largo, 9, () => MURO); }

  /** La vía ocupa suelo. Las calles la cruzan con paso a nivel; las parcelas, no. */
  marcarVia(pts, ancho = ANCHO_VIA) { for (let i = 1; i < pts.length; i++) { const [[x, y], [X, Y]] = [pts[i - 1], pts[i]], L = Math.hypot(X - x, Y - y), n = Math.ceil(L / 60); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; this.rect(this.base, x + (X - x) * u, y + (Y - y) * u, Math.atan2(Y - y, X - x), L / n + 4, ancho, (v) => v || VIA, 2.6); } } }

  /** Parcelas que quedan debajo de una vía. */
  pisaVia(pts, ancho = ANCHO_VIA) {
    const M = ancho / 2 + 1, l = [], X0 = Math.min(...pts.map((q) => q[0])) - M - 40, X1 = Math.max(...pts.map((q) => q[0])) + M + 40, Y0 = Math.min(...pts.map((q) => q[1])) - M - 40, Y1 = Math.max(...pts.map((q) => q[1])) + M + 40;
    for (const p of this.parcelas.values()) {
      if (p.x < X0 || p.x > X1 || p.y < Y0 || p.y > Y1) continue;
      const H = p.f ? FONDO_HUERTA : FONDO, c = Math.cos(p.r), s = Math.sin(p.r); let toca = false;
      for (let k = 1; k < pts.length && !toca; k++) {
        const [x, y] = pts[k - 1], [X, Y] = pts[k]; if (p.x < Math.min(x, X) - 41 - M || p.x > Math.max(x, X) + 41 + M || p.y < Math.min(y, Y) - 41 - M || p.y > Math.max(y, Y) + 41 + M) continue; const dx = X - x, dy = Y - y, L2 = dx * dx + dy * dy, d = (a, b) => { const u = limitar(((a - x) * dx + (b - y) * dy) / L2, 0, 1); return Math.hypot(x + dx * u - a, y + dy * u - b); };
        if (d(p.x, p.y) > 40 + M) continue;
        for (let i = 0; i <= 4 && !toca; i++) for (let j = 0; j <= 6; j++) { const u = (i / 4 - 0.5) * FRENTE, v = (j / 6 - 0.5) * H; if (d(p.x + u * c - v * s, p.y + u * s + v * c) < M) { toca = true; break; } }
      }
      if (toca) l.push(p);
    }
    return l;
  }

  ponerVia(pts, ancho) { for (const p of this.pisaVia(pts, ancho)) this.parcelas.delete(p.id); this.marcarVia(pts, ancho); this.repasar([]); }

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

  deVia(x, y) { const c = this.celda(x, y); return c >= 0 && this.base[c] === VIA; }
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
  rect(capa, x, y, r, largo, ancho, f, fino = 3) {
    const c = Math.cos(r), s = Math.sin(r), na = Math.max(1, Math.ceil(largo / fino)), nb = Math.max(1, Math.ceil(ancho / fino));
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

  /** El lago, la Devesa y sus pueblos: también van en un solo lote. */
  get albufera() {
    if (this._albufera) return this._albufera; const l = new Set(), { lago = [], pinar = [], pueblos = [] } = this.mapa;
    if (lago.length) { const G = [...lago.filter((p) => p[0].length > 200), ...pinar], ys = G.flatMap((p) => p[0].filter((_, i) => i % 2)), xs = G.flatMap((p) => p[0].filter((_, i) => !(i % 2))), [i0, j0] = this.bloque(Math.min(...xs), Math.min(...ys)), [i1, j1] = this.bloque(Math.max(...xs), Math.max(...ys)), [mx, my] = this.mapa.casco;
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { let n = 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const x = mx + (i + a / 7) * BLOQUE, y = my + (j + b / 7) * BLOQUE; n += G.some((p) => dentroDe(p[0], x, y)); } if (n > 3) l.add(`${i},${j}`); }
      for (const [k, x, y] of pueblos) if (k === 'El Palmar' || k === 'El Saler' || k === 'El Perellonet') l.add(this.bloque(x, y).join()); }
    return (this._albufera = [...l]);
  }

  /** Terrenos que tocan a los tuyos y tienen tierra dentro del mapa. */
  enVenta() {
    const l = new Set(), [mx, my] = this.mapa.casco;
    for (const k of this.terrenos) { const [i, j] = k.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = `${i + a},${j + b}`; const x = mx + (i + a) * BLOQUE, y = my + (j + b) * BLOQUE; if (!this.terrenos.has(q) && this.que(x, y) !== AGUA && !enPuerto(x, y)) l.add(q); } }
    return l;
  }

  /** Lo que hay construido debajo de una calle nueva. */
  pisadas(a, b, tipo, zonas = null) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ancho = TIPOS[tipo].medio + 1, l = [];
    for (const p of this.parcelas.values()) {
      if (!p.n && !p.obra) continue;
      const s = ((p.x - a.x) * dx + (p.y - a.y) * dy) / L, d = Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / L;
      if (s < -40 || s > L + 40 || d > 45) continue;
      const c = Math.cos(p.r), n = Math.sin(p.r), H = (p.f ? FONDO_HUERTA : FONDO) - 3;
      let toca = false;
      for (let i = 0; i <= 5 && !toca; i++) for (let j = 0; j <= 8; j++) {
        const u = (i / 5 - 0.5) * (FRENTE - 3), v = (j / 8 - 0.5) * H, x = p.x + u * c - v * n - a.x, y = p.y + u * n + v * c - a.y, t = (x * dx + y * dy) / L;
        if (t > -ancho && t < L + ancho && (!zonas || zonas.some(([p0, p1]) => t > p0 - 2 && t < p1 + 2)) && Math.abs(x * dy - y * dx) / L < ancho) { toca = true; break; }
      }
      if (toca) l.push(p);
    }
    return l;
  }

  // ---- puntos de enganche ----
  /** Punto donde caería una calle que empieza o acaba en (x, y). */
  ajustar(x, y, margen = 24, nivel = 0) {
    let mejor = null, d = margen; // si hay dos calles una encima de otra, gana la del nivel elegido
    for (const n of this.nodos.values()) {
      const e = Math.hypot(n.x - x, n.y - y) + this.lejos(n.nivel, nivel);
      if (e < d) { d = e; mejor = { x: n.x, y: n.y, nodo: n.id, nivel: n.nivel }; }
    }
    if (mejor) return mejor;
    d = margen * 0.8;
    for (const t of this.tramos.values()) {
      const p = this.proyectar(t, x, y);
      if (p.d >= d || p.s <= 18 || p.s >= t.largo - 18) continue;
      const n = t.alto ? nivelEn(t.perfil, p.s) : 0; if (n === null) continue; // en una rampa no se engancha nada
      p.d += this.lejos(n, nivel); if (p.d < d) { d = p.d; mejor = { x: p.x, y: p.y, tramo: t.id, s: p.s, nivel: n }; }
    }
    return mejor ?? { x, y };
  }
  lejos(suyo, nivel) { suyo ??= 0; return suyo === nivel ? 0 : suyo < 0 || nivel < 0 ? 9 : 5; }

  /** Rumbos de las calles que tocan un punto. Si no toca ninguna, el de la calle más cercana. */
  rumbos(a) {
    const de = (t) => { const A = this.nodos.get(t.a), B = this.nodos.get(t.b); return Math.atan2(B.y - A.y, B.x - A.x); };
    if (this.tramos.has(a.tramo)) return [de(this.tramos.get(a.tramo))];
    if (a.nodo && this.nodos.get(a.nodo)?.tramos.length) return this.nodos.get(a.nodo).tramos.map((t) => de(this.tramos.get(t)));
    let mejor = null, d = 400;
    for (const t of this.tramos.values()) { const e = this.proyectar(t, a.x, a.y).d; if (e < d) { d = e; mejor = t; } }
    return [mejor ? de(mejor) : 0];
  }

  /** Ayuda para calles rectas: busca el ángulo limpio más cercano y alinea el final con los cruces de alrededor. «guias» son las líneas que se enseñan. */
  guiar(a, x, y, nivel = 0) {
    const p = this.ajustar(x, y, 24, nivel), G = Math.PI / 180;
    if (p.nodo) return { ...p, guias: [] };
    if (p.tramo) { // al llegar a otra calle, mejor en ángulo recto si cae cerca
      const t = this.tramos.get(p.tramo), q = this.proyectar(t, a.x, a.y);
      const A = this.nodos.get(t.a), B = this.nodos.get(t.b), u = ((a.x - A.x) * (B.x - A.x) + (a.y - A.y) * (B.y - A.y)) / t.largo;
      return Math.hypot(q.x - p.x, q.y - p.y) < 26 && u > 18 && u < t.largo - 18 ? { x: q.x, y: q.y, tramo: t.id, s: q.s, nivel: p.nivel, guias: [], nota: 'en ángulo recto' } : { ...p, guias: [] };
    }
    const l0 = Math.hypot(x - a.x, y - a.y), r0 = Math.atan2(y - a.y, x - a.x);
    let r = r0, mejor = Infinity, giro = 0;
    for (const base of this.rumbos(a)) for (let k = 0; k < 24; k++) { // cada 15 grados, con preferencia por seguir recto, 90 y 45
      const c = base + k * 15 * G, e = Math.abs(Math.atan2(Math.sin(c - r0), Math.cos(c - r0))) + (k % 6 === 0 ? 0 : k % 3 === 0 ? 5 * G : 11 * G);
      if (e < mejor) { mejor = e; r = c; giro = (k * 15) % 180; }
    }
    const ux = Math.cos(r), uy = Math.sin(r), bruto = Math.max(1, l0 * Math.cos(r - r0));
    let l = 0, d = 13, de = null;
    for (const n of this.nodos.values()) { // ¿queda a la altura de otro cruce?
      const nx = n.x - a.x, ny = n.y - a.y; if (nx * nx + ny * ny > 360000 || n.id === a.nodo || !n.tramos.length) continue;
      const s = nx * ux + ny * uy, lado = Math.abs(nx * uy - ny * ux), e = Math.abs(s - bruto) + lado / 100;
      if (s > FRENTE * 2 && lado < 400 && e < d) { d = e; l = s; de = n; }
    }
    if (!de) l = Math.max(FRENTE * 2, Math.round((bruto - 24) / FRENTE) * FRENTE + 24); // parcelas enteras: 24 m se van en los cruces
    const q = { x: a.x + ux * l, y: a.y + uy * l }, cerca = this.ajustar(q.x, q.y, 16, nivel);
    const g = Math.min(giro, 180 - giro), nota = de ? 'a la altura de otro cruce' : g === 0 ? 'recta' : g === 90 ? 'en ángulo recto' : `a ${g}°`;
    return { ...(cerca.nodo || cerca.tramo ? cerca : q), guias: [...(de ? [[de, q]] : []), [q, { x: q.x + ux * 90, y: q.y + uy * 90 }]], nota };
  }

  /** Curva suave: sale siguiendo la calle (o en ángulo recto a ella) y dobla como un compás hasta el destino. */
  arco(a, x, y, nivel = 0) {
    const n = a.nodo && this.nodos.get(a.nodo), G = Math.PI / 180, fin = this.ajustar(x, y, 24, nivel), suelto = !fin.nodo && !fin.tramo;
    let L = Math.hypot(fin.x - a.x, fin.y - a.y), r = Math.atan2(fin.y - a.y, fin.x - a.x), sale = [];
    const dif = (p, q) => Math.atan2(Math.sin(p - q), Math.cos(p - q));
    if (n && n.tramos.length === 1) { const t = this.tramos.get(n.tramos[0]), o = this.nodos.get(t.a === n.id ? t.b : t.a), c = Math.atan2(n.y - o.y, n.x - o.x); sale = [[c, 35], [c + Math.PI / 2, 0], [c - Math.PI / 2, 0]]; }
    else for (const c of this.rumbos(a)) sale.push(...(a.tramo ? [90, 270] : [0, 90, 180, 270]).map((k) => [c + k * G, 0]));
    const [u] = sale.reduce((m, c) => (Math.abs(dif(r, c[0])) - c[1] * G < Math.abs(dif(r, m[0])) - m[1] * G ? c : m));
    let w = dif(r, u); // el giro total es el doble del ángulo hasta el destino
    if (suelto) { const v = Math.round(w / (15 * G)) * 15 * G; if (Math.abs(v - w) < 5 * G) { w = v; r = u + w; } }
    const b = suelto ? { x: a.x + Math.cos(r) * L, y: a.y + Math.sin(r) * L } : fin;
    const largo = Math.abs(w) < 0.03 ? L : (L * w) / Math.sin(w), N = Math.max(1, Math.min(Math.floor(largo / (nivel ? 40 + 22 * Math.abs(nivel) : 36)), Math.ceil(Math.max(largo / 46, Math.abs(2 * w) / (12 * G)))));
    const puntos = [{ ...a }]; let px = a.x, py = a.y;
    const paso = Math.abs(w) < 0.03 ? L / N : (L / Math.sin(w)) * Math.sin(w / N); // cuerda de cada trozo del círculo
    for (let i = 0; i < N; i++) { const h = u + (w / N) * (2 * i + 1); px += Math.cos(h) * paso; py += Math.sin(h) * paso; puntos.push({ x: px, y: py }); }
    puntos[N] = b;
    return { puntos, giro: Math.round(Math.abs(2 * w) / G) };
  }

  /** Manzanas: rectángulo de calles entre dos esquinas, girado como la calle de salida. Devuelve los trozos que faltan. */
  manzanas(a, x, y) {
    const M = FRENTE * 4 + 24, r = this.rumbos(a)[0], c = Math.cos(r), s = Math.sin(r), U = (x - a.x) * c + (y - a.y) * s, V = -(x - a.x) * s + (y - a.y) * c;
    const cuantas = (d) => Math.max(1, Math.min(4, Math.round(Math.abs(d) / M))), nu = cuantas(U), nv = cuantas(V), su = Math.sign(U) || 1, sv = Math.sign(V) || 1, red = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i * M * su, v = j * M * sv; red.push(this.ajustar(a.x + u * c - v * s, a.y + u * s + v * c, 20)); }
    const pares = [], en = (i, j) => red[i * (nv + 1) + j];
    const hecha = (p, q) => [0.25, 0.5, 0.75].every((k) => this.tramoEn(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k, 9));
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { if (i < nu && !hecha(en(i, j), en(i + 1, j))) pares.push([en(i, j), en(i + 1, j)]); if (j < nv && !hecha(en(i, j), en(i, j + 1))) pares.push([en(i, j), en(i, j + 1)]); }
    return { pares, cuantas: nu * nv };
  }

  proyectar(t, x, y) {
    const a = this.nodos.get(t.a), b = this.nodos.get(t.b), dx = b.x - a.x, dy = b.y - a.y;
    const u = limitar(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1), px = a.x + dx * u, py = a.y + dy * u;
    return { x: px, y: py, s: u * t.largo, d: Math.hypot(px - x, py - y) };
  }

  tramoEn(x, y, margen = 14, altos = false) { // altos: también los túneles, y antes los puentes que las calles de debajo
    let mejor = null, d = margen;
    for (const t of this.tramos.values()) { const q = this.proyectar(t, x, y); if (t.alto && !altos && !t.huella.some(([a, b]) => q.s >= a && q.s <= b)) continue; const p = q.d - TIPOS[t.tipo].medio * 0.6 + (t.alto ? (altos ? -3 : 2) : 0); if (p < d) { d = p; mejor = t; } }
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

  /** El solar que mejor va cerca de un punto. «pega» dice qué le falta a cada uno; «fijo» es el de ahora, que no se suelta por un temblor. */
  solarCerca(x, y, pega, radio, fijo) {
    const l = [];
    for (const p of this.parcelas.values()) {
      if (p.f) continue; const dx = x - p.x, dy = y - p.y; if (dx * dx + dy * dy > (radio + 20) ** 2) continue;
      const c = Math.cos(p.r), s = Math.sin(p.r), d = Math.hypot(Math.max(0, Math.abs(dx * c + dy * s) - FRENTE / 2), Math.max(0, Math.abs(-dx * s + dy * c) - FONDO / 2)); // hasta el borde: dentro es cero
      if (d <= radio) l.push({ p, d, peso: d + Math.hypot(dx, dy) * 0.01 + (d && p.n ? 18 : 0) - (p.id === fijo ? 5 : 0) }); // antes uno vacío que expropiar un campo
    }
    l.sort((a, b) => a.peso - b.peso); let mal = '';
    for (const q of l.slice(0, 40)) { const m = pega(q.p); if (!m) return { p: q.p, mal: '' }; mal ||= m; }
    return l.length && !l[0].d ? { p: l[0].p, mal } : { p: null, mal: mal || pega(null) };
  }

  /** Parte un camino largo en trozos que se pueden construir, sin que ninguno acabe en el agua. */
  trozos(puntos, paso = 800) {
    const l = []; let a = puntos[0];
    for (let i = 1; i < puntos.length; i++) {
      const p = puntos[i - 1], b = puntos[i], L = Math.hypot(b[0] - p[0], b[1] - p[1]), m = Math.ceil(L / paso), en = (d) => [p[0] + ((b[0] - p[0]) * d) / L, p[1] + ((b[1] - p[1]) * d) / L];
      const seco = (d) => [-24, 0, 24].every((k) => { const q = this.base[this.celda(...en(d + k))]; return q !== AGUA && q !== CAUCE; });
      for (let j = 1; j <= m; j++) { let q = b; if (j < m) { let d = (L * j) / m; for (let k = 0; k < 40 && !seco(d); k++) d = (L * j) / m + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 12; q = en(d); } l.push([a, q]); a = q; }
    }
    return l;
  }
  cruzaAgua(a, b) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d <= L; d += 6) if (this.base[this.celda(a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L)] === AGUA) return true; return false; }

  /** Estudia una calle sin construirla: precio, puentes y si se puede. */
  estudiar(ax, ay, bx, by, tipo, nivel = 0, na = 0, nb = 0) { // na y nb: a qué nivel empieza y acaba si no se engancha a nada
    const a = this.ajustar(ax, ay, 24, na || nivel), b = this.ajustar(bx, by, 24, nb || nivel), largo = Math.hypot(b.x - a.x, b.y - a.y), T = TIPOS[tipo];
    const r = { a, b, largo, coste: 0, puente: 0, ok: false, motivo: '' };
    if (largo < 32) { r.motivo = 'Demasiado corta'; return r; }
    if (largo > 900) { r.motivo = 'Demasiado larga: hazla en varios trozos'; return r; }
    a.nivel ??= na; b.nivel ??= nb; r.nivel = nivel; const alto = !!(nivel || a.nivel || b.nivel), pf = alto ? perfil(a.nivel, nivel, b.nivel, largo) : null; r.perfil = pf;
    if (alto) { r.motivo = tipo === 0 || tipo === 4 ? 'Un camino no lleva puentes ni túneles: usa una calle' : pegaRampa(a.nivel, nivel, b.nivel, largo); if (!r.motivo && a.nodo && b.nodo && this.nodos.get(a.nodo).tramos.some((i) => { const t = this.tramos.get(i); return t.nivel === nivel && (t.a === b.nodo || t.b === b.nodo); })) r.motivo = 'Ahí ya hay una'; if (r.motivo) return r; r.huella = huella(pf, largo); }
    const n = Math.ceil(largo / 3), ux = (b.x - a.x) / largo, uy = (b.y - a.y) / largo;
    for (const p of [a, b]) if (!p.nodo && !p.nivel && [AGUA, CAUCE, HITO, MURO].includes(this.que(p.x, p.y))) { r.motivo = 'Una calle no puede acabar en el agua ni en un monumento'; return r; }
    let porVia = 0;
    for (let i = 0; i <= n; i++) {
      const x = a.x + (b.x - a.x) * (i / n), y = a.y + (b.y - a.y) * (i / n), q = this.que(x, y), h = pf ? alturaEn(pf, largo * (i / n)) : 0, hondo = h <= -LIBRE;
      if (this.celda(x, y) < 0) { r.motivo = 'Fuera del mapa'; return r; }
      if (!this.abierto && !this.esMio(x, y)) { if (!this.fuera) { r.motivo = 'Ese terreno no es tuyo'; return r; } r.ajeno = (r.ajeno ?? 0) + 1 / (n + 1); } // a las puertas de la Zona se llega por suelo de otros, pagándolo
      if (hondo) continue; // por debajo no estorba nada
      porVia = q === VIA && Math.abs(h) <= 1 ? porVia + largo / n : 0; if (porVia > 26) { r.motivo = 'Va casi encima de la vía: crúzala más de frente, o pasa por arriba o por debajo'; return r; }
      if (q === VIA && Math.abs(h) > 1 && h < LIBRE + 1) { r.motivo = 'La rampa choca con la vía del tren'; return r; }
      if (q === 8 && h < LIBRE) { r.motivo = 'Hay un dique o una zanja: allana antes la tierra'; return r; }
      if (q === HITO) { r.motivo = enPuerto(x, y) ? 'Eso ya es el puerto: llega con la calle hasta la puerta de camiones' : 'Hay un monumento en medio'; return r; }
      if (q === MURO) { r.motivo = 'La muralla está en medio: entra por una puerta o derriba ese trozo'; return r; }
      if (q === AGUA && h > LIBRE - 1) { r.puente += largo / n; continue; }
      if (q === AGUA && this.abierto) { r.puente += largo / n; continue; } // los caminos que ya existían cruzan canales y golas por puentes
      if (q === AGUA) { r.motivo = 'No se puede construir sobre el agua'; return r; }
      if (q === CAUCE) r.puente += largo / n;
    }
    for (const [p, sx, sy] of [[a, ux, uy], [b, -ux, -uy]]) {
      if (!p.nodo) continue;
      for (const t of this.nodos.get(p.nodo).tramos) {
        const o = this.nodos.get(this.tramos.get(t).a === p.nodo ? this.tramos.get(t).b : this.tramos.get(t).a), l = Math.hypot(o.x - p.x, o.y - p.y);
        const cos = ((o.x - p.x) * sx + (o.y - p.y) * sy) / l;
        if (cos > 0.93 && (!(o.id === a.nodo || o.id === b.nodo) || (nivel && !this.tramos.get(t).alto)) && !(alto && this.arropa(this.tramos.get(t), tipo))) { r.motivo = alto ? 'Encima o debajo de esa calle solo cabe si es bastante más ancha' : 'Va casi pegada a otra calle'; return r; }
      }
    }
    if (alto || this.conAltos()) { r.cruces = this.cruces(a, b, pf, largo, tipo); if (r.cruces.motivo) { r.motivo = r.cruces.motivo; return r; } }
    r.coste = alto ? T.coste * (largo * PRECIO_NIVEL(nivel || a.nivel || b.nivel) + r.puente) : T.coste * (largo - r.puente) + T.coste * 5 * r.puente;
    if (r.ajeno) r.coste *= 1 + 0.4 * r.ajeno;
    r.ok = true;
    return r;
  }

  /** Metros desde un nudo hasta que la calle sale del asfalto de las demás: en una horquilla cerrada, muchos. */
  despeje(t, id) {
    const n = this.nodos.get(id), l = n.tramos.map((i) => this.tramos.get(i)), m = TIPOS[t.tipo].medio, de = (q) => { const o = this.nodos.get(q.a === id ? q.b : q.a), L = Math.hypot(o.x - n.x, o.y - n.y) || 1; return [(o.x - n.x) / L, (o.y - n.y) / L]; }, [ux, uy] = de(t);
    let d = l.length > 2 ? (n.c === 2 ? this.radioRotonda(n) : Math.max(...l.map((q) => TIPOS[q.tipo].medio))) : 0;
    for (const q of l) { if (q === t || !!q.alto !== !!t.alto) continue; const [vx, vy] = de(q), cos = ux * vx + uy * vy, sen = Math.abs(ux * vy - uy * vx); if (cos < -0.86) continue; d = Math.max(d, (TIPOS[q.tipo].medio + m * Math.max(0, cos)) / Math.max(0.2, sen)); }
    return Math.min(d, t.largo * 0.46);
  }

  /** Dónde van las farolas de una calle: metros desde el principio y lado. */
  farolas(t) {
    if (!t.tipo || t.tipo === 4 || t.puente || t.alto || t.peatonal) return []; const l = [], ra = this.despeje(t, t.a), rb = this.despeje(t, t.b);
    for (let d = ra + 9, k = 0; d < t.largo - rb - 6; d += t.tipo === 1 ? 42 : 34, k++) l.push([d, k % 2 ? 1 : -1]);
    const A = this.nodos.get(t.a), B = this.nodos.get(t.b), ux = (B.x - A.x) / t.largo, uy = (B.y - A.y) / t.largo, junto = [...new Set([...A.tramos, ...B.tramos])].map((i) => this.tramos.get(i)).filter((q) => q && q !== t && !q.alto);
    return l.filter(([d, q]) => { const w = q * (TIPOS[t.tipo].medio + 0.75), x = A.x + ux * d - uy * w, y = A.y + uy * d + ux * w; return !junto.some((o) => this.proyectar(o, x, y).d < TIPOS[o.tipo].medio); }); // en las esquinas muy cerradas, ninguna en mitad de la calle de al lado
  }

  /** Si en ese punto hay asfalto de otra calle (con un poco de margen). */
  asfalto(x, y, sin, m = 0) { for (const o of this.porTramo?.get(this.lugar(x, y)) ?? this.tramos.values()) if (o !== sin && !o.alto && o.tipo && this.tramos.has(o.id) && this.proyectar(o, x, y).d < TIPOS[o.tipo].medio + m) return true; return false; }

  /** Pasos de peatones de una calle: metros desde su principio, o null en el extremo que no lleva. Van de acera a acera, nunca en mitad de otra calle; en un trozo corto, uno solo. */
  cebras(t) {
    if (!t.tipo || t.tipo === 4 || t.alto || t.peatonal || t.puente) return [null, null];
    const A = this.nodos.get(t.a), B = this.nodos.get(t.b), L = t.largo, ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, m = TIPOS[t.tipo].medio, borde = (n) => Math.max(n.c === 2 && n.tramos.length > 2 ? this.radioRotonda(n) : Math.max(...n.tramos.map((i) => TIPOS[this.tramos.get(i).tipo].medio)), this.despeje(t, n.id)) + 2;
    const cruce = (n) => n.tramos.filter((i) => { const o = this.tramos.get(i); return !o.alto && o.tipo; }).length > 2, ra = borde(A), rb = borde(B), hueco = L - ra - rb;
    const libre = (d) => [d, d + 3].every((u) => { for (let l = -m - 1.6; l <= m + 1.6; l += 1.6) if (this.asfalto(A.x + ux * u - uy * l, A.y + uy * u + ux * l, t, 0.4)) return false; return true; });
    if (hueco < 8 || !(cruce(A) || cruce(B))) return [null, null];
    if (hueco < 34) { const d = L > 0 && cruce(A) && cruce(B) ? ra + hueco / 2 - 1.5 : cruce(A) ? ra : L - rb - 3; return libre(d) ? [d, null] : [null, null]; }
    let a = null, b = null; for (let k = 0; k <= 12 && k < hueco / 2 - 6; k += 1.5) { if (a === null && cruce(A) && libre(ra + k)) a = ra + k; if (b === null && cruce(B) && libre(L - rb - 3 - k)) b = L - rb - 3 - k; }
    return [a, b];
  }

  conAltos() { for (const t of this.tramos.values()) if (t.alto) return true; return false; }

  /** Si por el centro de esa calle cabe otra elevada o hundida y aún queda un carril a cada lado. */
  arropa(t, tipo) { return !t.alto && TIPOS[t.tipo].medio >= TIPOS[tipo].medio + 4; }

  /** Con qué calles se une una nueva y cuáles pasan por encima o por debajo. */
  cruces(A, B, pf, L, tipo, sin = []) {
    const dx = B.x - A.x, dy = B.y - A.y, paso = [], r = { nodos: [], cortes: [], motivo: '' }, m = TIPOS[tipo].medio;
    const mira = (s, h2) => { // une, deja pasar o choca
      const h = alturaEn(pf, s), d = Math.abs(h - h2); if (d < 0.2 && (!pf || nivelEn(pf, s) !== null)) return true;
      if (d < LIBRE || Math.min(...[-m, m].map((k) => Math.abs(alturaEn(pf, s + k) - h2))) < LIBRE - 1.5) { r.motivo = pf ? 'La rampa choca con otra calle: empieza más lejos o cambia de nivel' : 'Choca con la rampa de un puente o de un túnel'; return null; }
      return false;
    };
    for (const n of this.nodos.values()) {
      if (n.id === A.nodo || n.id === B.nodo || n === A || n === B) continue;
      const s = ((n.x - A.x) * dx + (n.y - A.y) * dy) / L, d = Math.abs((n.x - A.x) * dy - (n.y - A.y) * dx) / L;
      if (s <= 12 || s >= L - 12 || d >= 12) continue;
      const u = mira(s, (n.nivel ?? 0) * ALTO); if (u === null) return r; if (u) { r.nodos.push([s, n.id]); } paso.push(n.id);
    }
    for (const t of this.tramos.values()) {
      if (sin.includes(t.id) || [t.a, t.b].some((i) => i === (A.nodo ?? A.id) || i === (B.nodo ?? B.id) || r.nodos.some((p) => p[1] === i))) continue;
      const P = this.nodos.get(t.a), Q = this.nodos.get(t.b), ex = Q.x - P.x, ey = Q.y - P.y, det = dx * ey - dy * ex;
      if (Math.abs(det) < 1e-6) continue;
      const u = ((P.x - A.x) * ey - (P.y - A.y) * ex) / det, v = ((P.x - A.x) * dy - (P.y - A.y) * dx) / det;
      if (!(u > 0 && u < 1 && v > 0 && v < 1) || A.tramo === t.id || B.tramo === t.id) continue;
      if (Math.abs(det) < 0.36 * L * t.largo && (pf || t.alto) && (t.alto ? TIPOS[tipo].medio >= TIPOS[t.tipo].medio + 4 : this.arropa(t, tipo))) continue; // van en la misma línea, una sobre otra
      const w = mira(u * L, alturaEn(t.perfil, v * t.largo)); if (w === null) return r;
      if (w) { if (t.alto && nivelEn(t.perfil, v * t.largo) === null) { r.motivo = 'Choca con una rampa'; return r; } r.cortes.push([u * L, t, A.x + dx * u, A.y + dy * u]); }
    }
    return r;
  }

  crearNodo(x, y, nivel = 0) {
    const n = { id: this.siguiente++, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, tramos: [] }; if (nivel) n.nivel = nivel; // con la misma precisión que al guardar
    this.nodos.set(n.id, n);
    return n;
  }

  crearTramo(a, b, tipo, nombre, nivel = 0) {
    if (a === b) return null;
    const ya = this.nodos.get(a).tramos.map((i) => this.tramos.get(i)).find((t) => (t.a === b || t.b === b) && (t.nivel ?? 0) === nivel);
    if (ya) { if (tipo > ya.tipo) this.mejorar(ya, tipo); return ya; }
    const A = this.nodos.get(a), B = this.nodos.get(b), t = { id: this.siguiente++, a, b, tipo, nombre, largo: Math.hypot(A.x - B.x, A.y - B.y), flujo: [0, 0, 0], pie: 0, bus: 0, bici: 0, peatonal: 0 };
    this.tramos.set(t.id, t);
    A.tramos.push(t.id); B.tramos.push(t.id);
    this.asentar(t, nivel);
    return t;
  }

  /** Apunta si la calle va por el aire o por debajo, su perfil y el suelo que ocupa. */
  asentar(t, nivel = 0) {
    const A = this.nodos.get(t.a), B = this.nodos.get(t.b), na = A.nivel ?? 0, nb = B.nivel ?? 0;
    if (nivel || na || nb) { t.nivel = nivel; t.alto = true; t.perfil = perfil(na, nivel, nb, t.largo); t.huella = huella(t.perfil, t.largo); t.puente = false; } else t.puente = this.pisaCauce(A, B);
  }

  pisaCauce(A, B) {
    const L = Math.hypot(B.x - A.x, B.y - A.y); let moja = 0; // por una acequia estrecha la calle pasa sin más
    for (let d = 6; d < L; d += 6) { const c = this.celda(A.x + ((B.x - A.x) * d) / L, A.y + ((B.y - A.y) * d) / L), q = c < 0 ? 0 : this.base[c]; if (q === CAUCE) return true; moja = q === AGUA ? moja + 6 : 0; if (moja > 40) return true; }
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
    const n = this.crearNodo(x, y, t.alto ? Math.round(alturaEn(t.perfil, this.proyectar(t, x, y).s) / ALTO) : 0), { a, b, tipo, nombre, flujo, nivel } = t, suyas = [...this.parcelas.values()].filter((p) => p.t === t.id);
    const t1 = this.crearTramo(a, n.id, tipo, nombre, nivel), t2 = this.crearTramo(n.id, b, tipo, nombre, nivel);
    t1.flujo = [...flujo]; t2.flujo = [...flujo]; t1.bici = t2.bici = t.bici; t1.peatonal = t2.peatonal = t.peatonal; t1.pie = t2.pie = t.pie;
    this.quitarTramo(t);
    for (const p of suyas) p.t = this.proyectar(t1, p.x, p.y).d < this.proyectar(t2, p.x, p.y).d ? t1.id : t2.id;
    return n;
  }

  /** Construye la calle, la une con lo que cruza y crea las parcelas nuevas. */
  construir(ax, ay, bx, by, tipo, nombre = '', nivel = 0, na = 0, nb = 0) {
    const e = this.estudiar(ax, ay, bx, by, tipo, nivel, na, nb);
    if (!e.ok) return e;
    const fin = (p) => p.nodo ?? (p.tramo ? this.partir(this.tramos.get(p.tramo), p.x, p.y).id : this.crearNodo(p.x, p.y, p.nivel).id);
    const a = fin(e.a), b = fin({ nivel: e.b.nivel, ...this.ajustar(e.b.x, e.b.y, 3, e.b.nivel) }), A = this.nodos.get(a), B = this.nodos.get(b);
    const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), paso = [];
    if (e.cruces) { // hay calles a otra altura: solo se une con las de la suya
      const c = this.cruces(A, B, e.perfil, L, tipo); paso.push(...c.nodos); for (const [d, t, x, y] of c.cortes) paso.push([d, this.partir(t, x, y).id]);
    } else {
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
    }
    paso.sort((p, q) => p[0] - q[0]);
    const cadena = [a, ...paso.map((p) => p[1]), b];
    e.tramos = cadena.slice(1).map((n, i) => this.crearTramo(cadena[i], n, tipo, nombre, nivel)).filter(Boolean);
    this.repasar(e.tramos);
    return e;
  }

  mejorar(t, tipo) { t.tipo = tipo; this.ceder(t); this.repasar([t]); }

  /** Al ensanchar una calle, lo de los lados se echa atrás para dejar sitio a la acera. Lo que no puede moverse del todo se mueve lo que cabe. */
  ceder(t) {
    if (t.puente || t.alto) return 0; const A = this.nodos.get(t.a), B = this.nodos.get(t.b), ux = (B.x - A.x) / t.largo, uy = (B.y - A.y) / t.largo; let n = 0; this.indexar();
    for (const p of [...this.parcelas.values()].filter((p) => p.t === t.id).sort((a, b) => b.f - a.f || a.id - b.id)) {
      const l = -(p.x - A.x) * uy + (p.y - A.y) * ux, falta = TIPOS[t.tipo].medio + ACERA + (p.f ? FONDO + FONDO_HUERTA / 2 : FONDO / 2) - Math.abs(l); if (falta < 0.3) continue;
      if (!p.n && !p.obra && !p.z) { this.parcelas.delete(p.id); continue; } // un solar vacío se vuelve a trazar luego en su sitio
      const lista = this.porParcela.get(this.lugar(p.x, p.y)); if (lista) lista.splice(lista.indexOf(p), 1); const x0 = p.x, y0 = p.y;
      const pasos = []; for (let d = falta; d > 0.2; d -= 0.5) for (const w of [0, 1.5, -1.5, 3, -3]) pasos.push([d, w]); // si detrás no cabe, un poco hacia un lado
      for (const [d, w] of pasos) {
        p.x = Math.round((x0 - uy * d * Math.sign(l) + ux * w) * 10) / 10; p.y = Math.round((y0 + ux * d * Math.sign(l) + uy * w) * 10) / 10;
        for (const q of this.vecinas(p)) if (!q.n && !q.obra && !q.z && this.pega(p, q)) { this.parcelas.delete(q.id); const w = this.porParcela.get(this.lugar(q.x, q.y)); w.splice(w.indexOf(q), 1); }
        if (this.rect(this.base, p.x, p.y, p.r, FRENTE - 6, (p.f ? FONDO_HUERTA : FONDO) - 6, (v) => (v ? null : v)) && !this.pisaCalle(p) && !this.choca(p)) { n++; break; }
        p.x = x0; p.y = y0;
      }
      this.apuntar(p);
    }
    return n;
  }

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
      if (t.alto) { for (const [a, b] of t.huella) { const u = (a + b) / 2 / t.largo; this.rect(this.suelo, A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u, r, b - a, TIPOS[t.tipo].medio * 2 - 5, (v) => (v === HITO || v === AGUA ? v : CALLE)); } continue; }
      this.rect(this.suelo, (A.x + B.x) / 2, (A.y + B.y) / 2, r, t.largo + TIPOS[t.tipo].medio - 5, TIPOS[t.tipo].medio * 2 - 5, (v) => (v === HITO ? v : CALLE));
    }
    this.indexar(); const hecho = (p) => (p.n || p.obra) && p.z !== ZONA.HUERTA; // lo construido no se borra porque una calle roce su esquina: si estorba de verdad, la calle no se deja hacer
    for (const p of [...this.parcelas.values()]) if (!this.tramos.has(p.t) || (dentro(p) && ((!hecho(p) && !this.cabe(p)) || (fondos && p.f && !p.z)))) this.parcelas.delete(p.id);
    this.porParcela.clear();
    for (const p of this.parcelas.values()) { this.ocupar(p); this.apuntar(p); }
    for (const t of cerca) this.lotear(t, 0);
    if (fondos) for (const t of this.tramos.values()) if (!t.puente && !t.alto && [t.a, t.b].some((n) => dentro(this.nodos.get(n)))) this.lotear(t, 1); // el fondo de las manzanas, lo último: no quita sitio junto a las calles
    this.cambio++;
  }

  /** Radio de fuera. «e» es lo que sobresale de la calle más ancha: 9 la grande, 5 la mediana y 2,5 la pequeña. */
  radioRotonda(n, e = n.e ?? 9) { return Math.max(...n.tramos.map((i) => TIPOS[this.tramos.get(i).tipo].medio)) + e; }

  /** Radio del jardín del centro: lo que queda al quitar el carril. */
  isla(n) { const e = n.e ?? 9; return this.radioRotonda(n) - ANILLO[e]; }

  /** La rotonda más grande que cabe en un cruce sin tocar ningún edificio ni el cruce de al lado, o 0. */
  rotondaQueCabe(n, tallas = ROTONDAS) {
    const vecinos = n.tramos.map((i) => { const t = this.tramos.get(i), o = this.nodos.get(t.a === n.id ? t.b : t.a); return t.largo - (o.c === 2 && o.tramos.length > 2 ? this.radioRotonda(o) : 0); }), tope = Math.min(...vecinos) - 3;
    const cerca = [...this.parcelas.values()].filter((p) => (p.n || p.obra) && p.z !== ZONA.HUERTA && Math.hypot(p.x - n.x, p.y - n.y) < 60);
    return tallas.find((e) => { const r = this.radioRotonda(n, e); return r < tope && !cerca.some((p) => this.pisa(p, (x, y) => Math.hypot(n.x - x, n.y - y) < r)); }) ?? 0;
  }

  /** Si algún punto de la parcela cumple f. */
  pisa(p, f) {
    const c = Math.cos(p.r), s = Math.sin(p.r), H = p.f ? FONDO_HUERTA : FONDO;
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 6; j++) { const u = (i / 4 - 0.5) * (FRENTE - 1), v = (j / 6 - 0.5) * (H - 1); if (f(p.x + u * c - v * s, p.y + u * s + v * c)) return true; }
    return false;
  }

  cabe(p) { return this.rect(this.suelo, p.x, p.y, p.r, FRENTE - 6, (p.f ? FONDO_HUERTA : FONDO) - 6, (v) => (v ? null : v)) && !this.pisaCalle(p); }

  ocupar(p) { this.rect(this.suelo, p.x, p.y, p.r, FRENTE - 6, (p.f ? FONDO_HUERTA : FONDO) - 6, () => PARCELA); }

  /** Si la parcela se mete en una calle que no es la suya o en una rotonda. */
  pisaCalle(p) {
    const R = Math.hypot(FRENTE, p.f ? FONDO_HUERTA : FONDO) / 2, toca = (f) => this.pisa(p, f);
    for (const t of this.porTramo.get(this.lugar(p.x, p.y)) ?? []) {
      if (t.id === p.t) continue;
      const a = this.nodos.get(t.a), b = this.nodos.get(t.b), m = TIPOS[t.tipo].medio + 0.8, dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy;
      const d2 = (x, y) => { let k = limitar(((x - a.x) * dx + (y - a.y) * dy) / L2, 0, 1); if (t.alto) { let m = null; for (const [p, w] of t.huella) { const c = limitar(k, p / t.largo, w / t.largo); if (m === null || Math.abs(c - k) < Math.abs(m - k)) m = c; } if (m === null) return Infinity; k = m; } const q = a.x + dx * k - x, w = a.y + dy * k - y; return q * q + w * w; };
      if (d2(p.x, p.y) < (R + m) ** 2 && toca((x, y) => d2(x, y) < m * m)) return true;
    }
    for (const n of this.rotondas) { const r = this.radioRotonda(n) + 1; if (Math.hypot(n.x - p.x, n.y - p.y) < R + r && toca((x, y) => Math.hypot(n.x - x, n.y - y) < r)) return true; }
    return false;
  }

  vecinas(p) { const l = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) l.push(...(this.porParcela.get(this.lugar(p.x + i * 80, p.y + j * 80)) ?? [])); return l; }
  /** Si choca con otra parcela (rectángulos girados), con un metro de margen. */
  choca(p) { return this.vecinas(p).some((q) => this.pega(p, q)); }
  pega(p, q) {
    const medidas = (q) => [FRENTE / 2 - 0.5, (q.f ? FONDO_HUERTA : FONDO) / 2 - 0.5];
    const [a, b] = medidas(p), ejes = (q) => [[Math.cos(q.r), Math.sin(q.r)], [-Math.sin(q.r), Math.cos(q.r)]], E = ejes(p);
    const dx = q.x - p.x, dy = q.y - p.y; if (dx * dx + dy * dy > 2700) return false;
    const [c, d] = medidas(q), G = ejes(q);
    return [...E, ...G].every(([x, y]) => Math.abs(dx * x + dy * y) < a * Math.abs(E[0][0] * x + E[0][1] * y) + b * Math.abs(E[1][0] * x + E[1][1] * y) + c * Math.abs(G[0][0] * x + G[0][1] * y) + d * Math.abs(G[1][0] * x + G[1][1] * y));
  }

  lotear(t, f) {
    if (t.puente || t.alto) return;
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
  rutas(origen, tiempo, tope = Infinity) {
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
      if (d > tope) break;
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
