// El mapa sin gráficos: relieve, tipos de suelo, obstáculos y nombres de calles.
// Coordenadas en metros: x hacia el este, y hacia el norte, h hacia arriba.

export const SUELO = { TIERRA: 0, ASFALTO: 1, ACERA: 2, CESPED: 3, AGUA: 4 };
const ALTO_ACERA = 0.12;
const TRAMA = 12; // lado de las casillas donde se buscan obstáculos

/** [x0,y0,x1,y1,...] en decímetros -> [[x,y],...] en metros */
export function puntos(lista) {
  const salida = [];
  for (let i = 0; i < lista.length; i += 2) salida.push([lista[i] / 10, lista[i + 1] / 10]);
  return salida;
}

/** Rellena un polígono (con agujeros) en una cuadrícula de 1 m. */
export function rellenar(rejilla, poligono, valor) {
  const { x0, y0, ancho, alto, celdas } = rejilla;
  let abajo = Infinity, arriba = -Infinity;
  for (const [, y] of poligono[0]) { abajo = Math.min(abajo, y); arriba = Math.max(arriba, y); }
  const j0 = Math.max(0, Math.floor(abajo - y0)), j1 = Math.min(alto - 1, Math.ceil(arriba - y0));
  for (let j = j0; j <= j1; j++) {
    const y = y0 + j + 0.5, cortes = [];
    for (const anillo of poligono) {
      for (let k = 0, m = anillo.length - 1; k < anillo.length; m = k++) {
        const [ax, ay] = anillo[m], [bx, by] = anillo[k];
        if (ay > y !== by > y) cortes.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
      }
    }
    cortes.sort((a, b) => a - b);
    for (let c = 0; c + 1 < cortes.length; c += 2) {
      const i0 = Math.max(0, Math.ceil(cortes[c] - x0 - 0.5));
      const i1 = Math.min(ancho - 1, Math.floor(cortes[c + 1] - x0 - 0.5));
      if (i1 >= i0) celdas.fill(valor, j * ancho + i0, j * ancho + i1 + 1);
    }
  }
}

function cercano(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return [ax + dx * t, ay + dy * t];
}

export class Mapa {
  constructor(zona) {
    const r = zona.relieve;
    this.relieve = r;
    this.alturas = new Uint8Array(r.nx * r.ny);
    for (let i = 0, n = 0; i < r.datos.length; i += 2) {
      this.alturas.fill(r.datos[i], n, n + r.datos[i + 1]);
      n += r.datos[i + 1];
    }
    const [oeste, sur, este, norte] = zona.limite.map((v) => v / 10);
    this.limite = { oeste, sur, este, norte };

    const nueva = () => {
      const ancho = Math.ceil(este - oeste + 120), alto = Math.ceil(norte - sur + 120);
      return { x0: oeste - 60, y0: sur - 60, ancho, alto, celdas: new Uint8Array(ancho * alto) };
    };
    this.suelos = nueva();
    this.tableros = nueva();
    const pintar = (rejilla, lista, valor) => lista.forEach((p) => rellenar(rejilla, p.map(puntos), valor));
    for (const capa of ['parque', 'cesped', 'campo']) pintar(this.suelos, zona[capa], SUELO.CESPED);
    zona.agua.forEach((a) => pintar(this.suelos, a.p, SUELO.AGUA));
    pintar(this.suelos, zona.aceras, SUELO.ACERA);
    pintar(this.suelos, zona.asfalto, SUELO.ASFALTO);
    pintar(this.tableros, zona.puentes, 1);

    this.casillas = new Map();
    for (const e of zona.edificios) {
      if (e.s > 25) continue; // marquesinas y voladizos: se pasa por debajo
      const base = e.b / 10;
      for (const poligono of e.p) for (const a of poligono) this.muro(puntos(a), base - 1, base + e.h / 10);
    }
    this.barandillas = [];
    for (const poligono of zona.puentes) for (const a of poligono) this.barandilla(puntos(a));
    for (let i = 0; i < zona.arboles.length; i += 3) {
      const x = zona.arboles[i] / 10, y = zona.arboles[i + 1] / 10, h = this.relieveEn(x, y);
      this.poste(x, y, 0.22, h - 1, h + 5);
    }
    this.calles = Object.entries(zona.calles).map(([nombre, lineas]) => [nombre, lineas.map(puntos)]);
  }

  apuntar(obstaculo, x0, y0, x1, y1) {
    for (let i = Math.floor(x0 / TRAMA); i <= Math.floor(x1 / TRAMA); i++) {
      for (let j = Math.floor(y0 / TRAMA); j <= Math.floor(y1 / TRAMA); j++) {
        const clave = i * 10007 + j;
        if (!this.casillas.has(clave)) this.casillas.set(clave, []);
        this.casillas.get(clave).push(obstaculo);
      }
    }
  }

