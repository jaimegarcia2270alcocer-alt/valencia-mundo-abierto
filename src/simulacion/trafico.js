// Viajes con origen y destino. Cada uno busca la ruta más rápida con los atascos que hay en ese momento.
import { pasosNivel } from './vias.js';
import { TIPOS, ZONA } from './red.js';
import { medirAccesos } from './puerto.js';

// plazas: viajes al día que caben en cada vehículo. radio: hasta dónde anda la gente. cuota: viajes en coche que quita como mucho. km y parada: lo que cuesta hacerlo. mes: por kilómetro. unidad: cada vehículo al mes.
export const TRANSPORTE = {
  bus: { nombre: 'Autobús', radio: 340, cuota: 0.62, km: 0, parada: 0, mes: 0, unidad: 38, plazas: 330, ritmo: 1.6, atasco: 0.5, max: 6, cap: null },
  tranvia: { nombre: 'Tranvía', radio: 430, cuota: 0.75, km: 1500, parada: 60, mes: 30, unidad: 46, plazas: 900, ritmo: 2.4, atasco: 0.12, max: 3, cap: 'tranvia' },
  metro: { nombre: 'Metro', radio: 560, cuota: 0.88, km: 5200, parada: 420, mes: 65, unidad: 60, plazas: 2400, ritmo: 3.4, atasco: 0, max: 4, cap: 'metro' },
};
export const capacidadDe = (t) => TIPOS[t.tipo].capacidad * (t.bici ? 0.9 : 1);

export const CLASES = ['Al trabajo', 'De compras', 'Camiones'];
export const flujo = (t) => t.flujo[0] + t.flujo[1] + t.flujo[2];
export const carga = (t) => flujo(t) / capacidadDe(t);
const FRENO = [1, 1.7, 3.2]; // calles normales, a 30 y solo para vecinos
/** Segundos en recorrer un tramo: libre, y hasta cinco veces más con atasco. */
export const tiempo = (t) => ((t.largo * (t.peatonal ? 7 : FRENO[t.calma ?? 0])) / TIPOS[t.tipo].velocidad) * (1 + Math.min(4, 0.8 * carga(t) ** 4)) + 9 * (t.pasos ?? 0) + (t.cruce ?? 1) * (5 + Math.min(40, 14 * Math.max(0, carga(t) - 0.7)));

/** Gente a pie que cabe con holgura en las aceras de cada tipo de calle. En una peatonal cabe seis veces más. */
const ACERAS = [90, 420, 900, 1500, 240];
export const cabenAPie = (t) => ACERAS[t.tipo] * (t.peatonal ? 6 : 1);
export const cargaPie = (t) => (t.pie ?? 0) / cabenAPie(t);
/** Metros que «parece» que hay al andar: una peatonal se hace corta y una avenida llena de coches, larga. Por un viaducto no se anda. */
export const paseo = (t) => (t.alto ? Infinity : t.largo * (t.peatonal ? 0.6 : [1, 0.9, 0.75][t.calma ?? 0] * [1.15, 1, 1.05, 1.15, 0.9][t.tipo] * (1 + 0.25 * Math.min(1, carga(t)))) * (1 + 0.4 * Math.min(2, Math.max(0, cargaPie(t) - 1))));

const PASO_ROTONDA = { 16: 0.34, 9: 0.45, 5: 0.52, 2.5: 0.6 };
/** Lo que cuesta pasar por los cruces de cada calle: nada si solo es una curva, menos con semáforo y aún menos con rotonda. */
export function medirCruces(red) {
  const pasa = (n) => (n.tramos.length < 3 ? 0.1 : n.c === 2 ? PASO_ROTONDA[n.e ?? 9] : n.c === 1 ? 0.7 : 1);
  for (const t of red.tramos.values()) t.cruce = (pasa(red.nodos.get(t.a)) + pasa(red.nodos.get(t.b))) / 2;
}

/** El extremo del tramo más cercano a la parcela. */
export function nodoDe(red, p) {
  const t = red.tramos.get(p.t);
  if (!t) return null;
  return red.proyectar(t, p.x, p.y).s < t.largo / 2 ? t.a : t.b;
}

