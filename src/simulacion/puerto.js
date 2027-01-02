// El puerto: la puerta de camiones se paga y el resto se agranda por etapas, cuando el PIB de la Zona llega adonde llegó el de verdad.
// Obras y fechas reales hasta 2024 (docs/DATOS.md). Toneladas, costes y lo de después de 2030 son del juego.
import { rinde } from './sitios.js';
import { TIPOS } from './red.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
/** Millones de pesetas de PIB de la Zona que equivalen al PIB real de 1964. */
export const ESCALA_PIB = 290;
// indice: PIB real de España ese año, con 1964 = 1 (estimado, ver docs/DATOS.md). desde: antes no existe la técnica.
// mueve: toneladas al mes. cabe: toneladas guardadas. barcos: líneas que admite. nave: lo que carga cada barco, sobre el de 1964.
export const ETAPAS = [
  { id: 'puerta', nombre: 'La puerta de camiones', real: 'Los muelles y tinglados ya estaban en 1964', indice: 0, dinero: 350, meses: 0, mes: 6, mueve: 800, cabe: 500, barcos: 3, nave: 1, da: 'Abre la entrada que ya está hecha: garita, báscula y los muelles viejos.' },
  { id: 'dique', nombre: 'Dique del Este y tinglados', real: 'Obra de los años sesenta, tras la riada de 1957', indice: 1.14, dinero: 1100, meses: 5, mes: 10, mueve: 1000, cabe: 700, barcos: 2, nave: 1.1, da: 'Aguas tranquilas, dos tinglados más y otros dos muelles.' },
  { id: 'sur', nombre: 'Muelle Sur', real: 'Obra de 1969 a 1973', indice: 1.76, desde: 1968, dinero: 2600, meses: 8, mes: 22, mueve: 1900, cabe: 1500, barcos: 3, nave: 1.6, da: 'La primera grúa de contenedores y un muelle de medio kilómetro.' },
  { id: 'levante', nombre: 'Muelle de Levante', real: 'Empezado en 1974 y alargado para contenedores en 1978 y 1979', indice: 2, desde: 1972, dinero: 5200, meses: 10, mes: 38, mueve: 3600, cabe: 3000, barcos: 4, nave: 2.2, da: 'La primera terminal de contenedores de verdad.' },
  { id: 'xita', nombre: 'Muelle de la Xità', real: 'En servicio en 1986', indice: 2.26, dinero: 6800, meses: 9, mes: 44, mueve: 2600, cabe: 1900, barcos: 2, nave: 2.6, da: 'Otro muelle hondo, pegado al dique del Este.' },
  { id: 'felipe', nombre: 'Muelle Príncipe Felipe', real: 'Terminado en 1998 e inaugurado en 1999: unas 100 hectáreas ganadas al mar', indice: 3.5, desde: 1980, dinero: 16500, meses: 16, mes: 95, mueve: 9000, cabe: 7800, barcos: 5, nave: 4, da: 'Kilómetro y medio de muelle para los barcos más grandes.' },
  { id: 'zal', nombre: 'La ZAL', real: 'Plan de 1999 y obras en 2001; tras años parada, el Supremo la avaló en 2024', indice: 3.75, desde: 1995, dinero: 12500, meses: 12, mes: 60, mueve: 1500, cabe: 8500, barcos: 0, nave: 4, g: { huerta: -12, vecinos: -3 }, da: 'Naves, jardines y aparcamiento de camiones en La Punta. Se expropia lo que haya: en la realidad echó a las familias que vivían de esa huerta.' },
  { id: 'marina', nombre: 'La Marina', real: 'La dársena vieja se reformó para la Copa del América de 2007', indice: 4.5, desde: 1998, dinero: 9800, meses: 10, mes: 30, mueve: -900, cabe: -600, barcos: -2, nave: 4, m: { turismo: 9 }, g: { vecinos: 3, comercio: 4 }, da: 'La dársena vieja deja la carga y se llena de veleros. Más turismo.' },
  { id: 'enchufe', nombre: 'Muelles enchufados y vía propia', real: 'Del juego, con planes que ya existen', indice: 5.5, desde: 2018, dinero: 21000, meses: 12, mes: 70, mueve: 6000, cabe: 1500, barcos: 1, nave: 4.6, g: { vecinos: 2 }, da: 'Los barcos apagan el motor al atracar y los contenedores salen en tren.' },
  { id: 'norte', nombre: 'Ampliación Norte', real: 'En obras; se espera hacia 2030', indice: 5.9, desde: 2012, dinero: 46000, meses: 20, mes: 160, mueve: 17000, cabe: 12000, barcos: 5, nave: 6, g: { vecinos: -5, empresa: 6 }, da: 'Una terminal nueva sobre el mar. Mucho dinero, mucha carga y mucha discusión por las playas.' },
  { id: 'hidro', nombre: 'Puerto sin humo', real: 'Futuro inventado', indice: 7.4, desde: 2034, dinero: 62000, meses: 16, mes: 120, mueve: 7000, cabe: 3000, barcos: 2, nave: 6.6, g: { vecinos: 5 }, da: 'Grúas y camiones sin gasóleo y molinos en el dique.' },
  { id: 'solo', nombre: 'La terminal que trabaja sola', real: 'Futuro inventado', indice: 9.5, desde: 2042, dinero: 95000, meses: 18, mes: 150, mueve: 16000, cabe: 7000, barcos: 3, nave: 7.5, g: { empresa: 5, vecinos: -4 }, da: 'Nadie en el patio. El último estibador enciende las máquinas por la mañana y se va a almorzar.' },
];
export const ETAPA = Object.fromEntries(ETAPAS.map((e, i) => [e.id, { ...e, i }]));
/** Después de la última, el puerto sigue creciendo: más grúas cada vez, un poco más caras. */
const extra = (n) => ({ id: `mas${n}`, nombre: `Más grúas y más fondo (${n})`, real: 'Futuro inventado', indice: 9.5 * 1.22 ** n, desde: 2042 + n * 4, dinero: Math.round(80 * 1.25 ** n) * 1000, meses: 12, mes: 100, mueve: 9000, cabe: 5000, barcos: 1, nave: 7.5, da: 'Se draga, se cambian grúas y cabe más.' });

