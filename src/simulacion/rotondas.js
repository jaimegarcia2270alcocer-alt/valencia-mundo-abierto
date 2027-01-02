// Rotondas: tamaños, lo que se pone en el centro y qué cruces piden una. No sabe nada de dibujos.
import { carga, rutaLinea } from './trafico.js';

/** Lo que sobresale de la calle más ancha, de mayor a menor. La de dos carriles solo se pone si se pide. */
export const TAMANOS = { 16: { nombre: 'Glorieta de dos carriles', coste: 620 }, 9: { nombre: 'Rotonda grande', coste: 350 }, 5: { nombre: 'Rotonda mediana', coste: 240 }, 2.5: { nombre: 'Rotonda pequeña', coste: 150} };
/** Cómo se guarda cada tamaño en la partida. */
export const CLAVES = { 2: 9, 3: 5, 4: 2.5, 5: 16 };
export const claveDe = (e) => +Object.keys(CLAVES).find((k) => CLAVES[k] === e) || 2;

/** Qué va en el centro. «da» es lo que gusta a las casas de alrededor; «isla», el radio de jardín que necesita. */
export const CENTROS = {
  jardin: { nombre: 'Jardín', s: 'va incluido', coste: 0, da: 0, isla: 0 },
  naranjos: { nombre: 'Naranjos', s: 'en abril huele a azahar', coste: 60, da: 1.5, isla: 2.8 },
  palmeras: { nombre: 'Palmeras', s: 'sombra, poca; postal, toda', coste: 110, da: 1.5, isla: 2.8 },
  azulejo: { nombre: 'Panel de azulejos', s: 'con banco para verlo de cerca', coste: 130, da: 2, isla: 2.8 },
  fuente: { nombre: 'Fuente', s: 'con surtidor y chorros', coste: 240, da: 3, isla: 3.2 },
  noria: { nombre: 'Noria de huerta', s: 'ya no saca agua, pero cuenta de dónde venimos', coste: 190, da: 2.5, isla: 3.2 },
  barca: { nombre: 'Barca de pescador', s: 'a cinco kilómetros del mar', coste: 160, da: 2, isla: 3.2, desde: 1975 },
  escultura: { nombre: 'Escultura moderna', s: 'nadie sabe qué es, todos saben lo que costó', coste: 900, da: 3, isla: 3.2, desde: 1985 },
};
export const centroDe = (n) => (CENTROS[n.k] ? n.k : 'jardin');

/** Los cruces que más coches aguantan y donde cabe una rotonda, del peor al menos malo. */
export function pidenRotonda(P, cuantos = 3) {
  const { red } = P, l = [], r = [];
  for (const n of red.nodos.values()) { if (n.c === 2 || n.nivel || n.tramos.length < 3 || !red.esMio(n.x, n.y)) continue; const q = n.tramos.map((i) => carga(red.tramos.get(i))).sort((a, b) => b - a); if (q[0] > 0.5) l.push([n, q[0] + (q[1] ?? 0) * 0.5, q[0]]); }
  for (const [n, , peor] of l.sort((a, b) => b[1] - a[1]).slice(0, 14)) { const T = P.estudiaCruce(n, 2); if (T.motivo) continue; r.push({ n, carga: peor, ...T, nombres: [...new Set(n.tramos.map((i) => red.tramos.get(i).nombre).filter(Boolean))].slice(0, 2) }); if (r.length >= cuantos) break; }
  return r;
}

const RUTAS = new WeakMap();
/** Cruces por los que pasa un tranvía: ahí la rotonda se deja en césped, para que pasen los raíles. */
export function cruzaTranvia(P) {
  const l = P.lineas.filter((q) => q.tipo === 'tranvia'), clave = `${P.red.cambio}/${l.map((q) => q.paradas.join('.')).join('|')}`, ya = RUTAS.get(P); if (ya?.clave === clave) return ya.s;
  const s = new Set(l.flatMap((q) => rutaLinea(P, q))); RUTAS.set(P, { clave, s }); return s;
}
/** Si el tren pasa por dentro de ese círculo. */
export function cruzaTren(red, x, y, r) { for (let i = -r; i <= r; i += 4) for (let j = -r; j <= r; j += 4) if (i * i + j * j <= r * r && red.deVia(x + i, y + j)) return true; return false; }