/** La red en listas de números, para buscar caminos deprisa: nudos, sus tramos y a dónde lleva cada uno. */
function malla(red) {
  const ids = [...red.nodos.keys()], i = new Map(ids.map((n, k) => [n, k])), T = [...red.tramos.values()], e = new Map(T.map((t, k) => [t.id, k])), ini = new Int32Array(ids.length + 1), tramo = [], otro = [];
  ids.forEach((n, k) => { for (const id of red.nodos.get(n).tramos) { const t = red.tramos.get(id); tramo.push(e.get(id)); otro.push(i.get(t.a === n ? t.b : t.a)); } ini[k + 1] = tramo.length; });
  const tope = tramo.length + 2;
  return { ids, i, T, n: ids.length, a: Int32Array.from(T, (t) => i.get(t.a)), b: Int32Array.from(T, (t) => i.get(t.b)), ini, tramo: Int32Array.from(tramo), otro: Int32Array.from(otro), hd: new Float64Array(tope), hn: new Int32Array(tope), hecho: new Uint8Array(ids.length) };
}
/** Lo que se tarda desde un nudo a todos los demás. coste: por tramo. via: por qué tramo se llega. orden: cómo se van alcanzando. */
function alcanzar(M, origen, coste, tope = Infinity) {
  const dist = new Float64Array(M.n).fill(Infinity), via = new Int32Array(M.n).fill(-1), orden = new Int32Array(M.n), { hd, hn, hecho, ini, tramo, otro } = M; hecho.fill(0);
  let largo = 1, vistos = 0; hd[0] = 0; hn[0] = origen; dist[origen] = 0;
  while (largo) {
    const d = hd[0], n = hn[0]; largo--; const fd = hd[largo], fn = hn[largo];
    if (largo) { let i = 0; for (;;) { let h = 2 * i + 1; if (h >= largo) break; if (h + 1 < largo && hd[h + 1] < hd[h]) h++; if (hd[h] >= fd) break; hd[i] = hd[h]; hn[i] = hn[h]; i = h; } hd[i] = fd; hn[i] = fn; }
    if (hecho[n]) continue;
    if (d > tope) break;
    hecho[n] = 1; orden[vistos++] = n;
    for (let k = ini[n]; k < ini[n + 1]; k++) {
      const o = otro[k], e = d + coste[tramo[k]]; if (!(e < dist[o])) continue;
      dist[o] = e; via[o] = tramo[k]; let i = largo++; while (i) { const m = (i - 1) >> 1; if (hd[m] <= e) break; hd[i] = hd[m]; hn[i] = hn[m]; i = m; } hd[i] = e; hn[i] = o;
    }
  }
  return { dist, via, orden, vistos };
}

/** Parte de la gente que trabaja sin salir de casa: empieza en 2010, y sobre todo entre quien tiene estudios. */
export function teletrabajo(P) { const a = P.anyo() - 2010, g = P.cuenta?.gente; if (a < 0 || !g) return 0; return Math.min(0.42, Math.min(0.34, 0.03 + a * 0.017) * P.mod('teletrabajo', 1) * ((g[2] * 1.5 + g[1] * 0.45) / Math.max(1, g[0] + g[1] + g[2]))); }

