// Qué barcos hay en la ría y de quién son. Solo reglas: aquí no se dibuja nada.
// Para quien lleve el comercio y las rutas:
//   barcosEnRia(P)                       lista de los barcos que toca ver hoy, con su sitio de atraque
//   pedirBarco(P, tipo, naviera, mas)    hace que venga un barco concreto (llegada de una ruta, una visita, un correo)
//   casaPropia(P)                        los colores y el nombre de los barcos de la villa
import { viajes } from './viajes.js';

/** Medidas a escala con la ría del juego, en metros. T: calado cargado; lastre: calado vacío; ancho y largo mandan en el atraque. sube: hasta dónde llega. */
export const TIPOS = {
  bote: { nombre: 'Bote', L: 7, B: 1.7, T: .32, lastre: .3, desde: 1876, hasta: 1960, v: 2.4 },
  trainera: { nombre: 'Trainera', L: 12.6, B: 1.9, T: .4, lastre: .38, desde: 1876, hasta: 1930, v: 4.6 },
  gabarra: { nombre: 'Gabarra', L: 15.5, B: 4.4, T: 1.15, lastre: .45, desde: 1876, hasta: 1960, v: 3, madera: 1 },
  goleta: { nombre: 'Pailebote', L: 29, B: 6.6, T: 2.5, lastre: 1.7, desde: 1876, hasta: 1935, v: 5.4, vela: 1, madera: 1, boca: 5.2 },
  bergantin: { nombre: 'Bergantín', L: 34, B: 7.6, T: 3, lastre: 2.1, desde: 1876, hasta: 1905, v: 5.4, vela: 1, madera: 1 },
  vapor: { nombre: 'Vapor de mineral', L: 45, B: 7.4, T: 3, lastre: 1.7, desde: 1876, hasta: 1955, v: 7 },
  remolcador: { nombre: 'Remolcador', L: 17, B: 4.5, T: 1.9, lastre: 1.8, desde: 1878, hasta: 1970, v: 7 },
  draga: { nombre: 'Draga de cangilones', L: 34, B: 8, T: 2, lastre: 2, desde: 1878, hasta: 1960, v: 3 },
  ganguil: { nombre: 'Gánguil', L: 28, B: 5.8, T: 2, lastre: 1.1, desde: 1878, hasta: 1960, v: 5 },
  pasaje: { nombre: 'Vapor correo', L: 54, B: 7.8, T: 3.2, lastre: 2.8, desde: 1883, hasta: 1935, v: 8 },
  pesquero: { nombre: 'Vapor de pesca', L: 23, B: 5, T: 2.1, lastre: 1.7, desde: 1892, hasta: 1965, v: 6.6 },
  crucero: { nombre: 'Crucero', L: 64, B: 11.6, T: 3.9, lastre: 3.4, desde: 1889, hasta: 1915, v: 8 },
  trasatlantico: { nombre: 'Trasatlántico', L: 104, B: 13, T: 5, lastre: 4.6, desde: 1908, hasta: 1960, v: 8 },
  carguero20: { nombre: 'Carguero de tres islas', L: 66, B: 9.6, T: 4, lastre: 2.4, desde: 1908, hasta: 1960, v: 7 },
  carguero50: { nombre: 'Carguero de motor', L: 82, B: 11.4, T: 4.8, lastre: 3, desde: 1948, hasta: 1985, v: 8 },
  petrolero: { nombre: 'Petrolero', L: 96, B: 13.4, T: 5.6, lastre: 3.4, desde: 1950, hasta: 1995, v: 7 },
  granelero: { nombre: 'Granelero', L: 118, B: 16.6, T: 7, lastre: 4, desde: 1965, hasta: 2100, v: 7 },
  portacontenedores: { nombre: 'Portacontenedores', L: 128, B: 17.6, T: 6.6, lastre: 5, desde: 1972, hasta: 2100, v: 8 },
};
/** Casas armadoras. Todas inventadas: colores, banderas y nombres de barco. chimenea, banda y tapa: de abajo arriba. bandera: franjas de abajo arriba. */
export const NAVIERAS = {
  villa: { nombre: 'Barcos de la villa', casco: '#1f2325', cinta: '#e8dfc4', chimenea: '#a3312a', banda: '#ece7d8', bandera: [['#ece7d8', 1], ['#a3312a', 1]] },
  arriaran: { nombre: 'Arriarán e Hijos', casco: '#1c2023', cinta: '#d9cfae', chimenea: '#1b1d1f', banda: '#d9b04a', bandera: [['#d9b04a', 1], ['#26405e', 1], ['#d9b04a', 1]], barcos: ['Ollargan', 'Somorrostro', 'Pagasarri', 'Ereaga', 'Matiena', 'Cadagua'] },
  olaveaga: { nombre: 'Naviera Olabeaga', casco: '#24382f', cinta: '#e8dfc4', chimenea: '#b8923f', banda: '#24382f', bandera: [['#24382f', 1], ['#ece7d8', 1], ['#24382f', 1]], barcos: ['Udala', 'Oiz', 'Sollube', 'Anboto', 'Jata', 'Ganekogorta'] },
  penrhyn: { nombre: 'Penrhyn & Sons, Cardiff', casco: '#20232a', cinta: '#c9c2ae', chimenea: '#7a2a24', banda: '#ece7d8', pabellon: [['#a8242a', 1]], bandera: [['#ece7d8', 1], ['#33507a', 1]], barcos: ['Glenmorlais', 'Mary Pugh', 'Rhymney Belle', 'Taff Lass', 'Cwm Rheidol', 'Lady Penrhyn'] },
  tyne: { nombre: 'Tench Line, Newcastle', casco: '#33302b', cinta: '#e2d8bc', chimenea: '#d8cfb6', banda: '#2a2d30', pabellon: [['#a8242a', 1]], bandera: [['#d9b04a', 1], ['#2a2d30', 1]], barcos: ['Redesdale', 'Coquet Head', 'Tynevale', 'Hexham Abbey', 'Blythwood'] },
  garonne: { nombre: 'Compagnie Garate, Bayona', casco: '#2a3a4c', cinta: '#ece7d8', chimenea: '#c9a24a', banda: '#2a3a4c', pabellon: Object.assign([['#2f4a86', 1], ['#efe9dc', 1], ['#b3262a', 1]], { de: 'pie' }), bandera: [['#c9a24a', 1], ['#2a3a4c', 1]], barcos: ['Adour', 'Ville de Guéthary', 'Nivelle', 'Belle Basquaise'] },
  costa: { nombre: 'Patrones de la costa', casco: '#4a3524', cinta: '#d8c690', chimenea: '#3a3a38', banda: '#c9a24a', bandera: [['#ece7d8', 1], ['#3f6a78', 1]], barcos: ['Joven Tomasa', 'San Prudencio', 'Buena Madre', 'Dos Cuñados', 'La Paciencia', 'Nuevo Intento', 'Virgen de la Antigua', 'Segundo Aviso'] },
  marina: { nombre: 'Ministerio de Marina', casco: '#23282b', cinta: '#e8dfc4', chimenea: '#c9a04a', banda: '#c9a04a', bandera: [['#ece7d8', 1], ['#33507a', 1]] },
  junta: { nombre: 'Obras del Puerto', casco: '#2c3133', cinta: null, chimenea: '#2c3133', banda: '#c98a3a', bandera: [['#c98a3a', 1], ['#2c3133', 1]], barcos: ['Práctico Uno', 'Churrete', 'Fondo Limpio', 'Constancia'] },
};
const cifra = (a, b) => { let t = Math.imul((a | 0) ^ 0x9e3779b9, 1540483477) ^ Math.imul((b | 0) + 0x5bd1e995, 1597334677); t ^= t >>> 15; t = Math.imul(t, 0x2c1b3c6d); t ^= t >>> 13; return (t >>> 0) / 4294967296; };
export const anyoDe = (P) => 1876 + 7 / 12 + P.dia / 360;
export const casaPropia = () => NAVIERAS.villa;
const bautiza = (P, n, casa) => { const l = NAVIERAS[casa].barcos ?? P.ria?.nombres ?? ['Villa de Bilbao']; return l[Math.floor(cifra(P.semilla * 31 + n, 7) * l.length)]; };
const elige = (P, n, l) => l[Math.floor(cifra(P.semilla * 17 + n, 3) * l.length)];

