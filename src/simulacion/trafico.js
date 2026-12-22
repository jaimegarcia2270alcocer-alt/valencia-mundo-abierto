// Viajes con origen y destino. Cada uno busca la ruta más rápida con los atascos que hay en ese momento.
import { TIPOS, ZONA } from './red.js';

// radio: hasta dónde anda la gente. cuota: viajes en coche que quita como mucho. km y parada: lo que cuesta hacerlo. mes: por kilómetro. unidad: cada vehículo al mes.
export const TRANSPORTE = {
  bus: { nombre: 'Autobús', radio: 340, cuota: 0.62, km: 0, parada: 0, mes: 0, unidad: 38, ritmo: 1.6, atasco: 0.5, max: 6, cap: null },
  tranvia: { nombre: 'Tranvía', radio: 430, cuota: 0.75, km: 1500, parada: 60, mes: 30, unidad: 46, ritmo: 2.4, atasco: 0.12, max: 3, cap: 'tranvia' },
  metro: { nombre: 'Metro', radio: 560, cuota: 0.88, km: 5200, parada: 420, mes: 65, unidad: 60, ritmo: 3.4, atasco: 0, max: 4, cap: 'metro' },
};
export const capacidadDe = (t) => TIPOS[t.tipo].capacidad * (t.bici ? 0.9 : 1);

export const CLASES = ['Al trabajo', 'De compras', 'Camiones'];
export const flujo = (t) => t.flujo[0] + t.flujo[1] + t.flujo[2];
export const carga = (t) => flujo(t) / capacidadDe(t);
const FRENO = [1, 1.7, 3.2]; // calles normales, a 30 y solo para vecinos
/** Segundos en recorrer un tramo: libre, y hasta cinco veces más con atasco. */
export const tiempo = (t) => ((t.largo * (t.peatonal ? 7 : FRENO[t.calma ?? 0])) / TIPOS[t.tipo].velocidad) * (1 + Math.min(4, 0.8 * carga(t) ** 4)) + (t.cruce ?? 1) * (5 + Math.min(40, 14 * Math.max(0, carga(t) - 0.7)));

/** Gente a pie que cabe con holgura en las aceras de cada tipo de calle. En una peatonal cabe seis veces más. */
const ACERAS = [90, 420, 900, 1500, 240];
export const cabenAPie = (t) => ACERAS[t.tipo] * (t.peatonal ? 6 : 1);
export const cargaPie = (t) => (t.pie ?? 0) / cabenAPie(t);
/** Metros que «parece» que hay al andar: una peatonal se hace corta y una avenida llena de coches, larga. Por un viaducto no se anda. */
export const paseo = (t) => (t.alto ? Infinity : t.largo * (t.peatonal ? 0.6 : [1, 0.9, 0.75][t.calma ?? 0] * [1.15, 1, 1.05, 1.15, 0.9][t.tipo] * (1 + 0.25 * Math.min(1, carga(t)))) * (1 + 0.4 * Math.min(2, Math.max(0, cargaPie(t) - 1))));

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
  const pie = new Map(); for (const t of red.tramos.values()) { nuevo.set(t.id, [0, 0, 0]); pie.set(t.id, 0); }
  const cubierto = coberturaBus(P), carriles = redBici(P), cuotaBici = 0.4 * P.mod('bici', 1); let enBici = 0;
  const U = P.uso, fuera = U.camion + U.tren + U.barco + U.avion, porCamion = fuera ? 0.35 + 0.65 * (U.camion / fuera) : 1; // lo que va en tren o en barco no llena las calles
  const motor = P.cocheUso(), rutasVista = [];
  let total = 0, segundos = 0, bus = 0, andando = 0;

  const repartir = (o, r, destinos, viajes, clase, freno, rp) => {
    const pesos = [];
    let s = 0;
    for (const [d, v] of destinos) {
      const t = r.dist.get(d);
      if (t === undefined) continue;
      const w = v * Math.exp(-t / freno);
      if (w > 0) { pesos.push([d, w]); s += w; }
    }
    if (!s) return;
    const llega = new Map(), llegaPie = new Map();
    for (const [d, w] of pesos) {
      let v = (viajes * w) / s;
      if (clase < 2) {
        const t = r.dist.get(d), m = rp.dist.get(d), anda = m === undefined ? 0 : 0.03 + 0.89 * Math.exp(-((m / 1050) ** 1.6));
        andando += v * anda; if (anda) llegaPie.set(d, (llegaPie.get(d) ?? 0) + v * anda);
        v *= 1 - anda;
        const enBus = Math.min(cubierto.get(o) ?? 0, cubierto.get(d) ?? 0) * v;
        bus += enBus; v -= enBus;
        const A = carriles.get(o), B = carriles.get(d), pedal = A && A === B && t < 900 ? cuotaBici * Math.min(1, A.largo / 2600) * v : 0; // solo sirve si el carril une los dos sitios
        enBici += pedal; if (pedal > 0.3) rutasVista.push([pedal * 2, o, d, 3, r]);
        v = (v - pedal) * motor;
        total += v; segundos += v * t;
      }
      llega.set(d, (llega.get(d) ?? 0) + v);
      if (v > 0.5) rutasVista.push([v, o, d, clase, r]);
    }
    if (clase < 2) for (let i = rp.orden.length - 1; i > 0; i--) {
      const n = rp.orden[i], v = llegaPie.get(n); if (!v) continue;
      const t = rp.desde.get(n), m = t.a === n ? t.b : t.a; pie.set(t.id, pie.get(t.id) + v * 2); llegaPie.set(m, (llegaPie.get(m) ?? 0) + v); // ida y vuelta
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
    const r = red.rutas(o, tiempo), rp = red.rutas(o, paseo, 2600);
    repartir(o, r, trabajo, gente * 0.38 * 0.62, 0, 260, rp);
    repartir(o, r, tienda, gente * 0.13, 1, 150, rp);
  }
  for (const [lista, viajes, destinos] of [[industria, 0.16, salidas], [huerta, 0.3, [...tienda, ...salidas]], [industria, 0.08, tienda]]) {
    for (const [o, v] of lista) repartir(o, red.rutas(o, tiempo), destinos, v * viajes * P.mod('camiones', 1) * porCamion, 2, 600);
  }
  if (P.mod('paso', 0)) for (const [o] of salidas) repartir(o, red.rutas(o, tiempo), salidas.filter((s) => s[0] !== o), P.mod('paso', 0), 2, 900);
  let peor = 0, km = 0, atasco = 0;
  for (const t of red.tramos.values()) {
    const n = nuevo.get(t.id); t.pie = (t.pie ?? 0) + (pie.get(t.id) - (t.pie ?? 0)) * 0.4;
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
    const [, o, d, clase, r] = rutasVista[j], camino = [d], vias = [];
    for (let n = d; n !== o;) { const t = r.desde.get(n); if (!t) break; n = t.a === n ? t.b : t.a; camino.push(n); vias.push(t.id); }
    if (camino.length > 1) P.rutasVista.push({ camino: camino.reverse(), vias: vias.reverse(), clase });
  }
  P.trafico = { coches: Math.round(total), media: total ? segundos / total : 0, peor, atasco: km ? atasco / km : 0, bus: Math.round(bus), bici: Math.round(enBici), andando: Math.round(andando) };
}