export const nuevoPuerto = () => ({ hechas: [], obra: null, mas: 0, hay: 0, paso: 0 });
export const puertoDe = (P) => (P.comercio.puerto ??= nuevoPuerto());
export const abierto = (P) => puertoDe(P).hechas.includes('puerta');
export const tiene = (P, id) => puertoDe(P).hechas.includes(id);
/** El PIB que pide. La Zona empieza de cero y crece más deprisa que España, así que el índice real se estira para que cada obra caiga hacia su fecha. */
export const pideEtapa = (e) => Math.round((e.indice ** 1.9 * ESCALA_PIB) / 10) * 10;
export const siguienteEtapa = (P) => { const Q = puertoDe(P); return ETAPAS.find((e) => !Q.hechas.includes(e.id)) ?? extra(Q.mas + 1); };
const suma = (P, k) => { const Q = puertoDe(P); return Q.hechas.reduce((s, id) => s + (ETAPA[id]?.[k] ?? 0), 0) + Q.mas * (extra(1)[k] ?? 0); };

/** Toneladas al mes que deja pasar cada clase de calle, sin contar los coches. */
export const AGUANTA = [1000, 4200, 14000, 60000, 1000];
/** Lo que puede mover el puerto en un mes y qué lo frena: los muelles, el sitio para guardar o el camino. */
export function aforo(P) {
  if (!abierto(P)) return { mueve: 0, cabe: 0, via: 0, tren: 0, sitio: 0, total: 0, tope: 0, uso: 0, frena: 'puerta' };
  const mueve = suma(P, 'mueve') * P.mod('puerto', 1), cabe = suma(P, 'cabe'), a = P.accesos?.puerto, tren = (P.hechos.includes('trengrau') ? 6000 * rinde(P, 'trengrau') : 0) + (tiene(P, 'enchufe') ? 20000 : 0);
  const via = (a ? a.aguanta : AGUANTA[0]) + tren, sitio = cabe * 2.2, total = Math.min(mueve, via, sitio);
  const de = propia(P), t = de + puertoDe(P).paso, u = [['muelle', t / Math.max(1, mueve)], ['via', de / Math.max(1, via)], ['sitio', t / Math.max(1, sitio)]].sort((a, b) => b[1] - a[1])[0]; // lo que cambia de barco no gasta carretera
  return { mueve, cabe, via, tren, sitio, total, tope: Math.min(mueve, sitio), uso: u[1], frena: u[0] };
}
export const topeLineas = (P) => Math.max(0, suma(P, 'barcos'));
export const nave = (P) => puertoDe(P).hechas.reduce((m, id) => Math.max(m, ETAPA[id]?.nave ?? 1), 1);
/** Toneladas que entran y salen al mes por el puerto. */
export const propia = (P) => (abierto(P) ? P.uso.barco + (P.uso.entraMar ?? 0) : 0);
/** Más el tránsito: carga que cambia de barco sin pisar la ciudad. Llega sola cuando hay muelles grandes con sitio. */
export const mercancia = (P) => propia(P) + (abierto(P) ? puertoDe(P).paso : 0);
/** Tasas: cada tonelada que pasa deja algo. */
export const tasas = (P) => mercancia(P) * 0.018;
export const gastoPuerto = (P) => suma(P, 'mes');