  tramo(a, b, abajo, arriba) {
    const m = 2;
    this.apuntar({ a, b, r: 0, abajo, arriba },
      Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.max(a[0], b[0]) + m, Math.max(a[1], b[1]) + m);
  }

  muro(anillo, abajo, arriba) {
    anillo.forEach((a, i) => this.tramo(a, anillo[(i + 1) % anillo.length], abajo, arriba));
  }

  poste(x, y, r, abajo, arriba) {
    const m = r + 2, c = [x, y];
    this.apuntar({ a: c, b: c, r, abajo, arriba }, x - m, y - m, x + m, y + m);
  }

  /** Los bordes de un puente llevan barandilla solo donde debajo hay desnivel. */
  barandilla(anillo) {
    anillo.forEach((a, i) => {
      const b = anillo[(i + 1) % anillo.length];
      const largo = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(largo / 4));
      for (let k = 0; k < n; k++) {
        const en = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        const p = en(k / n), q = en((k + 1) / n), m = en((k + 0.5) / n);
        const nx = -(b[1] - a[1]) / largo, ny = (b[0] - a[0]) / largo;
        const caida = [1.5, -1.5].some((d) => {
          const x = m[0] + nx * d, y = m[1] + ny * d;
          return !this.hayTablero(x, y) && this.relieveEn(x, y) < -0.6;
        });
        if (!caida) continue;
        this.barandillas.push([p, q]);
        this.tramo(p, q, -1.8, 1.2);
      }
    });
  }

  celda(rejilla, x, y) {
    const i = Math.floor(x - rejilla.x0), j = Math.floor(y - rejilla.y0);
    return i < 0 || j < 0 || i >= rejilla.ancho || j >= rejilla.alto ? 0 : rejilla.celdas[j * rejilla.ancho + i];
  }

  hayTablero(x, y) { return this.celda(this.tableros, x, y) === 1; }

  /** Altura del terreno, sin contar puentes ni aceras. */
  relieveEn(x, y) {
    const { x: x0, y: y0, nx, ny, celda, hondo } = this.relieve;
    const u = Math.min(nx - 1.001, Math.max(0, (x - x0) / celda)), v = Math.min(ny - 1.001, Math.max(0, (y - y0) / celda));
    const i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, k = j * nx + i, d = this.alturas;
    const media = (d[k] * (1 - s) + d[k + 1] * s) * (1 - t) + (d[k + nx] * (1 - s) + d[k + nx + 1] * s) * t;
    return (-hondo * media) / 250;
  }

  /** Superficie sobre la que rueda algo que está a la altura h: { h, tipo }. */
  pisa(x, y, h) {
    const terreno = this.relieveEn(x, y), tipo = this.celda(this.suelos, x, y);
    const arriba = this.hayTablero(x, y) && h > -2.2;
    const base = arriba ? 0 : terreno;
    if (!arriba && terreno < -0.6 && (tipo === SUELO.ASFALTO || tipo === SUELO.ACERA)) {
      return { h: terreno, tipo: SUELO.CESPED }; // debajo de un puente
    }
    return { h: tipo === SUELO.ACERA ? base + ALTO_ACERA : base, tipo };
  }

  /** Empuja un círculo fuera de los obstáculos. Devuelve los choques [{nx, ny, hondura}]. */
  choques(x, y, radio, h) {
    const salida = [];
    for (const o of this.casillas.get(Math.floor(x / TRAMA) * 10007 + Math.floor(y / TRAMA)) ?? []) {
      if (o.fuera || h < o.abajo || h > o.arriba) continue;
      const [cx, cy] = cercano(x, y, o.a[0], o.a[1], o.b[0], o.b[1]);
      const d = Math.hypot(x - cx, y - cy), hondura = radio + o.r - d;
      if (hondura > 0 && d > 1e-6) salida.push({ nx: (x - cx) / d, ny: (y - cy) / d, hondura });
    }
    return salida;
  }

  /** Calle con nombre más próxima: { nombre, x, y, rumbo, distancia }. */
  calleCerca(x, y) {
    let mejor = null;
    for (const [nombre, lineas] of this.calles) {
      for (const l of lineas) {
        for (let i = 1; i < l.length; i++) {
          const [cx, cy] = cercano(x, y, ...l[i - 1], ...l[i]);
          const distancia = Math.hypot(x - cx, y - cy);
          if (!mejor || distancia < mejor.distancia) {
            mejor = { nombre, x: cx, y: cy, distancia, rumbo: Math.atan2(l[i][1] - l[i - 1][1], l[i][0] - l[i - 1][0]) };
          }
        }
      }
    }
    return mejor;
  }
}