/** Trozos de carril bici unidos entre sí. A cada cruce cercano le dice qué trozo tiene y lo largo que es. */
export function redBici(P) {
  const { red } = P, m = new Map(), visto = new Set();
  for (const t0 of red.tramos.values()) {
    if (!t0.bici || visto.has(t0.id)) continue;
    const g = { largo: 0 }, cola = [t0], nodos = new Set(); visto.add(t0.id);
    while (cola.length) { const t = cola.pop(); g.largo += t.largo; for (const n of [t.a, t.b]) { nodos.add(n); for (const k of red.nodos.get(n).tramos) { const o = red.tramos.get(k); if (o.bici && !visto.has(k)) { visto.add(k); cola.push(o); } } } }
    const l = [...nodos].map((n) => red.nodos.get(n));
    for (const n of red.nodos.values()) { const y = m.get(n.id); if ((!y || y.largo < g.largo) && l.some((q) => Math.abs(q.x - n.x) < 170 && Math.hypot(q.x - n.x, q.y - n.y) < 170)) m.set(n.id, g); }
  }
  return m;
}

/** Parte de los viajes que se lleva el transporte público en cada cruce con parada cerca. */
export function coberturaBus(P) {
  const c = new Map();
  for (const l of P.lineas) {
    const paradas = l.paradas.filter((n) => P.red.nodos.has(n));
    if (paradas.length < 2) continue;
    const T = TRANSPORTE[l.tipo ?? 'bus'], q = Math.min(1, (l.buses * T.ritmo) / Math.max(1, largoLinea(P, l) / 1000)) * (1 - T.atasco * P.trafico.atasco) * (l.tipo ? 1 : P.mod('bus', 1)) * T.cuota;
    for (const i of paradas) {
      const a = P.red.nodos.get(i);
      for (const n of P.red.nodos.values()) if (Math.hypot(n.x - a.x, n.y - a.y) < T.radio) c.set(n.id, Math.max(c.get(n.id) ?? 0, q));
    }
  }
  return c;
}

export function rutaLinea(P, l) {
  const camino = [], paradas = l.paradas.filter((n) => P.red.nodos.has(n));
  if (l.tipo === 'metro') return paradas; // va por debajo, en línea recta
  for (let i = 0; i + 1 < paradas.length; i++) {
    const r = P.red.rutas(paradas[i], (t) => (t.alto ? (l.tipo ? Infinity : t.largo * 1.05) : t.largo)), tramo = [paradas[i + 1]];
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