/** Por qué no se puede hacer la siguiente obra; vacío si se puede. */
export function pegaEtapa(P) {
  const Q = puertoDe(P), e = siguienteEtapa(P);
  if (Q.obra) return `En obras: ${Q.obra.queda === 1 ? 'queda 1 mes' : `quedan ${Q.obra.queda} meses`}`;
  if (e.id === 'puerta' && !P.abierto('puerto')) return 'Todavía no hay nada que cargar';
  if (P.pib < pideEtapa(e) && !P.libre) return `Pide un PIB de ${pideEtapa(e).toLocaleString('es-ES')} millones. Vas por ${Math.round(P.pib).toLocaleString('es-ES')}`;
  if (e.desde && P.anyo() < e.desde && !P.libre) return `Eso no se sabe hacer hasta ${e.desde}`;
  if (e.id === 'zal') { const n = calesZal(P).length; if (n) return `Tienes ${n === 1 ? 'una calle' : `${n} calles`} en La Punta, donde iría`; }
  return P.dinero < e.dinero ? 'Te falta dinero' : '';
}
export function hacerEtapa(P) {
  const mal = pegaEtapa(P); if (mal) return mal;
  const Q = puertoDe(P), e = siguienteEtapa(P); P.dinero -= e.dinero;
  if (e.id === 'zal') ocuparZal(P);
  if (e.meses) Q.obra = { id: e.id, queda: e.meses, de: e.meses }; else acabar(P, e);
  return '';
}
function acabar(P, e) {
  const Q = puertoDe(P); Q.obra = null; if (e.id.startsWith('mas')) Q.mas++; else Q.hechas.push(e.id);
  if (e.g) P.efecto(e.g); P.diario.unshift({ mes: P.mes(), titulo: `Puerto: ${e.nombre}`, tipo: 'proyecto' });
  P.noticia(e.id === 'puerta' ? 'Se abre la puerta del puerto' : `El puerto crece: ${e.nombre}`, e.da, 'ciudad', 8);
}
/** El mes en el puerto: avanza la obra y se llena o se vacía el almacén. */
export function cerrarPuerto(P) {
  const Q = puertoDe(P); if (Q.obra && --Q.obra.queda <= 0) acabar(P, Q.obra.id.startsWith('mas') ? extra(Q.mas + 1) : ETAPA[Q.obra.id]);
  const A = aforo(P), libre = Math.max(0, Math.min(A.mueve, A.sitio) - propia(P)); Q.paso += ((tiene(P, 'levante') ? 0.62 : tiene(P, 'sur') ? 0.3 : 0) * libre - Q.paso) * 0.06;
  const t = mercancia(P), tope = Math.min(A.mueve, A.sitio), lleno = tope ? t / tope : 0, espera = 0.3 + 0.55 * Math.max(0, lleno - 0.5); // cuanto más apurado, más días se queda la carga
  Q.hay ||= 0; Q.paso ||= 0; Q.hay += (Math.min(A.cabe, t * espera) - Q.hay) * 0.5;
}

