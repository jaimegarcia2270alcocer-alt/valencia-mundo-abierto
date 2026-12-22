// Viajes con origen y destino. Cada uno busca la ruta más rápida con los atascos que hay en ese momento.
import { TIPOS, ZONA } from './red.js';

export const CLASES = ['Al trabajo', 'De compras', 'Camiones'];
export const flujo = (t) => t.flujo[0] + t.flujo[1] + t.flujo[2];
export const carga = (t) => flujo(t) / TIPOS[t.tipo].capacidad;
/** Segundos en recorrer un tramo: libre, y hasta cinco veces más con atasco. */
export const tiempo = (t) => (t.largo / TIPOS[t.tipo].velocidad) * (1 + Math.min(4, 0.8 * carga(t) ** 4)) + (t.cruce ?? 1) * (5 + Math.min(40, 14 * Math.max(0, carga(t) - 0.7)));

/** Lo que cuesta pasar por los cruces de cada calle: nada si solo es una curva, menos con semáforo y aún menos con rotonda. */
export function medirCruces(red) {
  const pasa = (n) => (n.tramos.length < 3 ? 0.1 : n.c === 2 ? 0.45 : n.c === 1 ? 0.7 : 1);
  for (const t of red.tramos.values()) t.cruce = (pasa(red.nodos.get(t.a)) + pasa(red.nodos.get(t.b))) / 2;
}

/** El extremo del tramo más cercano a la parcela. */
export function nodoDe(red, p) {
  const t = red.tramos.get(p.t);
  if (!t) return null;
  return red.proyectar(t, p.x, p.y).s < t.largo / 2 ? t.a : t.b;
}

export function calcularTrafico(P) {
  const { red } = P, casas = new Map(), trabajo = new Map(), tienda = new Map(), industria = new Map(), huerta = new Map();
  const suma = (m, n, v) => v && m.set(n, (m.get(n) ?? 0) + v);
  for (const p of red.parcelas.values()) {
    if (!p.z || (!p.o && !p.sv)) continue;
    const n = nodoDe(red, p);
    if (n === null) continue;
    if (p.z === ZONA.VIVIENDA) suma(casas, n, p.o);
    else suma(trabajo, n, p.o);
    if (p.z === ZONA.COMERCIO) suma(tienda, n, p.o);
    if (p.z === ZONA.TALLER) suma(industria, n, p.o);
    if (p.z === ZONA.HUERTA) suma(huerta, n, p.o);
  }
  if (P.sedera) { const [x, y] = red.mapa.hitos.fabrica; let m = null, d = 400; for (const n of red.nodos.values()) { const e = Math.hypot(n.x - x, n.y - y); if (e < d) { d = e; m = n.id; } } if (m) { suma(trabajo, m, P.sedera); suma(industria, m, P.sedera); } }
  medirCruces(red);
  const salidas = P.salidas(), nuevo = new Map();
  for (const t of red.tramos.values()) nuevo.set(t.id, [0, 0, 0]);
  const cubierto = coberturaBus(P);
  const U = P.uso, fuera = U.camion + U.tren + U.barco + U.avion, porCamion = fuera ? 0.35 + 0.65 * (U.camion / fuera) : 1; // lo que va en tren o en barco no llena las calles
  const motor = P.cocheUso(), rutasVista = [];
  let total = 0, segundos = 0, bus = 0, andando = 0;

  const repartir = (o, r, destinos, viajes, clase, freno) => {
    const pesos = [];
    let s = 0;
    for (const [d, v] of destinos) {
      const t = r.dist.get(d);
      if (t === undefined) continue;
      const w = v * Math.exp(-t / freno);
      if (w > 0) { pesos.push([d, w]); s += w; }
    }
    if (!s) return;
    const llega = new Map();
    for (const [d, w] of pesos) {
      let v = (viajes * w) / s;
      if (clase < 2) {
        const t = r.dist.get(d), anda = t < 60 ? 0.9 : t < 130 ? 0.55 : t < 220 ? 0.2 : 0.04;
        andando += v * anda;
        v *= 1 - anda;
        const enBus = Math.min(cubierto.get(o) ?? 0, cubierto.get(d) ?? 0) * 0.62 * v;
        bus += enBus;
        v = (v - enBus) * motor;
        total += v; segundos += v * t;
      }
      llega.set(d, (llega.get(d) ?? 0) + v);
      if (v > 0.5) rutasVista.push([v, o, d, clase, r]);
    }
    for (let i = r.orden.length - 1; i > 0; i--) {
      const n = r.orden[i], v = llega.get(n);
      if (!v) continue;
      const t = r.desde.get(n), m = t.a === n ? t.b : t.a;
      nuevo.get(t.id)[clase] += v;
      llega.set(m, (llega.get(m) ?? 0) + v);
    }
  };
  for (const [o, gente] of casas) {
    const r = red.rutas(o, tiempo);
    repartir(o, r, trabajo, gente * 0.38 * 0.62, 0, 260);
    repartir(o, r, tienda, gente * 0.13, 1, 150);
  }
  for (const [lista, viajes, destinos] of [[industria, 0.16, salidas], [huerta, 0.3, [...tienda, ...salidas]], [industria, 0.08, tienda]]) {
    for (const [o, v] of lista) repartir(o, red.rutas(o, tiempo), destinos, v * viajes * P.mod('camiones', 1) * porCamion, 2, 600);
  }
  if (P.mod('paso', 0)) for (const [o] of salidas) repartir(o, red.rutas(o, tiempo), salidas.filter((s) => s[0] !== o), P.mod('paso', 0), 2, 900);
  let peor = 0, km = 0, atasco = 0;
  for (const t of red.tramos.values()) {
    const n = nuevo.get(t.id);
    for (let i = 0; i < 3; i++) t.flujo[i] += (n[i] - t.flujo[i]) * 0.4;
    const c = carga(t);
    peor = Math.max(peor, c); km += t.largo; atasco += t.largo * Math.max(0, Math.min(1, (c - 0.6) / 0.6));
  }
  // unas cuantas rutas para los coches que se ven
  const total2 = rutasVista.reduce((s, r) => s + r[0], 0);
  P.rutasVista = [];
  for (let i = 0; i < 260 && total2; i++) {
    let k = ((i + 0.5) / 260) * total2, j = 0;
    while (j < rutasVista.length - 1 && k > rutasVista[j][0]) k -= rutasVista[j++][0];
    const [, o, d, clase, r] = rutasVista[j], camino = [d];
    for (let n = d; n !== o;) { const t = r.desde.get(n); if (!t) break; n = t.a === n ? t.b : t.a; camino.push(n); }
    if (camino.length > 1) P.rutasVista.push({ camino: camino.reverse(), clase });
  }
  P.trafico = { coches: Math.round(total), media: total ? segundos / total : 0, peor, atasco: km ? atasco / km : 0, bus: Math.round(bus), andando: Math.round(andando) };
}