const tramo = (a, l) => { let [x0, y0] = l[0]; for (const [x, y] of l) { if (a < x) return x === x0 ? y : y0 + ((y - y0) * (a - x0)) / (x - x0); [x0, y0] = [x, y]; } return y0; };
/** Parte de la flota española que va a vapor. Real: 18 % en 1880, 60 % en 1890 y 83 % en 1900 (Valdaliso, 1992). Lo de fuera de esos años es aproximado. */
export const parteVapor = (a) => tramo(a, [[1876, .12], [1880, .18], [1890, .6], [1900, .83], [1925, 1]]);
/** Parte del mineral que se llevan barcos de fuera. Basado: hasta 1898 la inmensa mayoría eran británicos; las cifras exactas son nuestras. */
export const parteFuera = (a) => tramo(a, [[1876, .85], [1889, .8], [1898, .55], [1915, .3]]);

/** El aspecto de un vapor según cuándo se botó: 0 con velas de respeto y chimenea fina, 1 el de siempre, 2 con timonera cerrada y antena. */
const epoca = (a) => (a < 1884 ? 0 : a < 1911 ? 1 : 2);

/** Los barcos que tocan hoy. Cambian con los años, con los cargaderos, con las rutas propias, con lo que se construye y con lo que se pide.
 *  Cada uno: { id, tipo, casa, nombre, a: sitio, carga, trae, fijo }. Un id es un turno: cuando ese barco se va, el siguiente con el mismo id puede ser otro.
 *  Sitios: c0…c3 los cargaderos, 'portu' el muelle de Portugalete, 'sestao' el de Sestao, 'armamento' el del astillero, 'abra' fondea fuera, y los que trabajan: 'gabarras', 'ria', 'remolque', 'draga', 'ganguil', 'trainera', 'pesca'.
 *  fijo: ya está en el muelle y no se mueve mientras siga en la lista. */