// ---- el suelo ----
/** La Punta: el terreno de la ZAL. */
export const ZAL = [[2500, -2620], [3060, -2560], [3110, -3080], [3010, -3700], [2540, -3640]];
export const dentroDe = (l, x, y) => { let r = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [a, b] = l[i], [c, d] = l[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) r = !r; } return r; };
const calesZal = (P) => [...P.red.tramos.values()].filter((t) => { const a = P.red.nodos.get(t.a), b = P.red.nodos.get(t.b); return [0, 0.25, 0.5, 0.75, 1].some((u) => dentroDe(ZAL, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u)); });
function ocuparZal(P) { let casas = 0; for (const p of [...P.red.parcelas.values()]) if (dentroDe(ZAL, p.x, p.y)) { if (p.n || p.obra) casas++; P.red.parcelas.delete(p.id); } P.dinero -= casas * 40; marcarPuerto(P); }
/** Dónde empieza el recinto por el oeste, según la altura del mapa. */
const LINDE = [[-430, 3098], [-1250, 3098], [-1251, 3390], [-2240, 3400], [-2241, 3320], [-2930, 3260], [-3430, 3080], [-4290, 3080]];
export const enPuerto = (x, y) => { if (y > -430 || y < -4860) return false; for (let i = 1; i < LINDE.length; i++) { const [a, A] = LINDE[i - 1], [b, B] = LINDE[i]; if (y <= a && y >= b) return x > A + ((B - A) * (y - a)) / (b - a || 1); } return x > 3290; };
/** Con la ZAL en marcha, su suelo deja de estar libre. */
export function marcarPuerto(P) {
  const Q = puertoDe(P); if (!Q.hechas.includes('zal') && Q.obra?.id !== 'zal') return; const { red } = P;
  for (let y = -3700; y < -2550; y += 4) for (let x = 2500; x < 3112; x += 4) if (dentroDe(ZAL, x, y)) { const c = red.celda(x, y); if (c >= 0) { if (!red.base[c]) red.base[c] = 4; if (!red.suelo[c]) red.suelo[c] = 4; } }
}