/** Calidad del autobús (0 a 1) en cada cruce con parada a menos de 340 m. */
export function coberturaBus(P) {
  const c = new Map();
  for (const l of P.lineas) {
    const paradas = l.paradas.filter((n) => P.red.nodos.has(n));
    if (paradas.length < 2) continue;
    const q = Math.min(1, (l.buses * 1.6) / Math.max(1, largoLinea(P, l) / 1000)) * (1 - 0.5 * P.trafico.atasco) * P.mod('bus', 1);
    for (const i of paradas) {
      const a = P.red.nodos.get(i);
      for (const n of P.red.nodos.values()) if (Math.hypot(n.x - a.x, n.y - a.y) < 340) c.set(n.id, Math.max(c.get(n.id) ?? 0, q));
    }
  }
  return c;
}

export function rutaLinea(P, l) {
  const camino = [], paradas = l.paradas.filter((n) => P.red.nodos.has(n));
  for (let i = 0; i + 1 < paradas.length; i++) {
    const r = P.red.rutas(paradas[i], (t) => t.largo), tramo = [paradas[i + 1]];
    for (let n = paradas[i + 1]; n !== paradas[i];) { const t = r.desde.get(n); if (!t) return camino; n = t.a === n ? t.b : t.a; tramo.push(n); }
    tramo.reverse();
    camino.push(...(camino.length ? tramo.slice(1) : tramo));
  }
  return camino;
}

export function largoLinea(P, l) {
  const c = rutaLinea(P, l);
  let s = 0;
  for (let i = 1; i < c.length; i++) { const a = P.red.nodos.get(c[i - 1]), b = P.red.nodos.get(c[i]); s += Math.hypot(a.x - b.x, a.y - b.y); }
  return s;
}