export function calcularTrafico(P) { for (const _ of traficoPorPartes(P)); }
/** Lo mismo en varias sentadas: cada parada es un buen sitio para dejar que se dibuje un fotograma. */
export function* traficoPorPartes(P) {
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
  medirCruces(red); pasosNivel(P); // en cada barrera se espera
  const M = malla(red), lista = (l) => [...l].map(([n, v]) => [M.i.get(n), v]).filter(([n]) => n !== undefined), salidas = lista(P.salidas()), nuevo = [0, 1, 2].map(() => new Float64Array(M.T.length)), pie = new Float64Array(M.T.length), va = new Float64Array(M.T.length);
  const enCoche = Float64Array.from(M.T, tiempo), aPie = Float64Array.from(M.T, paseo), hechas = new Map(), rutas = (o) => { let x = hechas.get(o); if (!x) hechas.set(o, x = alcanzar(M, o, enCoche)); return x; };
  const llega = new Float64Array(M.n), llegaPie = new Float64Array(M.n);
  const cub = coberturaBus(P), car = redBici(P), cubierto = M.ids.map((n) => cub.get(n)?.q ?? 0), deLinea = M.ids.map((n) => cub.get(n)?.l ?? -1), suben = P.lineas.map(() => 0), carriles = M.ids.map((n) => car.get(n)), cuotaBici = 0.4 * P.mod('bici', 1); let enBici = 0;
  const U = P.uso, mar = U.barco + (U.entraMar ?? 0), fuera = U.camion + U.tren + mar + U.avion, porCamion = fuera ? 0.35 + 0.65 * ((U.camion + mar * (P.hechos.includes('trengrau') ? 0.35 : 0.9)) / fuera) : 1; // lo que va en tren o en barco no llena las calles
  const motor = P.cocheUso();
  const enCasa = teletrabajo(P); P.enCasa = enCasa;
  let total = 0, segundos = 0, bus = 0, andando = 0, apano = 0;

  const repartir = (o, r, destinos, viajes, clase, freno, rp) => {
    const pesos = [];
    let s = 0;
    for (const [d, v] of destinos) {
      const t = r.dist[d];
      if (t === Infinity) continue;
      const w = v * Math.exp(-t / freno);
      if (w > 0) { pesos.push([d, w]); s += w; }
    }
    if (!s) return;
    llega.fill(0); llegaPie.fill(0);
    for (const [d, w] of pesos) {
      let v = (viajes * w) / s;
      if (clase < 2) {
        const t = r.dist[d], m = rp.dist[d], anda = m === Infinity ? 0 : 0.03 + 0.89 * Math.exp(-((m / 1050) ** 1.6));
        andando += v * anda; llegaPie[d] += v * anda;
        v *= 1 - anda;
        const enBus = Math.min(cubierto[o], cubierto[d]) * v;
        bus += enBus; v -= enBus; if (enBus) { suben[deLinea[o]] += enBus / 2; suben[deLinea[d]] += enBus / 2; }
        const A = carriles[o], B = carriles[d], pedal = A && A === B && t < 900 ? cuotaBici * Math.min(1, A.largo / 2600) * v : 0; // solo sirve si el carril une los dos sitios
        enBici += pedal;
        apano += (v - pedal) * (1 - motor); v = (v - pedal) * motor;
        total += v; segundos += v * t;
      }
      llega[d] += v;
    }
    if (clase < 2) for (let i = rp.vistos - 1; i > 0; i--) {
      const n = rp.orden[i], v = llegaPie[n]; if (!v) continue;
      const t = rp.via[n]; pie[t] += v * 2; llegaPie[M.a[t] === n ? M.b[t] : M.a[t]] += v; // ida y vuelta
    }
    for (let i = r.vistos - 1; i > 0; i--) {
      const n = r.orden[i], v = llega[n];
      if (!v) continue;
      const t = r.via[n]; nuevo[clase][t] += v; if (!clase) va[t] += M.b[t] === n ? v : -v; llega[M.a[t] === n ? M.b[t] : M.a[t]] += v;
    }
  };
  const aTrabajo = lista(trabajo), aTienda = lista(tienda), aIndustria = lista(industria);
  let hechos = 0; for (const [o, gente] of lista(casas)) {
    if (++hechos % 40 === 0) yield;
    const r = rutas(o), rp = alcanzar(M, o, aPie, 2600);
    repartir(o, r, aTrabajo, gente * 0.38 * 0.62 * (1 - enCasa), 0, 260, rp);
    repartir(o, r, aTienda, gente * 0.13, 1, 150, rp);
  }
  yield;
  for (const [de, viajes, destinos] of [[aIndustria, 0.16, salidas], [lista(huerta), 0.3, [...aTienda, ...salidas]], [aIndustria, 0.08, aTienda]]) {
    for (const [o, v] of de) repartir(o, rutas(o), destinos, v * viajes * P.mod('camiones', 1) * porCamion, 2, 600);
  }
  if (P.mod('paso', 0)) for (const [o] of salidas) repartir(o, rutas(o), salidas.filter((s) => s[0] !== o), P.mod('paso', 0), 2, 900);
  let peor = 0, km = 0, atasco = 0; const casco = M.ids.findIndex((n) => { const q = red.nodos.get(n); return Math.hypot(q.x - red.mapa.casco[0], q.y - red.mapa.casco[1]) < 30; }), desde = casco >= 0 ? rutas(casco).dist : null;
  for (const [k, t] of M.T.entries()) {
    t.pie = (t.pie ?? 0) + (pie[k] - (t.pie ?? 0)) * 0.4;
    for (let i = 0; i < 3; i++) t.flujo[i] += (nuevo[i][k] - t.flujo[i]) * 0.4;
    t.va = nuevo[0][k] ? va[k] / nuevo[0][k] : 0; // hacia dónde va la gente por la mañana: 1 si hacia b, -1 si hacia a
    const c = carga(t);
    peor = Math.max(peor, c); km += t.largo; atasco += t.largo * Math.max(0, Math.min(1, (c - 0.6) / 0.6));
  }
  medirAccesos(P, P.salidas(), (n) => !desde || desde[M.i.get(n)] < Infinity);
  P.lineas.forEach((l, i) => { l.gente = Math.round((l.gente ?? suben[i]) * 0.5 + suben[i] * 0.5); });
  P.trafico = { apano: Math.round(apano), coches: Math.round(total), media: total ? segundos / total : 0, peor, atasco: km ? atasco / km : 0, bus: Math.round(bus), bici: Math.round(enBici), andando: Math.round(andando) };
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

/** De 0 a más de 1: lo llena que va una línea. */
export const lleno = (l) => (l.gente ?? 0) / (l.buses * TRANSPORTE[l.tipo ?? 'bus'].plazas);
/** Si no se cabe, parte de la gente se cansa de esperar y coge el coche. */
const apretura = (l) => { const x = lleno(l); return x > 0.9 ? Math.max(0.35, 1 / (1 + (x - 0.9) * 1.6)) : 1; };

/** Parte de los viajes que se lleva el transporte público en cada cruce con parada cerca. */
export function coberturaBus(P) {
  const c = new Map();
  for (const [i, l] of P.lineas.entries()) {
    const paradas = l.paradas.filter((n) => P.red.nodos.has(n));
    if (paradas.length < 2) continue;
    const T = TRANSPORTE[l.tipo ?? 'bus'], q = Math.min(1, (l.buses * T.ritmo) / Math.max(1, largoLinea(P, l) / 1000)) * (1 - T.atasco * P.trafico.atasco) * (l.tipo ? 1 : P.mod('bus', 1)) * T.cuota * apretura(l);
    for (const k of paradas) {
      const a = P.red.nodos.get(k);
      for (const n of P.red.nodos.values()) if (Math.abs(n.x - a.x) < T.radio && Math.abs(n.y - a.y) < T.radio && Math.hypot(n.x - a.x, n.y - a.y) < T.radio) if (!(c.get(n.id)?.q >= q)) c.set(n.id, { q, l: i });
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

const LARGOS = new WeakMap(); // el recorrido solo cambia si cambian las calles o las paradas
export function largoLinea(P, l) {
  const R = P.red, clave = `${R.siguiente},${R.tramos.size},${R.nodos.size},${l.paradas.join()}`, ya = LARGOS.get(l); if (ya?.clave === clave) return ya.s;
  const c = rutaLinea(P, l);
  let s = 0;
  for (let i = 1; i < c.length; i++) { const a = P.red.nodos.get(c[i - 1]), b = P.red.nodos.get(c[i]); s += Math.hypot(a.x - b.x, a.y - b.y); }
  LARGOS.set(l, { clave, s });
  return s;
}