// ---- los caminos de fuera ----
export const PUERTA = [3060, -680]; // donde acaba el Camí del Grau: la garita
const LUGAR = [['norte', 'Salida norte', 'Barcelona y Francia'], ['oeste', 'Salida oeste', 'Madrid'], ['sur', 'Salida sur', 'Alicante']];
/** Las puertas de la Zona: por cuál entra y sale cada camión, si se llega a ella desde la ciudad y cómo va de llena. lejos: coste desde la ciudad a cada nudo; via: por dónde se llega. */
export function medirAccesos(P, salidas, llega) {
  const { red } = P, [x0, y0, , y1] = red.mapa.nucleo ?? red.mapa.limite, l = {};
  for (const [id] of salidas) {
    const n = red.nodos.get(id); if (!n || Math.hypot(n.x - PUERTA[0], n.y - PUERTA[1]) < 80) continue;
    const k = y1 - n.y < 1900 && n.y > 2000 ? 'norte' : n.y - y0 < 2300 && n.y < -2500 ? 'sur' : n.x - x0 < 2900 ? 'oeste' : 'norte', t = n.tramos.map((i) => red.tramos.get(i)), camiones = Math.max(0, ...t.map((q) => q.flujo[2])), q = { k, n: id, x: n.x, y: n.y, nombre: LUGAR.find((a) => a[0] === k)[1], lleva: LUGAR.find((a) => a[0] === k)[2], camiones: Math.round(camiones), llega: llega(id), tipo: Math.max(...t.map((a) => a.tipo === 4 ? 0 : a.tipo)), lleno: Math.max(0, ...t.map((a) => (a.flujo[0] + a.flujo[1] + a.flujo[2]) / TIPOS[a.tipo].capacidad)) };
    if (!l[k] || (q.llega && !l[k].llega) || (q.llega === l[k].llega && q.camiones > l[k].camiones)) l[k] = q;
  }
  P.accesos = { salidas: LUGAR.map(([k]) => l[k]).filter(Boolean), puerto: caminoPuerto(P) };
}
export const nudo = (red, x, y, R) => { let m = null, d = R; for (const n of red.nodos.values()) { const e = Math.hypot(n.x - x, n.y - y); if (e < d && n.tramos.length) { d = e; m = n.id; } } return m; };
/** El camino más ancho entre la ciudad y la puerta del puerto: lo que aguanta es lo de su tramo más estrecho. */
export const caminoPuerto = (P) => caminoDe(P, nudo(P.red, ...PUERTA, 90));
/** Lo mismo desde cualquier nudo de fuera: la puerta del puerto o una de las salidas. */
export function caminoDe(P, a) {
  const { red } = P, nada = { llega: false, aguanta: 0, ruta: [], camiones: 0 }; if (a === null) return nada;
  const va = new Set([a]), pila = [a]; while (pila.length) { const n = pila.pop(); for (const id of red.nodos.get(n).tramos) { const t = red.tramos.get(id), o = t.a === n ? t.b : t.a; if (!t.peatonal && !va.has(o)) { va.add(o); pila.push(o); } } }
  const [cx, cy] = red.mapa.casco; let z = null, cerca = 900; for (const i of va) { const n = red.nodos.get(i), d = Math.hypot(n.x - cx, n.y - cy); if (d < cerca) { cerca = d; z = i; } } if (z === null) return nada; // la ciudad es el nudo más cercano a la plaza al que se llega en camión
  for (const tope of [60000, 14000, 4200, 1000]) {
    const de = new Map([[a, null]]), d = new Map([[a, 0]]), cola = [a]; // primero lo ancho y, a igual anchura, lo corto
    while (cola.length) {
      let i = 0; for (let k = 1; k < cola.length; k++) if (d.get(cola[k]) < d.get(cola[i])) i = k; const n = cola.splice(i, 1)[0]; if (n === z) break;
      for (const id of red.nodos.get(n).tramos) { const t = red.tramos.get(id); if (t.peatonal || AGUANTA[t.tipo] < tope) continue; const o = t.a === n ? t.b : t.a, e = d.get(n) + t.largo; if (e < (d.get(o) ?? Infinity)) { if (!d.has(o)) cola.push(o); d.set(o, e); de.set(o, id); } }
    }
    if (!d.has(z)) continue; const ruta = []; for (let n = z; n !== a;) { const t = red.tramos.get(de.get(n)); ruta.push(t.id); n = t.a === n ? t.b : t.a; }
    const t = red.nodos.get(a).tramos.map((i) => red.tramos.get(i)), malo = ruta.map((i) => red.tramos.get(i)).find((q) => AGUANTA[q.tipo] === tope);
    return { llega: true, aguanta: tope, ruta, metros: d.get(z), tipo: [1000, 4200, 14000, 60000].indexOf(tope), estrecho: malo?.id, camiones: Math.round(Math.max(...t.map((q) => q.flujo[2]))) };
  }
  return nada;
}
/** Ensanchar de una vez el camino al puerto. Lo de fuera de tu terreno lo paga en parte Madrid. */
export function obraCamino(P, k = 'puerto') {
  const a = k === 'puerto' ? P.accesos?.puerto : caminoDe(P, P.accesos.salidas.find((q) => q.k === k)?.n ?? null); if (!a?.llega || a.tipo >= 3) return null; const a2 = a.tipo + 1, l = []; let dinero = 0, tuyas = 0;
  for (const id of a.ruta) { const t = P.red.tramos.get(id); if (!t || AGUANTA[t.tipo] >= AGUANTA[a2]) continue; const A = P.red.nodos.get(t.a), B = P.red.nodos.get(t.b); if (P.red.esMio((A.x + B.x) / 2, (A.y + B.y) / 2)) { tuyas++; continue; } l.push(t); dinero += (TIPOS[a2].coste - TIPOS[t.tipo === 4 ? 0 : t.tipo].coste) * t.largo * 0.28; }
  return { a: a2, l, tuyas, dinero: Math.round(dinero / 10) * 10 };
}
export const pegaCamino = (P, k) => { const o = obraCamino(P, k); return !o ? 'Ya no puede ser más ancho' : !o.l.length ? 'Lo estrecho está en tu terreno: ensánchalo con Calles' : P.dinero < o.dinero ? 'Te falta dinero' : ''; };
export function ensancharCamino(P, k) { const mal = pegaCamino(P, k); if (mal) return mal; const o = obraCamino(P, k); P.dinero -= o.dinero; for (const t of o.l) P.red.mejorar(t, o.a); P.calcularBarrios(); P.accesos.puerto = caminoPuerto(P); return ''; }

/** Partidas de antes de que hubiera que abrir el puerto: quien ya mandaba barcos conserva los muelles de su año. */
export function ponerAlDia(P) {
  const n = Object.values(P.comercio.lineas).reduce((a, b) => a + b, 0), Q = (P.comercio.puerto = nuevoPuerto()); if (!n && !P.capitulos.includes('puerto')) return;
  const fin = { dique: 1966, sur: 1973, levante: 1979, xita: 1986, felipe: 1999 }; Q.hechas = ETAPAS.filter((e) => e.id === 'puerta' || P.anyo() >= (fin[e.id] ?? 9999)).map((e) => e.id);
  while (topeLineas(P) < n && Q.hechas.length < 6) Q.hechas.push(ETAPAS[Q.hechas.length].id);
}