export function barcosEnRia(P) {
  const a = anyoDe(P), r = [], tanda = Math.floor(P.dia / 45), pone = (id, tipo, casa, sitio, mas = {}) => { const t = TIPOS[tipo]; if (a >= t.desde && a <= t.hasta) r.push({ id, tipo, casa, nombre: bautiza(P, id.length * 7 + id.charCodeAt(1) * 3 + tanda, casa), a: sitio, carga: null, ...(tipo === 'vapor' ? { ep: epoca(a - cifra(P.semilla + tanda * 5 + id.length, 17) * 9) } : null), ...mas }); };
  const activos = Object.entries(P.muelles).filter(([, q]) => q.n), hierve = activos.length && ((P.stock?.muelle ?? 0) > 60 || P.barcos?.length > 0); // sin mineral esperando no viene nadie a cargar
  for (const [c, q] of activos) if (hierve) for (let i = 0; i < (q.n > 1 ? 2 : 1); i++) { const n = tanda * 8 + +c.slice(1) * 2 + i, fuera = cifra(n, 11) < parteFuera(a), vapor = q.n > 1 || cifra(n, 5) < (fuera ? .55 : parteVapor(a)); pone(`${c}-${i}`, vapor ? 'vapor' : 'goleta', vapor ? elige(P, n, fuera ? ['penrhyn', 'tyne', 'penrhyn', 'tyne', 'garonne'] : ['arriaran', 'olaveaga']) : elige(P, n, ['costa', 'garonne', 'costa']), c, { carga: 'mineral' }); }
  const pob = P.gente ? P.gente.casco + P.gente.obrera + P.gente.rica : 0; if (pob > 60) pone('cabotaje', a > 1905 && cifra(tanda, 13) < parteVapor(a) - .25 ? 'vapor' : tanda % 3 ? 'goleta' : 'bergantin', 'costa', 'portu', { carga: 'sacos', trae: 1 }); if (pob > 900) pone('correo', 'pasaje', elige(P, tanda, ['arriaran', 'garonne']), 'portu', { carga: 'gente', trae: 1 });
  if (a > 1908) ['trasatlantico', 'carguero20', 'carguero50', 'petrolero', 'granelero', 'portacontenedores'].filter((t) => a >= TIPOS[t].desde + 2 && a <= TIPOS[t].hasta).slice(-2).forEach((t, i) => pone(`lejos-${i}`, t, elige(P, tanda + i, ['arriaran', 'olaveaga', 'garonne', 'tyne']), 'abra')); // los que ya no caben ría arriba se quedan en el puerto de fuera
  const propios = viajes(P).filter((v) => v.propio); propios.slice(0, 3).forEach((v, i) => pone(`propio-${i}`, a < 1885 ? 'bergantin' : a < 1910 ? 'vapor' : 'carguero20', 'villa', a < 1910 ? 'sestao' : 'abra', { nombre: nombrePropio(P, i), carga: 'sacos', trae: 1, ruta: v.ciudad }));
  if (pob > 20) pone('sirga-0', 'gabarra', 'costa', 'gabarras', { carga: 'sacos' }); if (activos.length) pone('sirga-1', 'gabarra', 'costa', 'gabarras', { carga: 'carbon' }); if (pob > 700) pone('sirga-2', 'gabarra', 'costa', 'gabarras', { carga: 'mineral' }); for (let i = 0; i < Math.min(2, 1 + Math.floor(pob / 500)); i++) pone(`bote-${i}`, 'bote', 'costa', 'ria'); if (pob > 200) pone('trainera-0', 'trainera', 'costa', 'trainera'); if (pob > 700) pone('pesca-0', 'pesquero', 'costa', 'pesca');
  if (hierve && a > 1879) pone('remolcador-0', 'remolcador', 'junta', 'remolque'); if (P.lineas?.hierro) { pone('draga-0', 'draga', 'junta', 'draga'); pone('ganguil-0', 'ganguil', 'junta', 'ganguil'); }
  for (const q of P.ria?.ast?.muelle ?? []) r.push({ id: `obra-${q.id}`, tipo: q.tipo, casa: q.casa, nombre: q.nombre, a: 'armamento', carga: null, fijo: 1 });
  for (const q of P.ria?.pedidos ?? []) if (q.hasta > P.dia) r.push({ id: q.id, tipo: q.tipo, casa: q.casa, nombre: q.nombre, a: q.a, carga: q.carga ?? null, trae: 1 }); return r;
}
const PROPIOS = ['Ibaizabal', 'Artagan', 'Pagoeta', 'Arnotegi', 'Serantes', 'Kobetas']; const nombrePropio = (P, i) => P.ria?.nombres?.[i] ?? PROPIOS[(i + (P.semilla ?? 0)) % PROPIOS.length];
/** Pide que entre un barco. tipo: clave de TIPOS; casa: clave de NAVIERAS; mas: { nombre, a: 'portu' | 'sestao' | 'abra', carga, dias }. Devuelve su id, o '' si ese tipo no existe en ese año. */
export function pedirBarco(P, tipo, casa = 'villa', mas = {}) {
  const t = TIPOS[tipo], a = anyoDe(P); if (!t || !NAVIERAS[casa] || a < t.desde || a > t.hasta) return ''; const R = P.ria ??= {}; R.pedidos = (R.pedidos ?? []).filter((q) => q.hasta > P.dia).slice(-7); R.n = (R.n ?? 0) + 1; const id = `pide-${R.n}`; R.pedidos.push({ id, tipo, casa, nombre: mas.nombre ?? bautiza(P, R.n * 13, casa), a: mas.a ?? (t.L > 56 ? 'abra' : 'portu'), carga: mas.carga ?? null, hasta: P.dia + (mas.dias ?? 90) }); return id;
}
